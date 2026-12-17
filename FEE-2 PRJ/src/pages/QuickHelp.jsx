import React, { useState } from 'react';
import {
  PhoneCall,
  ShieldAlert,
  HeartPulse,
  Check,
  Copy,
  Clock,
  MapPin
} from 'lucide-react';
import { useData } from '../context/DataContext';

export const QuickHelp = () => {
  const { quickHelp } = useData();
  const [copiedIndex, setCopiedIndex] = useState(null);

  const copyToClipboard = (text, index) => {
    navigator.clipboard?.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card" style={{ padding: '24px' }}>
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
            <ShieldAlert size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', marginBottom: '4px' }}>
              Campus Emergency & Quick Helplines
            </h1>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
              24x7 verified campus hotlines for medical response, safety, proctorial grievances, and emergency services.
            </p>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {quickHelp.map((item, index) => (
          <div key={index} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    padding: '3px 9px',
                    borderRadius: 'var(--radius-sm)',
                    background: item.type === 'Emergency' || item.type === 'Medical'
                      ? 'var(--danger-light)'
                      : item.type === 'Safety'
                        ? 'var(--warning-light)'
                        : 'var(--primary-light)',
                    color: item.type === 'Emergency' || item.type === 'Medical'
                      ? 'var(--danger)'
                      : item.type === 'Safety'
                        ? 'var(--warning)'
                        : 'var(--primary)',
                    border: '1px solid var(--border-subtle)'
                  }}
                >
                  {item.type}
                </span>

                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={12} />
                  {item.hours}
                </span>
              </div>

              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '8px', lineHeight: '1.3' }}>
                {item.title}
              </h3>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                <MapPin size={14} style={{ color: 'var(--secondary)' }} />
                <span>{item.location}</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
              <a
                href={`tel:${item.phone.replace(/[^0-9+]/g, '')}`}
                className="btn btn-danger btn-sm"
                style={{ flex: 1, fontSize: '0.82rem' }}
              >
                <PhoneCall size={14} />
                <span>Call {item.phone}</span>
              </a>

              <button
                className="btn btn-secondary btn-sm"
                onClick={() => copyToClipboard(item.phone, index)}
                title="Copy phone number"
                style={{ padding: '6px 10px' }}
              >
                {copiedIndex === index ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: '20px' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <HeartPulse size={18} style={{ color: 'var(--primary)' }} />
          <span>Standard Emergency Protocol</span>
        </h3>
        <ol style={{ paddingLeft: '20px', fontSize: '0.86rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <li>In case of urgent medical assistance in hostels, submit an alert via the <strong>HostelConnect Medical Desk</strong> or call the 24x7 Ambulance at <strong>Ext. 2108</strong>.</li>
          <li>For ragging or intimidation, contact the Anti-Ragging squad helpline directly at <strong>1800-180-5522</strong>. Identity remains completely confidential.</li>
          <li>For night gate assistance or lost keys, report to the Main Gate Security Pavilion at <strong>Ext. 2001</strong>.</li>
        </ol>
      </div>
    </div>
  );
};
