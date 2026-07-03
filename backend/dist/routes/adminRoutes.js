"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AdminController_1 = require("../controllers/AdminController");
const auth_1 = require("../middleware/auth");
const types_1 = require("../types");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.use((0, auth_1.authorize)(types_1.UserRole.ADMIN));
router.get('/dashboard/stats', (req, res) => AdminController_1.adminController.getDashboardStats(req, res));
router.get('/doctors', (req, res) => AdminController_1.adminController.listDoctors(req, res));
router.post('/doctors', (req, res) => AdminController_1.adminController.createDoctor(req, res));
router.put('/doctors/leave', (req, res) => AdminController_1.adminController.setDoctorLeave(req, res));
router.put('/doctors/:id', (req, res) => AdminController_1.adminController.updateDoctor(req, res));
router.delete('/doctors/:id', (req, res) => AdminController_1.adminController.deleteDoctor(req, res));
exports.default = router;
//# sourceMappingURL=adminRoutes.js.map