import { Router } from "express";
import { createReview, deleteReview, updateReview } from "../controllers/review.controller.js";
import auth from "../middleware/auth.middleware.js";

const router = Router();

router.post('/', auth, createReview);
// router.get('/product/:productId', getProductReviews);
router.patch('/:id', auth, updateReview);
router.delete('/:id', auth, deleteReview);

export default router;
