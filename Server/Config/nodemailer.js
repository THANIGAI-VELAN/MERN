import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host: "smtp-relay.brevo.com",
    port: 587,
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

// Verify the connection configuration
const verifyConnection = async () => {
    try {
        await transporter.verify();
        console.log('SMTP server connection verified and ready');
    } catch (error) {
        console.log('SMTP connection error:', error.message);
        // Don't throw error - allow app to run without email if needed
    }
};

verifyConnection();

export default transporter;