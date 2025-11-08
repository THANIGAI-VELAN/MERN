import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import UserModel from '../Models/User.js';
import transporter from '../Config/nodemailer.js';

export const register = async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.json({success: false, message: 'All fields are required' });
    }
    try{
        const existingUser = await UserModel.findOne({ email });
        if (existingUser) {
            return  res.status(400).json({ success: false, message: 'User already exists' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new UserModel({ name, email, password: hashedPassword });
        await newUser.save();
        const token = jwt.sign({ Id: newUser._id }, process.env.JWT_SECRET, { expiresIn: '7h' });
        res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict', maxAge: 7 * 60 * 60 * 1000 });
//sending welcome email
        try {
            const mailOptions = {
                from: process.env.SENDER_EMAIL,
                to: newUser.email,
                subject: 'Welcome to Our Service',
                text: `Hello ${newUser.name},\n\nThank you for registering! We're glad to have you on board.\n\nBest,\nThe Team`
            };

            await transporter.sendMail(mailOptions);
            console.log('Welcome email sent successfully');
        } catch (emailError) {
            console.log('Email sending failed:', emailError.message);
            // Continue with registration even if email fails
        }
        
        return res.status(201).json({ success: true, message: 'User registered successfully', token });

    }
    catch(err){
        console.log('Error in register controller:', err);
        return res.status(500).json({ success: false, message: 'Server Error' });
    }
};

export const login = async (req, res) => {
    const { email, password } = req.body;   

    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    try {
        const user = await UserModel.findOne({ email });
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const token = jwt.sign({ Id: user._id }, process.env.JWT_SECRET, { expiresIn: '7h' });
        res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict', maxAge: 7 * 60 * 60 * 1000 });
        return res.status(200).json({ success: true, message: 'User logged in successfully', token });
    } catch (err) {
        console.log('Error in login controller:', err);
        return res.status(500).json({ success: false, message: 'Server Error' });
    }
};

export const logout = (req, res) => {
    try{
    res.clearCookie('token', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict' });
    return res.status(200).json({ success: true, message: 'User logged out successfully' });
    } catch (err) {
        console.log('Error in logout controller:', err);
        return res.status(500).json({ success: false, message: 'Server Error' });
    }
};

//To send verification email otp
export const sentVerifyOtp = async (req, res) => {
    try {
        // Get userId from req.userId (set by auth middleware)
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ 
                success: false, 
                message: 'Authentication required. Please login again.' 
            });
        }

        console.log('Sending OTP for user ID:', userId);

        const user = await UserModel.findById(userId);
        if (!user || user.isAccountVerified) {
            return res.status(404).json({ success: false, message: 'User not found or already verified' });
        }

        console.log('Found user:', user.email); // Log email for verification

        const otp = String(Math.floor((Math.random() * 900000)) + 100000);
        user.verifyOtp = otp;
        user.verifyOtpExpireAt = Date.now() + 15 * 60 * 1000; // 15 minutes expiry
        await user.save();

        const mailOptions = {
            from: `"Account Verification" <${process.env.SENDER_EMAIL}>`,
            to: user.email,
            subject: 'Verify Your Account',
            text: `Your verification code is ${otp}. It will expire in 15 minutes.`,
            html: `
                <h2>Account Verification</h2>
                <p>Your verification code is: <strong>${otp}</strong></p>
                <p>This code will expire in 15 minutes.</p>
                <p>If you didn't request this code, please ignore this email.</p>
            `
        };

        console.log('Attempting to send email to:', user.email);
        console.log('Using SMTP config:', {
            host: process.env.SMTP_HOST,
            user: process.env.SMTP_USER,
            senderEmail: process.env.SENDER_EMAIL
        });

        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent successfully:', info.messageId);
        
        return res.json({ 
            success: true, 
            message: 'Verification email sent',
            // Include debug info in development
            debug: process.env.NODE_ENV === 'development' ? {
                messageId: info.messageId,
                recipientEmail: user.email
            } : undefined
        });

    } catch (err) {
        console.log('Error in sentVerifyOtp controller:', err);
        return res.status(500).json({ success: false, message: 'Server Error' });
    }
}
//send verification otp
export const verifyEmail = async (req, res) => {
    const { otp } = req.body;
    const userId = req.userId; // Get userId from auth middleware

    console.log('Verifying OTP:', {
        receivedOTP: otp,
        userId: userId
    });

    if (!otp) {
        return res.status(400).json({ success: false, message: 'OTP is required' });
    }

    try {
        const user = await UserModel.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        console.log('Stored user OTP details:', {
            storedOTP: user.verifyOtp,
            expiryTime: user.verifyOtpExpireAt,
            currentTime: new Date(),
            isExpired: user.verifyOtpExpireAt < Date.now()
        });

        // Check OTP expiration first
        if (user.verifyOtpExpireAt < Date.now()) {
            return res.status(400).json({ success: false, message: 'OTP has expired' });
        }

        // Use strict equality for comparison and ensure both are strings
        if (String(user.verifyOtp) !== String(otp)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid OTP',
                debug: process.env.NODE_ENV === 'development' ? {
                    received: otp,
                    stored: user.verifyOtp,
                } : undefined
            });
        }

        // OTP is valid - verify the account
        user.isAccountVerified = true;
        user.verifyOtp = undefined;
        user.verifyOtpExpireAt = undefined;
        await user.save();

        return res.json({ 
            success: true, 
            message: 'Account verified successfully' 
        });
    } catch (err) {
        console.error('Error in verifyEmail:', err);
        return res.status(500).json({ 
            success: false, 
            message: 'Server error while verifying OTP' 
        });
    }
}
//To check if the user is authenticated 
export const isAuthenticated = async (req, res) => {
    try {
        // Since we're using userAuth middleware, if we reach here, the user is authenticated
        return res.status(200).json({
            success: true,
            isLoggedIn: true
        });
    } catch (error) {
        console.error('Error in isAuthenticated:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error in authentication check'
        });
    };
    // try {

    //     return res.status(200).json({
    //         success: true,
    //         message: 'User is authenticated',
    //         userId: req.userId
    //     });
    // } catch (err) {
    //     console.error('Error in isAuthenticated:', err);
    //     return res.status(500).json({
    //         success: false,
    //         message: 'Server error while checking authentication'
    //     });
    // }
};
//send otp for password reset
export const sendResetOtp = async (req, res) => {
   const { email} = req.body;
   if(!email){
    return res.json({success:false, message: "email is required"})
   }
   try{
     const user = await UserModel.findOne({email});
     if(!user){
        return res.status(404).json({success:false, message: "User not found"});
     }
     // to send the reset otp
             const otp = String(Math.floor((Math.random() * 900000)) + 100000);
        user.resetOtp = otp;
        user.resetOtpExpireAt = Date.now() + 15 * 60 * 1000; // 15 minutes expiry
        await user.save();

        const mailOptions = {
            from: `"Password Reset" <${process.env.SENDER_EMAIL}>`,
            to: user.email,
            subject: 'Password Reset OTP',
            text: `Your password reset OTP is ${otp}. It will expire in 15 minutes.`,
            html: `
                <h2>Password Reset OTP</h2>
                <p>Your password reset OTP is: <strong>${otp}</strong></p>
                <p>This code will expire in 15 minutes.</p>
                <p>If you didn't request this code, please ignore this email.</p>
            `
        };

        console.log('Attempting to send email to:', user.email);
        console.log('Using SMTP config:', {
            host: process.env.SMTP_HOST,
            user: process.env.SMTP_USER,
            senderEmail: process.env.SENDER_EMAIL
        });

        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent successfully:', info.messageId);
        return res.json({success:true, message: "Reset OTP sent to your email"});
   }catch(err){
    console.log('Error in sendResetOtp controller:', err);
    return res.status(500).json({ success: false, message: 'Server Error' });
   }
};
//to verify reset otp
export const resetPassword = async (req, res) => {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
        return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    try {
        const user = await UserModel.findOne({ email });
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        console.log('Reset Password attempt:', {
            receivedOTP: otp,
            storedOTP: user.resetOtp,
            expireAt: user.resetOtpExpireAt,
            currentTime: new Date(),
            isExpired: user.resetOtpExpireAt < Date.now()
        });

        // Check expiration first
        if (user.resetOtpExpireAt < Date.now()) {
            return res.status(400).json({ 
                success: false, 
                message: 'OTP has expired',
                debug: process.env.NODE_ENV === 'development' ? {
                    expiredAt: user.resetOtpExpireAt,
                    currentTime: new Date()
                } : undefined
            });
        }

        // Compare OTPs as strings
        if (String(user.resetOtp) !== String(otp)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid OTP',
                debug: process.env.NODE_ENV === 'development' ? {
                    received: otp,
                    stored: user.resetOtp
                } : undefined
            });
        }

        // Validate new password
        if (newPassword.length < 6) {
            return res.status(400).json({ 
                success: false, 
                message: 'Password must be at least 6 characters long' 
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update the user's password and clear OTP data
        user.password = hashedPassword;
        user.resetOtp = undefined;
        user.resetOtpExpireAt = undefined;
        await user.save();

        return res.json({ 
            success: true, 
            message: 'Password reset successfully' 
        });
    } catch (err) {
        console.error('Error in resetPassword:', err);
        return res.status(500).json({ 
            success: false, 
            message: 'Server error while resetting password',
            debug: process.env.NODE_ENV === 'development' ? {
                error: err.message
            } : undefined
        });
    }
};
