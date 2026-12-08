import { Router } from "express";
import { cancelOrder, createOrder, getAllOrders, getMyOrders, getOrderById, updateOrderStatus } from "../controllers/order.controller.js";
import auth from "../middleware/auth.middleware.js";

const router = Router();

router.get('/admin/all', auth, getAllOrders);
router.patch('/admin/:id/status', auth, updateOrderStatus);
router.post('/checkout', auth, createOrder);
router.get('/my-orders', auth, getMyOrders);
router.get('/:id', auth, getOrderById);
router.patch('/:id/cancel', auth, cancelOrder);

export default router;
