import React, { useEffect, useState } from 'react';
import { appointmentService } from '../../services/appointmentService';
import { Appointment } from '../../types';

const PatientAppointments: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filter) params.status = filter;
      const data = await appointmentService.getMyAppointments(params);
      setAppointments(data.appointments);
    } catch (err) {
      setError('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAppointments(); }, [filter]);

  const handleCancel = async (id: string) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await appointmentService.cancelAppointment(id);
      fetchAppointments();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Cancellation failed');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">My Appointments</h1>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm">{error}</div>}

      <div className="flex space-x-2 mb-6">
        {['', 'scheduled', 'completed', 'cancelled'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 text-sm rounded-full ${
              filter === f ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {f || 'All'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-500">Loading...</div>
      ) : appointments.length === 0 ? (
        <div className="text-center py-8 text-gray-500">No appointments found.</div>
      ) : (
        <div className="space-y-4">
          {appointments.map((apt) => (
            <div key={apt._id} className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-lg">{(apt.doctorId as any)?.name || 'Doctor'}</h3>
                  <p className="text-sm text-gray-500">{(apt as any).doctorProfileId?.specialization || ''}</p>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  apt.status === 'scheduled' ? 'bg-yellow-100 text-yellow-800' :
                  apt.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                  apt.status === 'completed' ? 'bg-green-100 text-green-800' :
                  'bg-red-100 text-red-800'
                }`}>{apt.status}</span>
              </div>
              <div className="mt-3 text-sm text-gray-600">
                <p><strong>Date:</strong> {apt.date} | <strong>Time:</strong> {apt.startTime} - {apt.endTime}</p>
                <p><strong>Symptoms:</strong> {apt.symptoms}</p>
              </div>
              {apt.preVisitSummary && (
                <div className="mt-2 p-3 bg-blue-50 rounded text-sm">
                  <p><strong>AI Urgency:</strong> {apt.preVisitSummary.urgencyLevel}</p>
                  <p><strong>Chief Complaint:</strong> {apt.preVisitSummary.chiefComplaint}</p>
                </div>
              )}
              {apt.postVisitSummary && (
                <div className="mt-2 p-3 bg-green-50 rounded text-sm">
                  <p><strong>Diagnosis:</strong> {apt.postVisitSummary.diagnosis}</p>
                  <p><strong>Medication:</strong> {apt.postVisitSummary.medicationSchedule}</p>
                  <p><strong>Follow-up:</strong> {apt.postVisitSummary.followUpSteps}</p>
                </div>
              )}
              {(apt.status === 'scheduled' || apt.status === 'confirmed') && (
                <div className="mt-3">
                  <button
                    onClick={() => handleCancel(apt._id)}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Cancel Appointment
                  </button>
                </div>
              )}
              {apt.cancellationReason && (
                <p className="mt-1 text-xs text-red-500">Reason: {apt.cancellationReason}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PatientAppointments;
