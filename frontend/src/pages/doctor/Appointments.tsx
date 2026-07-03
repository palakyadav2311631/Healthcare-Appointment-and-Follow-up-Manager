import React, { useEffect, useState } from 'react';
import { doctorService } from '../../services/doctorService';
import { Appointment } from '../../types';

const DoctorAppointments: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [notes, setNotes] = useState('');
  const [medications, setMedications] = useState([{ name: '', dosage: '', frequency: '', times: [] as string[] }]);
  const [submitting, setSubmitting] = useState(false);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const data = await doctorService.getMyAppointments();
      setAppointments(data.appointments);
    } catch (err) {
      setError('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAppointments(); }, []);

  const filtered = filter
    ? appointments.filter((a) => a.status === filter)
    : appointments;

  const handlePostVisit = async () => {
    if (!selectedApt || !notes) return;
    setSubmitting(true);
    try {
      await doctorService.submitPostVisit(selectedApt._id, notes, {
        medications: medications.filter((m) => m.name && m.dosage),
      });
      setSelectedApt(null);
      setNotes('');
      setMedications([{ name: '', dosage: '', frequency: '', times: [] }]);
      fetchAppointments();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  const addMedication = () => {
    setMedications([...medications, { name: '', dosage: '', frequency: '', times: [] }]);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">My Appointments</h1>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm">{error}</div>}

      <div className="flex space-x-2 mb-6">
        {['', 'scheduled', 'completed', 'cancelled'].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1 text-sm rounded-full ${filter === f ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {f || 'All'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-500">Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-8 text-gray-500">No appointments found.</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            {filtered.map((apt) => (
              <div key={apt._id} className={`bg-white rounded-lg shadow p-4 cursor-pointer border-2 ${
                selectedApt?._id === apt._id ? 'border-blue-500' : 'border-transparent'
              }`} onClick={() => setSelectedApt(apt)}>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold">{(apt.patientId as any)?.name || 'Patient'}</p>
                    <p className="text-sm text-gray-500">{apt.date} | {apt.startTime} - {apt.endTime}</p>
                    <p className="text-xs text-gray-400 mt-1">{apt.symptoms?.substring(0, 100)}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    apt.status === 'scheduled' ? 'bg-yellow-100 text-yellow-800' :
                    apt.status === 'completed' ? 'bg-green-100 text-green-800' :
                    'bg-red-100 text-red-800'
                  }`}>{apt.status}</span>
                </div>
                {apt.preVisitSummary && (
                  <div className="mt-2 p-2 bg-blue-50 rounded text-xs">
                    <span className="font-medium">AI Urgency: </span>
                    <span className={`px-1.5 py-0.5 rounded ${
                      apt.preVisitSummary.urgencyLevel === 'High' ? 'bg-red-100 text-red-700' :
                      apt.preVisitSummary.urgencyLevel === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>{apt.preVisitSummary.urgencyLevel}</span>
                    <p className="mt-1"><strong>Chief Complaint:</strong> {apt.preVisitSummary.chiefComplaint}</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div>
            {selectedApt && selectedApt.status === 'scheduled' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold mb-4">Post-Visit Notes</h2>
                <p className="text-sm text-gray-500 mb-2">
                  Patient: {(selectedApt.patientId as any)?.name}
                </p>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Clinical Notes</label>
                  <textarea rows={5} value={notes} onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your clinical notes here..."
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Prescriptions</label>
                  {medications.map((med, i) => (
                    <div key={i} className="grid grid-cols-3 gap-2 mb-2">
                      <input placeholder="Medication" value={med.name}
                        onChange={(e) => {
                          const m = [...medications]; m[i].name = e.target.value; setMedications(m);
                        }}
                        className="px-2 py-1 border rounded text-sm"
                      />
                      <input placeholder="Dosage" value={med.dosage}
                        onChange={(e) => {
                          const m = [...medications]; m[i].dosage = e.target.value; setMedications(m);
                        }}
                        className="px-2 py-1 border rounded text-sm"
                      />
                      <input placeholder="Frequency" value={med.frequency}
                        onChange={(e) => {
                          const m = [...medications]; m[i].frequency = e.target.value; setMedications(m);
                        }}
                        className="px-2 py-1 border rounded text-sm"
                      />
                    </div>
                  ))}
                  <button onClick={addMedication} className="text-sm text-blue-600 hover:underline">+ Add Medication</button>
                </div>

                <button onClick={handlePostVisit} disabled={submitting || !notes}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50">
                  {submitting ? 'Submitting...' : 'Submit Post-Visit Notes'}
                </button>
              </div>
            )}

            {selectedApt && selectedApt.status === 'completed' && selectedApt.postVisitSummary && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold mb-4">Post-Visit Summary</h2>
                <div className="p-4 bg-green-50 rounded">
                  <p><strong>Diagnosis:</strong> {selectedApt.postVisitSummary.diagnosis}</p>
                  <p className="mt-2"><strong>Medication:</strong> {selectedApt.postVisitSummary.medicationSchedule}</p>
                  <p className="mt-2"><strong>Follow-up:</strong> {selectedApt.postVisitSummary.followUpSteps}</p>
                </div>
              </div>
            )}

            {!selectedApt && (
              <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                Select an appointment to view details or submit post-visit notes.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorAppointments;
