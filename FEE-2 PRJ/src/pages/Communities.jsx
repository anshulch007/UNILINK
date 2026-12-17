import React, { useState } from 'react';
import {
  Compass,
  Search,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { CommunityCard } from '../components/cards/CommunityCard';

export const Communities = () => {
  const { currentUser } = useAuth();
  const { communities } = useData();

  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['All', 'Technical', 'Cultural', 'Creative', 'Literary', 'Sports'];

  const filteredCommunities = communities.filter(c => {
    const matchesCategory = activeCategory === 'All' || c.category?.toLowerCase() === activeCategory.toLowerCase();
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.tags?.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const joinedCount = currentUser?.joinedCommunities?.length || 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="page-header">
        <div className="page-header-row">
          <div className="page-header-title">
            <div className="page-header-icon">
              <Compass size={20} />
            </div>
            <div>
              <h1>Clubs & Campus Communities</h1>
              <p className="page-header-desc">
                Official student-led societies, technical research groups, hackathon circles, and cultural clubs.
              </p>
            </div>
          </div>

          <div
            style={{
              background: 'var(--bg-surface-subtle)',
              border: '1px solid var(--border-subtle)',
              padding: '6px 14px',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <CheckCircle2 size={16} style={{ color: 'var(--success)' }} />
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-subtle)', textTransform: 'uppercase', fontWeight: 600 }}>Your Memberships</div>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-main)' }}>
                {joinedCount} of {communities.length} Clubs
              </div>
            </div>
          </div>
        </div>

        <div style={{ position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', top: '11px', left: '12px', color: 'var(--text-subtle)' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '36px' }}
            placeholder="Search communities by name, topic, or technology (e.g. Robotics, AI, Literature)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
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
            {cat === 'All' ? 'All Societies' : cat}
          </button>
        ))}
      </div>

      {filteredCommunities.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
          <Compass size={32} style={{ margin: '0 auto 12px auto', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
            No matching clubs or communities
          </h3>
          <p style={{ fontSize: '0.84rem', marginBottom: '14px' }}>
            Try adjusting your search keywords or switching the category filter.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setActiveCategory('All');
              setSearchQuery('');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid-2">
          {filteredCommunities.map(community => (
            <CommunityCard key={community.id} community={community} />
          ))}
        </div>
      )}
    </div>
  );
};
