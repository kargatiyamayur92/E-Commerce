import { Router } from "express";
import { addToCart, clearCart, getCart, removeCartItem, updateCartItem } from "../controllers/cart.controller.js";
import auth from "../middleware/auth.middleware.js";

const router = Router();

router.get('/', auth, getCart);
router.post('/items', auth, addToCart);
router.patch('/items', auth, updateCartItem);
router.delete('/items/:itemId', auth, removeCartItem);
router.delete('/', auth, clearCart);

export default router;
