import api from './api';
import { Appointment } from '../types';

export const appointmentService = {
  async bookAppointment(data: {
    doctorId: string;
    date: string;
    startTime: string;
    endTime: string;
    symptoms: string;
  }): Promise<{ message: string; appointment: Appointment; preVisitSummary?: any; llmWarning?: string; calendarWarning?: string }> {
    const { data: res } = await api.post('/appointments', data);
    return res;
  },

  async getMyAppointments(params?: { status?: string; date?: string }): Promise<{ appointments: Appointment[] }> {
    const { data } = await api.get('/appointments/my', { params });
    return data;
  },

  async getAppointmentById(id: string): Promise<{ appointment: Appointment }> {
    const { data } = await api.get(`/appointments/${id}`);
    return data;
  },

  async cancelAppointment(id: string, reason?: string): Promise<{ message: string; appointment: Appointment }> {
    const { data } = await api.put(`/appointments/${id}/cancel`, { reason });
    return data;
  },
};
