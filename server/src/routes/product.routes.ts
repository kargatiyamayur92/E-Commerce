import { Router } from "express";
import { createProduct, deleteProduct, getAllProducts, getProductById, getProductsByCategory, updateProduct, updateProductStatus, updateProductStock } from "../controllers/product.controller.js";
import auth from "../middleware/auth.middleware.js";
import upload from "../middleware/imageupload.middleware.js";


const router = Router();

router.post('/', auth, upload.single('productimage'), createProduct);
router.get('/', getAllProducts);
router.get('/category/:categoryId', getProductsByCategory);
router.patch('/variants/:variantId/stock', auth, updateProductStock);
router.patch('/:id/status', auth, updateProductStatus);
router.get('/:id', getProductById);
router.patch('/:id', auth, updateProduct);
router.delete('/:id', auth, deleteProduct);

export default router;
