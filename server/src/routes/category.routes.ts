import { Router } from "express";
import { createCategory, deleteCategory, getCategories, getCategory, updateCategory } from "../controllers/category.controller.js";
import upload from "../middleware/imageupload.middleware.js";
import auth from "../middleware/auth.middleware.js";


const router = Router();

router.post('/', auth, createCategory);
router.get('/', getCategories);
router.get('/:id', getCategory);
router.patch('/:id', auth,updateCategory);
router.delete('/:id', auth, deleteCategory);

export default router;
