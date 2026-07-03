import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { doctorService } from '../../services/doctorService';
import { appointmentService } from '../../services/appointmentService';
import { DoctorProfile, SlotInfo } from '../../types';

const BookAppointment: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [specializations, setSpecializations] = useState<string[]>([]);
  const [selectedSpec, setSelectedSpec] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorProfile | null>(null);
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState<SlotInfo[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<SlotInfo | null>(null);
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [summary, setSummary] = useState<any>(null);

  useEffect(() => {
    doctorService.getSpecializations().then((d) => setSpecializations(d.specializations)).catch(() => {});
  }, []);

  const handleSpecChange = async (spec: string) => {
    setSelectedSpec(spec);
    setStep(2);
    try {
      const data = await doctorService.listDoctors(spec);
      setDoctors(data.doctors);
    } catch (err) {
      setError('Failed to load doctors');
    }
  };

  const handleDoctorSelect = (doc: DoctorProfile) => {
    setSelectedDoctor(doc);
    setStep(3);
    setError('');
  };

  const handleDateChange = async (d: string) => {
    setDate(d);
    if (!selectedDoctor) return;
    try {
      const data = await doctorService.getAvailableSlots(selectedDoctor.userId, d);
      setSlots(data.slots);
      setSelectedSlot(null);
    } catch (err) {
      setError('Failed to load slots');
    }
  };

  const handleBook = async () => {
    if (!selectedDoctor || !selectedSlot || !symptoms || !date) {
      setError('Please complete all steps');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await appointmentService.bookAppointment({
        doctorId: selectedDoctor.userId,
        date,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        symptoms,
      });
      setSummary(data.preVisitSummary);
      setSuccess(`Appointment booked successfully with ${selectedDoctor.name}!`);
      if (data.llmWarning) {
        setError(`Note: ${data.llmWarning}`);
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Booking failed. Please try a different date/time.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep(1);
    setSelectedDoctor(null);
    setSelectedSlot(null);
    setDate('');
    setSymptoms('');
    setSummary(null);
    setSuccess('');
    setError('');
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="text-4xl mb-4">&#10003;</div>
          <h2 className="text-2xl font-bold text-green-600 mb-4">{success}</h2>
          {summary && (
            <div className="bg-blue-50 p-4 rounded-lg text-left mb-6">
              <h3 className="font-semibold text-lg mb-2">Pre-Visit Summary (AI Generated)</h3>
              <p><strong>Urgency:</strong> <span className={`px-2 py-0.5 rounded text-sm ${
                summary.urgencyLevel === 'High' ? 'bg-red-100 text-red-700' :
                summary.urgencyLevel === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                'bg-green-100 text-green-700'
              }`}>{summary.urgencyLevel}</span></p>
              <p><strong>Chief Complaint:</strong> {summary.chiefComplaint}</p>
              <div className="mt-2">
                <strong>Suggested Questions:</strong>
                <ul className="list-disc list-inside mt-1 text-sm">
                  {summary.suggestedQuestions?.map((q: string, i: number) => <li key={i}>{q}</li>)}
                </ul>
              </div>
            </div>
          )}
          <button onClick={reset} className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 mr-4">
            Book Another
          </button>
          <button onClick={() => navigate('/patient/appointments')} className="px-6 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
            View Appointments
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Book an Appointment</h1>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm">{error}</div>}

      {/* Progress */}
      <div className="flex mb-8 space-x-2">
        {['Specialization', 'Doctor', 'Date & Time', 'Symptoms'].map((s, i) => (
          <div key={i} className={`flex-1 text-center py-2 text-sm rounded ${
            step > i ? 'bg-blue-600 text-white' : step === i + 1 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-500'
          }`}>{s}</div>
        ))}
      </div>

      {/* Step 1: Specialization */}
      {step === 1 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold mb-4">Select Specialization</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {specializations.map((spec) => (
              <button key={spec} onClick={() => handleSpecChange(spec)}
                className="p-4 border rounded-lg hover:bg-blue-50 hover:border-blue-300 text-left">
                <p className="font-medium">{spec}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Doctor */}
      {step === 2 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold mb-4">Select Doctor ({selectedSpec})</h2>
          <div className="space-y-3">
            {doctors.map((doc) => (
              <button key={doc.id} onClick={() => handleDoctorSelect(doc)}
                className="w-full p-4 border rounded-lg text-left hover:bg-blue-50">
                <p className="font-medium">{doc.name}</p>
                <p className="text-sm text-gray-500">{doc.qualification} | {doc.experience} years exp.</p>
              </button>
            ))}
            {doctors.length === 0 && <p className="text-gray-500">No doctors found in this specialization.</p>}
          </div>
          <button onClick={() => setStep(1)} className="mt-4 text-sm text-blue-600 hover:underline">Back</button>
        </div>
      )}

      {/* Step 3: Date & Time */}
      {step === 3 && selectedDoctor && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold mb-4">Select Date & Time</h2>
          <p className="text-sm text-gray-500 mb-1">Doctor: {selectedDoctor.name}</p>
          <div className="text-xs text-gray-400 mb-4">
            Working hours: {Object.entries(selectedDoctor.workingHours || {}).filter(([_, v]) => v).map(([d, h]) => `${d.slice(0,3)} ${(h as any).start}-${(h as any).end}`).join(', ') || 'N/A'}
          </div>
          <input
            type="date"
            value={date}
            onChange={(e) => handleDateChange(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            className="w-full px-3 py-2 border rounded-md mb-4"
          />
          {slots.length > 0 && (
            <div>
              <h3 className="text-sm font-medium mb-2">Available Slots</h3>
              <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                {slots.map((slot, i) => (
                  <button
                    key={i}
                    disabled={!slot.available}
                    onClick={() => setSelectedSlot(slot)}
                    className={`p-2 text-sm rounded border ${
                      selectedSlot?.startTime === slot.startTime
                        ? 'bg-blue-600 text-white border-blue-600'
                        : slot.available
                        ? 'hover:bg-blue-50 border-gray-200'
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {slot.startTime}
                  </button>
                ))}
              </div>
            </div>
          )}
          {date && slots.length === 0 && (
            <p className="text-gray-500">No available slots for this date.</p>
          )}
          <div className="flex space-x-4 mt-4">
            <button onClick={() => setStep(2)} className="text-sm text-blue-600 hover:underline">Back</button>
            <button
              onClick={() => setStep(4)}
              disabled={!selectedSlot}
              className="ml-auto px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Symptoms & Confirm */}
      {step === 4 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold mb-4">Describe Your Symptoms</h2>
          {selectedDoctor && selectedSlot && (
            <div className="bg-gray-50 p-3 rounded mb-4 text-sm">
              <p><strong>Doctor:</strong> {selectedDoctor.name}</p>
              <p><strong>Date:</strong> {date}</p>
              <p><strong>Time:</strong> {selectedSlot.startTime} - {selectedSlot.endTime}</p>
            </div>
          )}
          <textarea
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            rows={5}
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Describe your symptoms in detail..."
            required
          />
          <div className="flex space-x-4 mt-4">
            <button onClick={() => setStep(3)} className="text-sm text-blue-600 hover:underline">Back</button>
            <button
              onClick={handleBook}
              disabled={loading || !symptoms}
              className="ml-auto px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Booking...' : 'Confirm & Book'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookAppointment;
