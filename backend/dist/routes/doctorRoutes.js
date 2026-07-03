"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const DoctorController_1 = require("../controllers/DoctorController");
const auth_1 = require("../middleware/auth");
const types_1 = require("../types");
const router = (0, express_1.Router)();
router.get('/specializations', (req, res) => DoctorController_1.doctorController.getSpecializations(req, res));
router.get('/slots/available', (req, res) => DoctorController_1.doctorController.getAvailableSlots(req, res));
router.get('/', (req, res) => DoctorController_1.doctorController.listDoctors(req, res));
router.get('/me/profile', auth_1.authenticate, (0, auth_1.authorize)(types_1.UserRole.DOCTOR), (req, res) => DoctorController_1.doctorController.getMyProfile(req, res));
router.get('/me/appointments', auth_1.authenticate, (0, auth_1.authorize)(types_1.UserRole.DOCTOR), (req, res) => DoctorController_1.doctorController.getMyAppointments(req, res));
router.post('/appointments/post-visit', auth_1.authenticate, (0, auth_1.authorize)(types_1.UserRole.DOCTOR), (req, res) => DoctorController_1.doctorController.submitPostVisitNotes(req, res));
router.get('/:id', (req, res) => DoctorController_1.doctorController.getDoctorProfile(req, res));
exports.default = router;
//# sourceMappingURL=doctorRoutes.js.map