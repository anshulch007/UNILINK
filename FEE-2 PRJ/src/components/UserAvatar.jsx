import React from 'react';
import { User } from 'lucide-react';
import { getUserInitial } from '../utils/formatters';

const ICON_SIZES = {
  xs: 12,
  sm: 14,
  md: 18,
  lg: 24,
  xl: 34
};

export const UserAvatar = ({ name, size = 'md', style, className = '' }) => {
  const initial = getUserInitial(name);
  const hasInitial = Boolean(initial);

  return (
    <span
      className={`user-avatar user-avatar-${size} ${hasInitial ? '' : 'user-avatar-blank'} ${className}`.trim()}
      style={style}
      aria-label={name ? `${name} avatar` : 'User avatar'}
      role="img"
    >
      {hasInitial ? initial : <User size={ICON_SIZES[size] || 16} strokeWidth={2} />}
    </span>
  );
};
