import { Router } from 'express';
import { adminController } from '../controllers/AdminController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../types';

const router = Router();

router.use(authenticate);
router.use(authorize(UserRole.ADMIN));

router.get('/dashboard/stats', (req, res) => adminController.getDashboardStats(req, res));

router.get('/doctors', (req, res) => adminController.listDoctors(req, res));
router.post('/doctors', (req, res) => adminController.createDoctor(req, res));
router.put('/doctors/leave', (req, res) => adminController.setDoctorLeave(req, res));
router.put('/doctors/:id', (req, res) => adminController.updateDoctor(req, res));
router.delete('/doctors/:id', (req, res) => adminController.deleteDoctor(req, res));

export default router;
