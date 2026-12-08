import { Router } from "express";
import { createCoupon, deleteCoupon, getCoupons, updateCoupon, validateCoupon } from "../controllers/coupon.controller.js";
import auth from "../middleware/auth.middleware.js";

const router = Router();

router.post('/', auth, createCoupon);
router.get('/', auth, getCoupons);
router.post('/validate', validateCoupon);
router.patch('/:id', auth, updateCoupon);
router.delete('/:id', auth, deleteCoupon); 

export default router;
