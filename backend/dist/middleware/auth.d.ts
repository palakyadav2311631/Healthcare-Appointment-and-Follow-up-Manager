import { Response, NextFunction } from 'express';
import { AuthRequest, UserRole } from '../types';
interface JwtPayload {
    id: string;
    email: string;
    role: UserRole;
    name: string;
}
export declare const authenticate: (req: AuthRequest, res: Response, next: NextFunction) => void;
export declare const authorize: (...roles: UserRole[]) => (req: AuthRequest, res: Response, next: NextFunction) => void;
export declare const generateToken: (payload: JwtPayload) => string;
export {};
//# sourceMappingURL=auth.d.ts.map