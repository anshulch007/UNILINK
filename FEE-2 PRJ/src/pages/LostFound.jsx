import React, { useState } from 'react';
import {
  SearchCheck,
  Plus,
  Search
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { LostFoundCard } from '../components/cards/LostFoundCard';
import { CreateItemModal } from '../components/modals/CreateItemModal';

export const LostFound = () => {
  const { lostFound } = useData();
  const [filterType, setFilterType] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const filteredItems = lostFound.filter(item => {
    const matchesType = filterType === 'All' || item.type === filterType;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const openCount = lostFound.filter(i => i.status === 'Open').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="page-header">
        <div className="page-header-row">
          <div className="page-header-title">
            <div className="page-header-icon" style={{ background: 'var(--accent-amber-light)', color: 'var(--accent-amber)' }}>
              <SearchCheck size={20} />
            </div>
            <div>
              <h1>Campus Lost & Found Directory</h1>
              <p className="page-header-desc">
                Report lost items, browse discovered student possessions, and verify recovery with posters.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              <strong>{openCount}</strong> active listings
            </span>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setIsReportModalOpen(true)}
            >
              <Plus size={15} />
              <span>Report Item</span>
            </button>
          </div>
        </div>

        <div style={{ position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', top: '11px', left: '12px', color: 'var(--text-subtle)' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '36px' }}
            placeholder="Search listings by item name, department, classroom, or hall (e.g. Earbuds, Calculator, Library)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="filter-bar">
        {['All', 'Lost', 'Found'].map(type => (
          <button
            key={type}
            type="button"
            className={`filter-chip ${filterType === type ? 'active' : ''}`}
            onClick={() => setFilterType(type)}
          >
            {type === 'All' ? 'All Listings' : type === 'Lost' ? 'Lost Items' : 'Found Items'}
          </button>
        ))}
      </div>

      {filteredItems.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
          <SearchCheck size={32} style={{ margin: '0 auto 12px auto', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
            No Lost & Found listings match your filter
          </h3>
          <p style={{ fontSize: '0.84rem', marginBottom: '14px' }}>
            Try clearing your search query or switching between Lost and Found listings.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setFilterType('All');
              setSearchQuery('');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid-2">
          {filteredItems.map(item => (
            <LostFoundCard key={item.id} item={item} />
          ))}
        </div>
      )}

      <CreateItemModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        defaultTab="lostfound"
      />
    </div>
  );
};
