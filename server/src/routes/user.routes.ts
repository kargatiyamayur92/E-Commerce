import { Router } from "express";
import { deactivateAccount, getProfile, updateProfile, updateProfileImage } from "../controllers/user.controller.js";
import auth from "../middleware/auth.middleware.js";
import upload from "../middleware/imageupload.middleware.js";

const router = Router();
router.use(auth)
router.get('/profile', getProfile);
router.patch('/profile', updateProfile);
router.patch('/profile/image', auth, upload.single('image'), updateProfileImage); 
router.delete('/account', deactivateAccount);

export default router;
