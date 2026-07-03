"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AppointmentController_1 = require("../controllers/AppointmentController");
const auth_1 = require("../middleware/auth");
const types_1 = require("../types");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.get('/my', (req, res) => AppointmentController_1.appointmentController.getMyAppointments(req, res));
router.post('/', (0, auth_1.authorize)(types_1.UserRole.PATIENT), (req, res) => AppointmentController_1.appointmentController.bookAppointment(req, res));
router.get('/:id', (req, res) => AppointmentController_1.appointmentController.getAppointmentById(req, res));
router.put('/:id/cancel', (req, res) => AppointmentController_1.appointmentController.cancelAppointment(req, res));
exports.default = router;
//# sourceMappingURL=appointmentRoutes.js.map