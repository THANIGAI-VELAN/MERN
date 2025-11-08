import jwt from 'jsonwebtoken';
const userAuth = async (req, res, next) => {
    const {token} = req.cookies;
    if(!token){
        return res.status(401).json({success:false, message:'Unauthorized: No token provided'});
    }

    try {
        const tokenDecoded = jwt.verify(token, process.env.JWT_SECRET);
        if (!tokenDecoded || !tokenDecoded.Id) {
            return res.status(401).json({success:false, message:"Not Authorized, please login again"});
        }

        // Initialize req.body if it doesn't exist
        if (!req.body) {
            req.body = {};
        }

        // Set user ID from token
        req.userId = tokenDecoded.Id; // Store on req directly
        req.body.userId = tokenDecoded.Id; // Also store in body for backwards compatibility
        
        next();
    } catch (err) {
        console.log('Error in userAuth middleware:', err);
        return res.status(401).json({success:false, message:'Unauthorized: Invalid token'});
    }
};

export default userAuth;
