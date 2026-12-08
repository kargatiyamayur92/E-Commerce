import { Router } from "express";
import {
    changePassword,
    getMe,
    login,
    logout,
    register,
    send_otp
} from "../controllers/auth.controller.js";
import auth from "../middleware/auth.middleware.js";
import { OTPVerify, sendotp, sendotpForregister } from "../middleware/passwordupdate.middleware.js";

const router = Router();

router.post('/register', OTPVerify, register);  
router.post('/login', login);
router.post('/logout', auth, logout);
router.get('/me', auth, getMe);
router.post('/send_otp', sendotp, send_otp);
router.post('/send_otp_Register', sendotpForregister, send_otp);
router.patch('/change-password', OTPVerify, changePassword);

export default router;
