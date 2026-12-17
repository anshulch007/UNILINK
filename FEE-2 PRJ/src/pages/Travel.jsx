import React, { useState } from 'react';
import {
  Car,
  PlusCircle
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { TravelCard } from '../components/cards/TravelCard';
import { CreateItemModal } from '../components/modals/CreateItemModal';

export const Travel = () => {
  const { travelRides } = useData();
  const [filterType, setFilterType] = useState('All');
  const [isPostRideOpen, setIsPostRideOpen] = useState(false);

  const filteredRides = travelRides.filter(r => {
    if (filterType === 'All') return true;
    return r.type === filterType;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-surface-subtle)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <Car size={22} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', marginBottom: '4px' }}>
                Campus Carpool & Travel Connect
              </h1>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
                Share daily commutes to metro stations, split cabs to railway stations & airports, and coordinate student travel.
              </p>
            </div>
          </div>

          <button
            className="btn btn-primary"
            onClick={() => setIsPostRideOpen(true)}
          >
            <PlusCircle size={15} />
            <span>Post Ride / Request</span>
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {[
          { id: 'All', label: 'All Rides' },
          { id: 'Offering Ride', label: 'Offering Ride' },
          { id: 'Looking for Ride', label: 'Looking for Ride' }
        ].map(item => {
          const isSelected = filterType === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setFilterType(item.id)}
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.82rem',
                fontWeight: isSelected ? 700 : 500,
                background: isSelected ? 'var(--btn-primary-bg)' : 'var(--bg-surface)',
                color: isSelected ? 'var(--btn-primary-text)' : 'var(--text-muted)',
                border: isSelected ? '1px solid var(--btn-primary-bg)' : '1px solid var(--border-subtle)',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {filteredRides.length > 0 ? (
          filteredRides.map(ride => (
            <TravelCard key={ride.id} ride={ride} />
          ))
        ) : (
          <div className="card" style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)' }}>
            <Car size={36} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>No Travel Listings Found</h3>
            <p style={{ fontSize: '0.88rem', margin: 0 }}>Be the first to offer or request a carpool commute.</p>
          </div>
        )}
      </div>

      <CreateItemModal
        isOpen={isPostRideOpen}
        onClose={() => setIsPostRideOpen(false)}
        defaultTab="travel"
      />
    </div>
  );
};
