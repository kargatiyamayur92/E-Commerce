import { Router } from "express";
import { getAllUsers, getDashboardStats, getInventoryReport, ToggleUserActive, updateUserRole } from "../controllers/admin.controller.js";
import auth from "../middleware/auth.middleware.js";

const router = Router();

router.get('/dashboard', getDashboardStats);
router.get('/users', auth, getAllUsers);
router.patch('/users/:id/role', auth, updateUserRole);
router.get('/inventory', auth, getInventoryReport);
router.patch('/ToggleUserActive/:id', auth, ToggleUserActive);

export default router;
