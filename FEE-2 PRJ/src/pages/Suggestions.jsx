import React, { useState } from 'react';
import {
  Lightbulb,
  PlusCircle,
  ShieldCheck
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { SuggestionCard } from '../components/cards/SuggestionCard';
import { CreateItemModal } from '../components/modals/CreateItemModal';

export const Suggestions = () => {
  const { suggestions } = useData();
  const [activeCategory, setActiveCategory] = useState('All');
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

  const categoryChips = [
    { id: 'All', label: 'All Suggestions' },
    { id: 'Campus Infrastructure', label: 'Campus Infrastructure' },
    { id: 'Cafeteria & Mess', label: 'Cafeteria & Mess' },
    { id: 'Library', label: 'Library' },
    { id: 'Transport & Parking', label: 'Transport & Parking' }
  ];

  const filteredSuggestions = suggestions.filter(s => {
    if (activeCategory === 'All') return true;
    return s.category?.toLowerCase() === activeCategory.toLowerCase();
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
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
              <Lightbulb size={22} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', marginBottom: '4px' }}>
                Anonymous Suggestions Box
              </h1>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
                Direct feedback channel to university administration, Dean of Student Affairs, and campus welfare committees.
              </p>
            </div>
          </div>

          <button
            className="btn btn-primary"
            onClick={() => setIsSubmitModalOpen(true)}
          >
            <PlusCircle size={15} />
            <span>Submit Suggestion</span>
          </button>
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--bg-surface-subtle)',
            color: 'var(--text-muted)',
            padding: '6px 12px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.8rem',
            border: '1px solid var(--border-subtle)'
          }}
        >
          <ShieldCheck size={15} style={{ color: 'var(--success)' }} />
          <span><strong>100% Anonymous:</strong> Your identity, university email, and roll number are never logged or attached to suggestions.</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {categoryChips.map(chip => {
          const isSelected = activeCategory === chip.id;
          return (
            <button
              key={chip.id}
              onClick={() => setActiveCategory(chip.id)}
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
              {chip.label}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {filteredSuggestions.length > 0 ? (
          filteredSuggestions.map(suggestion => (
            <SuggestionCard key={suggestion.id} suggestion={suggestion} />
          ))
        ) : (
          <div className="card" style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)' }}>
            <Lightbulb size={36} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>No Suggestions in this Category</h3>
            <p style={{ fontSize: '0.88rem', margin: 0 }}>Be the first to submit a suggestion for {activeCategory}.</p>
          </div>
        )}
      </div>

      <CreateItemModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        defaultTab="suggestion"
      />
    </div>
  );
};
