import api from './api';

export const adminService = {
  async getDashboardStats(): Promise<any> {
    const { data } = await api.get('/admin/dashboard/stats');
    return data;
  },

  async listDoctors(): Promise<any> {
    const { data } = await api.get('/admin/doctors');
    return data;
  },

  async createDoctor(doctorData: any): Promise<any> {
    const { data } = await api.post('/admin/doctors', doctorData);
    return data;
  },

  async updateDoctor(id: string, doctorData: any): Promise<any> {
    const { data } = await api.put(`/admin/doctors/${id}`, doctorData);
    return data;
  },

  async deleteDoctor(id: string): Promise<any> {
    const { data } = await api.delete(`/admin/doctors/${id}`);
    return data;
  },

  async setDoctorLeave(doctorId: string, leaveDays: string[]): Promise<any> {
    const { data } = await api.put('/admin/doctors/leave', { doctorId, leaveDays });
    return data;
  },
};
