import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UtensilsCrossed,
  Clock,
  Star,
  Send,
  CheckCircle,
  ArrowLeft,
  Coffee,
  Sun,
  Sunset,
  Moon
} from 'lucide-react';
import { useData } from '../context/DataContext';

export const Mess = () => {
  const { messMenu } = useData();
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // JS Date.getDay() returns 0 for Sunday through 6 for Saturday.
  const currentDayIndex = new Date().getDay();
  const todayName = days[(currentDayIndex + 6) % 7];

  const [selectedDay, setSelectedDay] = useState(todayName);
  const [rating, setRating] = useState(5);
  const [feedbackMeal, setFeedbackMeal] = useState('Dinner');
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackError, setFeedbackError] = useState('');
  const [submittedFeedback, setSubmittedFeedback] = useState(false);

  const menu = messMenu[selectedDay] || messMenu['Monday'];

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    if (!feedbackText.trim()) {
      setFeedbackError('Please enter your comments or suggestions before submitting.');
      return;
    }
    setFeedbackError('');
    setSubmittedFeedback(true);
    setFeedbackText('');
    setTimeout(() => setSubmittedFeedback(false), 4000);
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
        <span style={{ fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 700 }}>Hostel Central Mess</span>
      </div>

      <div className="card" style={{ padding: '24px' }}>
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
            <UtensilsCrossed size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', marginBottom: '4px' }}>
              Weekly Mess Timings & Menu
            </h1>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
              Nutritious 4-meal daily schedule curated by the Student Mess Welfare Committee.
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {days.map(day => {
          const isSelected = selectedDay === day;
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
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
              {day} {day === todayName ? '• Today' : ''}
            </button>
          );
        })}
      </div>

      <div className="grid-2">
        <div className="card" style={{ borderLeft: '3px solid var(--primary-accent)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Coffee size={18} style={{ color: 'var(--primary-accent)' }} />
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Breakfast</h3>
            </div>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Clock size={12} /> {menu.breakfast.time}
            </span>
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: '1.5', margin: 0 }}>
            {menu.breakfast.items}
          </p>
        </div>

        <div className="card" style={{ borderLeft: '3px solid var(--info)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sun size={18} style={{ color: 'var(--info)' }} />
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Lunch</h3>
            </div>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Clock size={12} /> {menu.lunch.time}
            </span>
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: '1.5', margin: 0 }}>
            {menu.lunch.items}
          </p>
        </div>

        <div className="card" style={{ borderLeft: '3px solid var(--success)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sunset size={18} style={{ color: 'var(--success)' }} />
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Evening Snacks & Tea</h3>
            </div>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Clock size={12} /> {menu.snacks.time}
            </span>
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: '1.5', margin: 0 }}>
            {menu.snacks.items}
          </p>
        </div>

        <div className="card" style={{ borderLeft: '3px solid var(--secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Moon size={18} style={{ color: 'var(--secondary)' }} />
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Dinner (Special)</h3>
            </div>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Clock size={12} /> {menu.dinner.time}
            </span>
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: '1.5', margin: 0 }}>
            {menu.dinner.items}
          </p>
        </div>
      </div>

      <div className="card" style={{ padding: '20px' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '6px' }}>
          Rate Today's Food Quality & Leave Feedback
        </h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
          Directly sent to the Chief Warden and Mess Contractor for menu improvements.
        </p>

        {submittedFeedback ? (
          <div style={{ background: 'var(--success-light)', color: 'var(--success)', padding: '12px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem' }}>
            <CheckCircle size={18} />
            <span>Thank you! Your feedback has been recorded for the weekly Mess Audit.</span>
          </div>
        ) : (
          <form onSubmit={handleFeedbackSubmit}>
            <div className="grid-2" style={{ marginBottom: '12px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Select Meal</label>
                <select className="form-select" value={feedbackMeal} onChange={(e) => setFeedbackMeal(e.target.value)}>
                  <option value="Breakfast">Breakfast</option>
                  <option value="Lunch">Lunch</option>
                  <option value="Evening Snacks">Evening Snacks</option>
                  <option value="Dinner">Dinner</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Quality Rating</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 0' }}>
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      style={{ color: star <= rating ? 'var(--accent-amber)' : 'var(--border-strong)', cursor: 'pointer' }}
                    >
                      <Star size={22} fill={star <= rating ? 'var(--accent-amber)' : 'none'} />
                    </button>
                  ))}
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, marginLeft: '6px' }}>{rating}/5 Stars</span>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Comments or Special Menu Suggestions</label>
              <textarea
                className="form-textarea"
                rows={2}
                placeholder="e.g. Taste was great today, please add sweet curd to lunch..."
                value={feedbackText}
                onChange={(e) => {
                  setFeedbackText(e.target.value);
                  if (feedbackError) setFeedbackError('');
                }}
                required
              />
              {feedbackError && (
                <div style={{ fontSize: '0.76rem', color: 'var(--danger)', marginTop: '4px' }}>{feedbackError}</div>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-sm">
              <Send size={14} /> Submit Mess Rating
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
