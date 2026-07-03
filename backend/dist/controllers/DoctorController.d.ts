import { Response } from 'express';
import { AuthRequest } from '../types';
export declare class DoctorController {
    listDoctors(req: AuthRequest, res: Response): Promise<void>;
    getDoctorProfile(req: AuthRequest, res: Response): Promise<void>;
    getMyProfile(req: AuthRequest, res: Response): Promise<void>;
    getAvailableSlots(req: AuthRequest, res: Response): Promise<void>;
    getMyAppointments(req: AuthRequest, res: Response): Promise<void>;
    submitPostVisitNotes(req: AuthRequest, res: Response): Promise<void>;
    getSpecializations(req: AuthRequest, res: Response): Promise<void>;
}
export declare const doctorController: DoctorController;
//# sourceMappingURL=DoctorController.d.ts.map