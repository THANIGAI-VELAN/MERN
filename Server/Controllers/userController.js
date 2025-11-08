import UserModel from "../Models/User.js";

export const getUserData = async (req, res) => {
    try {
        // Get userId from req.userId (set by auth middleware)
        const userId = req.userId;
        
        console.log('Fetching user data for userId:', userId);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required. Please login again.'
            });
        }

        const user = await UserModel.findById(userId).select('-password -resetOtp -resetOtpExpireAt -verifyOtp -verifyOtpExpireAt');
        
        if (!user) {
            console.log('User not found for ID:', userId);
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        console.log('User found:', {
            id: user._id,
            email: user.email,
            verified: user.isAccountVerified
        });

        res.status(200).json({
            success: true,
            message: 'User data fetched successfully',
            userData: {
                id: user._id,
                name: user.name,
                email: user.email,
                isAccountVerified: user.isAccountVerified,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }
        });

    } catch (err) {
        console.error('Error in getUserData controller:', err);
        return res.status(500).json({
            success: false,
            message: 'Internal Server Error',
            debug: process.env.NODE_ENV === 'development' ? {
                error: err.message,
                userId: req.userId
            } : undefined
        });
    }
}