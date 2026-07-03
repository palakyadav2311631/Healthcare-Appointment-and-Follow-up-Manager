import { Response } from 'express';
import { AuthRequest } from '../types';
export declare class AppointmentController {
    bookAppointment(req: AuthRequest, res: Response): Promise<void>;
    getMyAppointments(req: AuthRequest, res: Response): Promise<void>;
    getAppointmentById(req: AuthRequest, res: Response): Promise<void>;
    cancelAppointment(req: AuthRequest, res: Response): Promise<void>;
}
export declare const appointmentController: AppointmentController;
//# sourceMappingURL=AppointmentController.d.ts.map