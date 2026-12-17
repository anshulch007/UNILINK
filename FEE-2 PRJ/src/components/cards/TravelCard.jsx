import React, { useState } from 'react';
import {
  Clock,
  Calendar,
  ArrowRight,
  Phone,
  CheckCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { UserAvatar } from '../UserAvatar';

export const TravelCard = ({ ride }) => {
  const { currentUser } = useAuth();
  const { bookRideSeat } = useData();
  const [booking, setBooking] = useState(false);
  const [bookError, setBookError] = useState('');

  const isPassenger = ride.passengers?.includes(currentUser?.name);
  const isDriver = ride.driverId ? ride.driverId === currentUser?.id : ride.driverName === currentUser?.name;
  const isFull = ride.availableSeats <= 0;

  const handleBookSeat = async () => {
    setBooking(true);
    setBookError('');
    try {
      await bookRideSeat(ride.id);
    } catch (err) {
      setBookError(err.message || 'Unable to reserve seat.');
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="card card-lift" style={{ marginBottom: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <UserAvatar name={ride.driverName} size="md" />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-main)' }}>
              {ride.driverName}
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              {ride.vehicleType} • {ride.farePerPerson}
            </div>
          </div>
        </div>

        <span
          style={{
            fontSize: '0.74rem',
            fontWeight: 600,
            padding: '3px 9px',
            borderRadius: 'var(--radius-sm)',
            background: isFull ? 'var(--danger-light)' : 'var(--success-light)',
            color: isFull ? 'var(--danger)' : 'var(--success)',
            border: `1px solid ${isFull ? 'var(--danger-border)' : 'var(--success-border)'}`
          }}
        >
          {isFull ? 'Filled / No Seats' : `${ride.availableSeats} of ${ride.totalSeats} Seats Available`}
        </span>
      </div>

      <div style={{ background: 'var(--bg-surface-subtle)', padding: '12px 14px', borderRadius: 'var(--radius-md)', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-main)', flexWrap: 'wrap' }}>
          <span style={{ color: 'var(--primary)' }}>{ride.from}</span>
          <ArrowRight size={16} style={{ color: 'var(--text-muted)' }} />
          <span style={{ color: 'var(--secondary)' }}>{ride.to}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '8px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Calendar size={13} />
            <span>{ride.date}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Clock size={13} />
            <span>{ride.time}</span>
          </div>
        </div>
      </div>

      {ride.notes && (
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '12px', fontStyle: 'italic' }}>
          "{ride.notes}"
        </p>
      )}

      {bookError && (
        <div style={{ fontSize: '0.76rem', color: 'var(--danger)', marginBottom: '8px', fontWeight: 600 }}>
          {bookError}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          <Phone size={13} />
          <span>{ride.contactPhone}</span>
        </div>

        {isDriver ? (
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--primary)' }}>Your Carpool Offer</span>
        ) : isPassenger ? (
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <CheckCircle size={14} /> Reserved
          </span>
        ) : (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleBookSeat}
            disabled={isFull || booking}
            style={{ fontSize: '0.8rem', padding: '6px 14px' }}
          >
            {isFull ? 'Ride Full' : booking ? 'Reserving...' : 'Request Seat'}
          </button>
        )}
      </div>
    </div>
  );
};
