import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { RightSidebar } from './RightSidebar';
import { MobileNav } from './MobileNav';
import { SearchModal } from '../modals/SearchModal';
import { NotificationsDrawer } from '../modals/NotificationsDrawer';
import { CreatePostModal } from '../modals/CreatePostModal';

export const Layout = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);

  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  return (
    <div className="app-container">
      <Navbar
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenCreatePost={() => setIsCreatePostOpen(true)}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
      />

      <div className="main-layout">
        <Sidebar />

        <main className="main-content">
          <Outlet />
        </main>

        <RightSidebar />
      </div>

      <MobileNav onOpenCreatePost={() => setIsCreatePostOpen(true)} />

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      <NotificationsDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />

      <CreatePostModal
        isOpen={isCreatePostOpen}
        onClose={() => setIsCreatePostOpen(false)}
      />
    </div>
  );
};
