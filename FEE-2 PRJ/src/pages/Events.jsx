import React, { useState } from 'react';
import {
  Calendar,
  Plus
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { EventCard } from '../components/cards/EventCard';
import { CreateItemModal } from '../components/modals/CreateItemModal';

export const Events = () => {
  const { events } = useData();
  const [activeCategory, setActiveCategory] = useState('All');
  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false);

  const categories = ['All', 'Technical', 'Cultural', 'Workshop', 'Academic', 'Sports'];

  const filteredEvents = events.filter(e => {
    if (activeCategory === 'All') return true;
    return e.category?.toLowerCase() === activeCategory.toLowerCase();
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="page-header">
        <div className="page-header-row">
          <div className="page-header-title">
            <div className="page-header-icon" style={{ background: 'var(--accent-amber-light)', color: 'var(--accent-amber)' }}>
              <Calendar size={20} />
            </div>
            <div>
              <h1>Campus Events & Hackathons</h1>
              <p className="page-header-desc">
                College fests, technical hackathons, invited guest lectures, and sports championships.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setIsCreateEventOpen(true)}
          >
            <Plus size={15} />
            <span>Host / Add Event</span>
          </button>
        </div>
      </div>

      <div className="filter-bar">
        {categories.map(cat => (
          <button
            key={cat}
            type="button"
            className={`filter-chip ${activeCategory === cat ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat === 'All' ? 'All Events' : cat}
          </button>
        ))}
      </div>

      {filteredEvents.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
          <Calendar size={32} style={{ margin: '0 auto 12px auto', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
            No events in this category
          </h3>
          <p style={{ fontSize: '0.84rem', marginBottom: '14px' }}>
            No upcoming events match "{activeCategory}" right now.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setActiveCategory('All')}
          >
            View All Events
          </button>
        </div>
      ) : (
        <div className="grid-2">
          {filteredEvents.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}

      <CreateItemModal
        isOpen={isCreateEventOpen}
        onClose={() => setIsCreateEventOpen(false)}
        defaultTab="event"
      />
    </div>
  );
};
