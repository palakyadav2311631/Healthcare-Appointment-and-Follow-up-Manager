import { Router } from 'express';
import { appointmentController } from '../controllers/AppointmentController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../types';

const router = Router();

router.use(authenticate);

router.get('/my', (req, res) =>
  appointmentController.getMyAppointments(req, res)
);

router.post('/', authorize(UserRole.PATIENT), (req, res) =>
  appointmentController.bookAppointment(req, res)
);

router.get('/:id', (req, res) =>
  appointmentController.getAppointmentById(req, res)
);

router.put('/:id/cancel', (req, res) =>
  appointmentController.cancelAppointment(req, res)
);

export default router;
