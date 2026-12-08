import { Router } from "express";
import { createAddress, deleteAddress, getAddresses, setDefaultAddress, updateAddress } from "../controllers/address.controller.js";
import auth from "../middleware/auth.middleware.js";

const router = Router();

router.post('/', auth, createAddress);
router.get('/', auth, getAddresses);
router.patch('/:id', auth, updateAddress);
router.delete('/:id', auth, deleteAddress);
router.patch('/:id/default', auth, setDefaultAddress);

export default router;
