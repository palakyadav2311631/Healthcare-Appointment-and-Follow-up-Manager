import { SlotInfo } from '../types';
export declare class SlotService {
    getAvailableSlots(doctorId: string, date: string): Promise<SlotInfo[]>;
    isSlotAvailable(doctorId: string, date: string, startTime: string, endTime: string, excludeAppointmentId?: string): Promise<boolean>;
    holdSlot(doctorId: string, date: string, startTime: string, endTime: string, holdDurationMs?: number): Promise<{
        held: boolean;
        expiresAt: Date;
    }>;
    private generateTimeSlots;
}
export declare const slotService: SlotService;
//# sourceMappingURL=SlotService.d.ts.map