import { Router } from "express";
import { addToWishlist, clearWishlist, getWishlist, removeFromWishlist } from "../controllers/wishlist.controller.js";
import auth from "../middleware/auth.middleware.js";

const router = Router();

router.get('/', auth, getWishlist)
router.post('/items/:productId', auth,addToWishlist)
router.delete('/items/:productId',auth ,removeFromWishlist) 
router.delete('/',auth, clearWishlist)

export default router;
