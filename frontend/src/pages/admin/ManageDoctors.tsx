import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

const ManageDoctors: React.FC = () => {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', password: 'doctor123', phone: '',
    specialization: '', qualification: '', experience: 0, slotDuration: 30,
    workingHours: {} as any,
  });

  const fetchDoctors = async () => {
    try {
      const data = await adminService.listDoctors();
      setDoctors(data.doctors);
    } catch (err) {
      setError('Failed to load doctors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDoctors(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminService.createDoctor(form);
      setShowForm(false);
      setForm({ name: '', email: '', password: 'doctor123', phone: '', specialization: '', qualification: '', experience: 0, slotDuration: 30, workingHours: {} });
      fetchDoctors();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create doctor');
    }
  };

  const handleDayToggle = (day: string) => {
    const wh = { ...form.workingHours };
    if (wh[day]) {
      delete wh[day];
    } else {
      wh[day] = { start: '09:00', end: '17:00' };
    }
    setForm({ ...form, workingHours: wh });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this doctor?')) return;
    try {
      await adminService.deleteDoctor(id);
      fetchDoctors();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Manage Doctors</h1>
        <button onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
          {showForm ? 'Cancel' : 'Add Doctor'}
        </button>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm">{error}</div>}

      {showForm && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Create Doctor</h2>
          <form onSubmit={handleCreate}>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-md" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 border rounded-md" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Specialization</label>
                <input type="text" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                  className="w-full px-3 py-2 border rounded-md" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Qualification</label>
                <input type="text" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                  className="w-full px-3 py-2 border rounded-md" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Experience (years)</label>
                <input type="number" value={form.experience} onChange={(e) => setForm({ ...form, experience: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Slot Duration (min)</label>
                <input type="number" value={form.slotDuration} onChange={(e) => setForm({ ...form, slotDuration: parseInt(e.target.value) || 30 })}
                  className="w-full px-3 py-2 border rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Phone</label>
                <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2 border rounded-md" />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium mb-2">Working Hours</label>
              <div className="grid grid-cols-4 gap-2">
                {DAYS.map((day) => (
                  <div key={day} className={`p-2 border rounded cursor-pointer text-center text-sm ${form.workingHours[day] ? 'bg-blue-50 border-blue-300' : 'bg-gray-50'}`}
                    onClick={() => handleDayToggle(day)}>
                    <p className="font-medium capitalize">{day.slice(0, 3)}</p>
                    {form.workingHours[day] && (
                      <div className="text-xs mt-1">
                        <input type="time" value={form.workingHours[day].start}
                          onChange={(e) => {
                            const wh = { ...form.workingHours };
                            wh[day] = { ...wh[day], start: e.target.value };
                            setForm({ ...form, workingHours: wh });
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className="w-full px-1 py-0.5 border rounded"
                        />
                        <span className="mx-1">-</span>
                        <input type="time" value={form.workingHours[day].end}
                          onChange={(e) => {
                            const wh = { ...form.workingHours };
                            wh[day] = { ...wh[day], end: e.target.value };
                            setForm({ ...form, workingHours: wh });
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className="w-full px-1 py-0.5 border rounded"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <button type="submit" className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
              Create Doctor
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center py-8 text-gray-500">Loading...</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Specialization</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Slots</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {doctors.map((doc) => (
                <tr key={doc.id}>
                  <td className="px-6 py-4">{doc.name}</td>
                  <td className="px-6 py-4">{doc.specialization}</td>
                  <td className="px-6 py-4 text-sm">{doc.email}</td>
                  <td className="px-6 py-4 text-sm">{doc.slotDuration} min</td>
                  <td className="px-6 py-4">
                    <button onClick={() => handleDelete(doc.id)}
                      className="text-sm text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManageDoctors;
