import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HeartPulse,
  PhoneCall,
  Send,
  CheckCircle,
  Clock,
  ArrowLeft,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

export const Medical = () => {
  const { currentUser } = useAuth();
  const { medicalRequests, submitMedicalRequest } = useData();

  const [urgency, setUrgency] = useState('Moderate');
  const [medType, setMedType] = useState('High Fever & Chills');
  const [symptoms, setSymptoms] = useState('');
  const [successSent, setSuccessSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!symptoms.trim()) {
      setErrorMsg('Please describe your symptoms before dispatching an alert.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      await submitMedicalRequest({
        urgency,
        type: medType,
        symptoms: symptoms.trim()
      });
      setSymptoms('');
      setSuccessSent(true);
      setTimeout(() => setSuccessSent(false), 5000);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to dispatch medical request. Please call Ext. 2108 directly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link
          to="/hostel"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.86rem', fontWeight: 600 }}
        >
          <ArrowLeft size={16} /> Back to Hostel Dashboard
        </Link>
        <span style={{ fontSize: '0.78rem', color: 'var(--danger)', fontWeight: 700 }}>24x7 Health Desk</span>
      </div>

      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--danger-light)',
              border: '1px solid var(--danger-border)',
              color: 'var(--danger)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <HeartPulse size={22} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', marginBottom: '4px' }}>
                Hostel Medical Assistance Coordinator
              </h1>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
                Unwell or injured in your hostel room? Alert the on-duty warden and campus ambulance team immediately.
              </p>
            </div>
          </div>

          <a
            href="tel:+911127892108"
            className="btn btn-danger"
          >
            <PhoneCall size={16} />
            <span>Call Ambulance (Ext. 2108)</span>
          </a>
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '6px' }}>
          Submit Room Medical Alert
        </h2>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
          Your location will be automatically tagged as <strong>{currentUser?.hostelBlock || 'Hostel Block B'} (Room {currentUser?.roomNumber || '304'})</strong>.
        </p>

        {errorMsg && (
          <div className="auth-alert auth-alert-error" style={{ marginBottom: '14px' }}>
            <span>{errorMsg}</span>
          </div>
        )}

        {successSent && (
          <div style={{ background: 'var(--success-light)', color: 'var(--success)', padding: '12px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontSize: '0.88rem', border: '1px solid var(--success-border)' }}>
            <CheckCircle size={18} />
            <span>Medical request dispatched! Warden on-duty and health staff have been notified.</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Urgency Level</label>
              <select className="form-select" value={urgency} onChange={(e) => setUrgency(e.target.value)}>
                <option value="Emergency">High / Emergency (Severe pain, breathing difficulty)</option>
                <option value="Moderate">Moderate (High fever, acute vomiting, deep cut)</option>
                <option value="Mild">Mild / First Aid (Bandage, headache, antacid)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Type of Medical Need</label>
              <select className="form-select" value={medType} onChange={(e) => setMedType(e.target.value)}>
                <option value="High Fever & Chills">High Fever & Chills</option>
                <option value="Sports Sprain / Fracture">Sports Sprain / Bone Injury</option>
                <option value="Severe Stomach Ache / Food Issue">Severe Stomach Ache / Dehydration</option>
                <option value="Allergy / Breathing Issue">Allergy / Breathing Issue</option>
                <option value="General First Aid Box Need">General First Aid Box Need</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Current Symptoms & Details</label>
            <textarea
              className="form-textarea"
              placeholder="Describe what you are feeling, approximate body temperature, or any medicine allergies..."
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-danger" style={{ width: '100%' }} disabled={submitting}>
            <Send size={16} />
            <span>{submitting ? 'Dispatching Alert...' : 'Dispatch Medical Alert to Warden'}</span>
          </button>
        </form>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={16} style={{ color: 'var(--primary)' }} />
          <span>Active & Past Hostel Medical Requests</span>
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {medicalRequests.map(med => (
            <div
              key={med.id}
              style={{
                background: 'var(--bg-surface-subtle)',
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px', flexWrap: 'wrap', gap: '6px' }}>
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-main)' }}>
                  {med.type}
                </div>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '3px 8px',
                    borderRadius: 'var(--radius-full)',
                    background: med.status === 'Resolved' ? 'var(--success-light)' : 'var(--danger-light)',
                    color: med.status === 'Resolved' ? 'var(--success)' : 'var(--danger)'
                  }}
                >
                  {med.status}
                </span>
              </div>

              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                Resident: <strong>{med.studentName}</strong> • {med.hostelBlock} (Room {med.roomNumber}) • {med.timestamp || (med.createdAt ? new Date(med.createdAt).toLocaleString() : 'Just now')}
              </div>

              <p style={{ fontSize: '0.84rem', color: 'var(--text-main)', marginBottom: '8px' }}>
                "{med.symptoms}"
              </p>

              {med.handledBy && (
                <div style={{ fontSize: '0.74rem', color: 'var(--primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <ShieldCheck size={14} /> Handled by: {med.handledBy}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
