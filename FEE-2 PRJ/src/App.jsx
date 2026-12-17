import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';

import { Layout } from './components/layout/Layout';

import { Home } from './pages/Home';
import { Communities } from './pages/Communities';
import { Groups } from './pages/Groups';
import { Events } from './pages/Events';
import { EventDetail } from './pages/EventDetail';
import { Announcements } from './pages/Announcements';
import { LostFound } from './pages/LostFound';
import { Polls } from './pages/Polls';
import { Suggestions } from './pages/Suggestions';
import { Travel } from './pages/Travel';
import { QuickHelp } from './pages/QuickHelp';
import { Saved } from './pages/Saved';
import { Profile } from './pages/Profile';
import { Admin } from './pages/Admin';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { NotFound } from './pages/NotFound';

import { HostelHome } from './hostel/HostelHome';
import { HostelNotices } from './hostel/HostelNotices';
import { Mess } from './hostel/Mess';
import { Medical } from './hostel/Medical';
import { HostelGroups } from './hostel/HostelGroups';

function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function RedirectIfAuthed({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/" replace /> : children;
}

function RequireHostelAccess({ children }) {
  const { currentUser, isHosteller } = useAuth();
  const isStaff = currentUser?.role === 'warden' || currentUser?.role === 'admin';
  return isHosteller || isStaff ? children : <HostelHome />;
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<RedirectIfAuthed><Login /></RedirectIfAuthed>} />
              <Route path="/register" element={<RedirectIfAuthed><Register /></RedirectIfAuthed>} />

              <Route path="/" element={<RequireAuth><Layout /></RequireAuth>}>
                <Route index element={<Home />} />
                <Route path="communities" element={<Communities />} />
                <Route path="groups" element={<Groups />} />
                <Route path="events" element={<Events />} />
                <Route path="events/:id" element={<EventDetail />} />
                <Route path="announcements" element={<Announcements />} />
                <Route path="lost-found" element={<LostFound />} />
                <Route path="polls" element={<Polls />} />
                <Route path="suggestions" element={<Suggestions />} />
                <Route path="travel" element={<Travel />} />
                <Route path="quick-help" element={<QuickHelp />} />
                <Route path="saved" element={<Saved />} />
                <Route path="profile" element={<Profile />} />
                <Route path="admin" element={<Admin />} />

                <Route path="hostel" element={<HostelHome />} />
                <Route path="hostel/notices" element={<RequireHostelAccess><HostelNotices /></RequireHostelAccess>} />
                <Route path="hostel/mess" element={<RequireHostelAccess><Mess /></RequireHostelAccess>} />
                <Route path="hostel/medical" element={<RequireHostelAccess><Medical /></RequireHostelAccess>} />
                <Route path="hostel/groups" element={<RequireHostelAccess><HostelGroups /></RequireHostelAccess>} />

                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
