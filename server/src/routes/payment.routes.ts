import { Router } from "express";
import { getPaymentDetails, initiatePayment, verifyPayment } from "../controllers/payment.controller.js";
import auth from "../middleware/auth.middleware.js";

const router = Router();

router.post('/initiate', auth, initiatePayment);
router.post('/verify', auth, verifyPayment); 
router.get('/:id', auth, getPaymentDetails);

export default router;
