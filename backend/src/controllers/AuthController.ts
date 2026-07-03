import { Response } from 'express';
import User from '../models/User';
import DoctorProfile from '../models/DoctorProfile';
import { AuthRequest, UserRole } from '../types';
import { generateToken } from '../middleware/auth';

export class AuthController {
  async register(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { name, email, password, role, phone } = req.body;

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        res.status(400).json({ message: 'User with this email already exists' });
        return;
      }

      const user = await User.create({ name, email, password, role: role || UserRole.PATIENT, phone });

      const token = generateToken({
        id: user._id.toString(),
        email: user.email,
        role: user.role as UserRole,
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
    } catch (error: any) {
      console.error('Register error:', error);
      res.status(500).json({ message: 'Registration failed', error: error.message });
    }
  }

  async login(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ email }).select('+password');
      if (!user) {
        res.status(401).json({ message: 'Invalid email or password' });
        return;
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        res.status(401).json({ message: 'Invalid email or password' });
        return;
      }

      const token = generateToken({
        id: user._id.toString(),
        email: user.email,
        role: user.role as UserRole,
        name: user.name,
      });

      let doctorProfile = null;
      if (user.role === UserRole.DOCTOR) {
        doctorProfile = await DoctorProfile.findOne({ userId: user._id });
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
    } catch (error: any) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Login failed', error: error.message });
    }
  }

  async getMe(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = await User.findById(req.user?.id);
      if (!user) {
        res.status(404).json({ message: 'User not found' });
        return;
      }

      let doctorProfile = null;
      if (user.role === UserRole.DOCTOR) {
        doctorProfile = await DoctorProfile.findOne({ userId: user._id });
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
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
}

export const authController = new AuthController();
