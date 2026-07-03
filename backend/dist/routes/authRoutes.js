"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AuthController_1 = require("../controllers/AuthController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.post('/register', (req, res) => AuthController_1.authController.register(req, res));
router.post('/login', (req, res) => AuthController_1.authController.login(req, res));
router.get('/me', auth_1.authenticate, (req, res) => AuthController_1.authController.getMe(req, res));
exports.default = router;
//# sourceMappingURL=authRoutes.js.map