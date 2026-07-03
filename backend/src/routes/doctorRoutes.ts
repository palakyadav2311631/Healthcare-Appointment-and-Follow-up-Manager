import { Router } from 'express';
import { doctorController } from '../controllers/DoctorController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../types';

const router = Router();

router.get('/specializations', (req, res) => doctorController.getSpecializations(req, res));
router.get('/slots/available', (req, res) => doctorController.getAvailableSlots(req, res));
router.get('/', (req, res) => doctorController.listDoctors(req, res));

router.get('/me/profile', authenticate, authorize(UserRole.DOCTOR), (req, res) =>
  doctorController.getMyProfile(req, res)
);

router.get('/me/appointments', authenticate, authorize(UserRole.DOCTOR), (req, res) =>
  doctorController.getMyAppointments(req, res)
);

router.post('/appointments/post-visit', authenticate, authorize(UserRole.DOCTOR), (req, res) =>
  doctorController.submitPostVisitNotes(req, res)
);

router.get('/:id', (req, res) => doctorController.getDoctorProfile(req, res));

export default router;
