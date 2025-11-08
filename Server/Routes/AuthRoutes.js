import express from 'express';
import { sentVerifyOtp, verifyEmail , isAuthenticated , resetPassword  , sendResetOtp} from '../Controllers/AuthController.js';
import userAuth from '../MiddleWare/UserAuth.js';
import {register, login , logout,  }from '../Controllers/AuthController.js';


const authRouter = express.Router();
authRouter.post('/register', register);          
authRouter.post('/login', login);
authRouter.post('/logout', logout);
authRouter.post('/sent-verify-otp', userAuth, sentVerifyOtp);
authRouter.post('/verify-email', userAuth, verifyEmail);
authRouter.post('/is-auth', userAuth, isAuthenticated);
authRouter.post('/send-reset-otp', sendResetOtp);
authRouter.post('/reset-password', resetPassword);

export default authRouter;