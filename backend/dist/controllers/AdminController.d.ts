import { Response } from 'express';
import { AuthRequest } from '../types';
export declare class AdminController {
    createDoctor(req: AuthRequest, res: Response): Promise<void>;
    updateDoctor(req: AuthRequest, res: Response): Promise<void>;
    deleteDoctor(req: AuthRequest, res: Response): Promise<void>;
    listDoctors(req: AuthRequest, res: Response): Promise<void>;
    setDoctorLeave(req: AuthRequest, res: Response): Promise<void>;
    getDashboardStats(req: AuthRequest, res: Response): Promise<void>;
    private handleDoctorLeave;
}
export declare const adminController: AdminController;
//# sourceMappingURL=AdminController.d.ts.map