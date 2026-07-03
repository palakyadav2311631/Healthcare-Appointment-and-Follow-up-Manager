import DoctorProfile from '../models/DoctorProfile';
import Appointment from '../models/Appointment';
import { SlotInfo, AppointmentStatus } from '../types';

const DAYS_MAP: Record<string, string> = {
  sunday: 'sunday',
  monday: 'monday',
  tuesday: 'tuesday',
  wednesday: 'wednesday',
  thursday: 'thursday',
  friday: 'friday',
  saturday: 'saturday',
};

export class SlotService {
  async getAvailableSlots(doctorId: string, date: string): Promise<SlotInfo[]> {
    const doctorProfile = await DoctorProfile.findOne({ userId: doctorId });
    if (!doctorProfile) throw new Error('Doctor profile not found');

    const dayOfWeek = new Date(date).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    const dayKey = DAYS_MAP[dayOfWeek] as keyof typeof doctorProfile.workingHours;
    const workingHour = doctorProfile.workingHours[dayKey] as { start: string; end: string } | undefined;

    if (!workingHour) return [];

    if (doctorProfile.leaveDays.includes(date)) return [];

    const slotDuration = doctorProfile.slotDuration;
    const slots = this.generateTimeSlots(workingHour.start, workingHour.end, slotDuration);

    const bookedAppointments = await Appointment.find({
      doctorId,
      date,
      status: { $in: [AppointmentStatus.SCHEDULED, AppointmentStatus.CONFIRMED] },
    }).select('startTime endTime');

    const bookedTimes = new Set(
      bookedAppointments.map((apt) => `${apt.startTime}-${apt.endTime}`)
    );

    return slots.map((slot) => ({
      ...slot,
      available: !bookedTimes.has(`${slot.startTime}-${slot.endTime}`),
    }));
  }

  async isSlotAvailable(
    doctorId: string,
    date: string,
    startTime: string,
    endTime: string,
    excludeAppointmentId?: string
  ): Promise<boolean> {
    const query: any = {
      doctorId,
      date,
      startTime,
      endTime,
      status: { $in: [AppointmentStatus.SCHEDULED, AppointmentStatus.CONFIRMED] },
    };
    if (excludeAppointmentId) {
      query._id = { $ne: excludeAppointmentId };
    }
    const existing = await Appointment.findOne(query);
    return !existing;
  }

  async holdSlot(
    doctorId: string,
    date: string,
    startTime: string,
    endTime: string,
    holdDurationMs: number = 600000
  ): Promise<{ held: boolean; expiresAt: Date }> {
    const available = await this.isSlotAvailable(doctorId, date, startTime, endTime);
    if (!available) throw new Error('Slot is already booked');

    const expiresAt = new Date(Date.now() + holdDurationMs);
    return { held: true, expiresAt };
  }

  private generateTimeSlots(start: string, end: string, duration: number): SlotInfo[] {
    const slots: SlotInfo[] = [];
    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);

    let current = startH * 60 + startM;
    const endTotal = endH * 60 + endM;

    while (current + duration <= endTotal) {
      const slotStartH = Math.floor(current / 60);
      const slotStartM = current % 60;
      const slotEndH = Math.floor((current + duration) / 60);
      const slotEndM = (current + duration) % 60;

      slots.push({
        date: new Date().toISOString().split('T')[0],
        startTime: `${String(slotStartH).padStart(2, '0')}:${String(slotStartM).padStart(2, '0')}`,
        endTime: `${String(slotEndH).padStart(2, '0')}:${String(slotEndM).padStart(2, '0')}`,
        available: true,
      });

      current += duration;
    }

    return slots;
  }
}

export const slotService = new SlotService();
