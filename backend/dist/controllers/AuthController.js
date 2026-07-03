"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authController = exports.AuthController = void 0;
const User_1 = __importDefault(require("../models/User"));
const DoctorProfile_1 = __importDefault(require("../models/DoctorProfile"));
const types_1 = require("../types");
const auth_1 = require("../middleware/auth");
class AuthController {
    async register(req, res) {
        try {
            const { name, email, password, role, phone } = req.body;
            const existingUser = await User_1.default.findOne({ email });
            if (existingUser) {
                res.status(400).json({ message: 'User with this email already exists' });
                return;
            }
            const user = await User_1.default.create({ name, email, password, role: role || types_1.UserRole.PATIENT, phone });
            const token = (0, auth_1.generateToken)({
                id: user._id.toString(),
                email: user.email,
                role: user.role,
                name: user.name,
            });
            res.status(201).json({
                message: 'User registered successfully',
                token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    phone: user.phone,
                },
            });
        }
        catch (error) {
            console.error('Register error:', error);
            res.status(500).json({ message: 'Registration failed', error: error.message });
        }
    }
    async login(req, res) {
        try {
            const { email, password } = req.body;
            const user = await User_1.default.findOne({ email }).select('+password');
            if (!user) {
                res.status(401).json({ message: 'Invalid email or password' });
                return;
            }
            const isMatch = await user.comparePassword(password);
            if (!isMatch) {
                res.status(401).json({ message: 'Invalid email or password' });
                return;
            }
            const token = (0, auth_1.generateToken)({
                id: user._id.toString(),
                email: user.email,
                role: user.role,
                name: user.name,
            });
            let doctorProfile = null;
            if (user.role === types_1.UserRole.DOCTOR) {
                doctorProfile = await DoctorProfile_1.default.findOne({ userId: user._id });
            }
            res.json({
                message: 'Login successful',
                token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    phone: user.phone,
                },
                doctorProfile,
            });
        }
        catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ message: 'Login failed', error: error.message });
        }
    }
    async getMe(req, res) {
        try {
            const user = await User_1.default.findById(req.user?.id);
            if (!user) {
                res.status(404).json({ message: 'User not found' });
                return;
            }
            let doctorProfile = null;
            if (user.role === types_1.UserRole.DOCTOR) {
                doctorProfile = await DoctorProfile_1.default.findOne({ userId: user._id });
            }
            res.json({
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    phone: user.phone,
                },
                doctorProfile,
            });
        }
        catch (error) {
            res.status(500).json({ message: 'Server error', error: error.message });
        }
    }
}
exports.AuthController = AuthController;
exports.authController = new AuthController();
//# sourceMappingURL=AuthController.js.map