import api from './api';
import { DoctorProfile, SlotInfo } from '../types';

export const doctorService = {
  async listDoctors(specialization?: string): Promise<{ doctors: DoctorProfile[] }> {
    const params = specialization ? { specialization } : {};
    const { data } = await api.get('/doctors', { params });
    return data;
  },

  async getDoctorProfile(id: string): Promise<{ doctor: DoctorProfile }> {
    const { data } = await api.get(`/doctors/${id}`);
    return data;
  },

  async getAvailableSlots(doctorId: string, date: string): Promise<{ slots: SlotInfo[] }> {
    const { data } = await api.get('/doctors/slots/available', { params: { doctorId, date } });
    return data;
  },

  async getSpecializations(): Promise<{ specializations: string[] }> {
    const { data } = await api.get('/doctors/specializations');
    return data;
  },

  async getMyProfile(): Promise<{ doctor: DoctorProfile }> {
    const { data } = await api.get('/doctors/me/profile');
    return data;
  },

  async submitPostVisit(appointmentId: string, notes: string, prescription?: any): Promise<any> {
    const { data } = await api.post('/doctors/appointments/post-visit', { appointmentId, notes, prescription });
    return data;
  },

  async getMyAppointments(): Promise<{ appointments: any[] }> {
    const { data } = await api.get('/doctors/me/appointments');
    return data;
  },
};
