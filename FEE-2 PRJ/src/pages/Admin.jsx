import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  AlertTriangle,
  FileText,
  Trash2,
  CheckCircle,
  Search,
  RefreshCw,
  Lock,
  Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

export const Admin = () => {
  const { currentUser, allUsers } = useAuth();
  const {
    posts,
    lostFound,
    notices,
    auditLogs,
    updateUserRole,
    dismissReport,
    removeReportedContent
  } = useData();
  const isAdmin = currentUser?.role === 'admin';

  const [activeTab, setActiveTab] = useState('users');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const users = allUsers || [];
  const reportedPosts = posts.filter(p => p.reported);
  const reportedLF = lostFound.filter(item => item.reported);
  const stats = {
    usersCount: users.length,
    hostellersCount: users.filter(u => (u.studentType || u.student_type) === 'Hosteller').length,
    postsCount: posts.length,
    noticesCount: notices.length,
    reportedCount: reportedPosts.length + reportedLF.length
  };

  const handleRefreshView = () => {
    setErrorMsg('');
    setStatusMsg('Dashboard metrics updated from active frontend session state.');
    setTimeout(() => setStatusMsg(''), 3000);
  };

  if (!isAdmin) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '48px 24px', maxWidth: '560px', margin: '40px auto' }}>
        <div
          style={{
            width: '54px',
            height: '54px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--danger-light)',
            color: 'var(--danger)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px auto'
          }}
        >
          <Lock size={24} />
        </div>
        <h1 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-main)' }}>
          Administrator Access Required
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', lineHeight: '1.5', marginBottom: '20px' }}>
          The Administration & Moderation Console is restricted to authorized university administrators (Dean / Admin). Your current role is <strong style={{ textTransform: 'capitalize' }}>{currentUser?.role || 'student'}</strong>.
        </p>
        <Link to="/" className="btn btn-primary btn-sm">
          Return to Campus Feed
        </Link>
      </div>
    );
  }

  const handleRoleChange = async (userId, newRole, hostelBlock) => {
    try {
      await updateUserRole(userId, newRole, hostelBlock);
      setStatusMsg(`User role updated to ${newRole} for the current session.`);
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update user role');
    }
  };

  const handleDismissReport = async (type, id) => {
    await dismissReport(type, id);
    setStatusMsg('Report dismissed.');
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const handleRemoveContent = async (type, id) => {
    if (!window.confirm('Are you sure you want to remove this content for guidelines violation?')) return;
    await removeReportedContent(type, id);
    setStatusMsg('Content removed from session feed and logged.');
    setTimeout(() => setStatusMsg(''), 4000);
  };

  const filteredUsers = users.filter(u => {
    const roll = u.rollNumber || u.roll_number || '';
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    const matchesSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          roll.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRole && matchesSearch;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="page-header">
        <div className="page-header-row">
          <div className="page-header-title">
            <div className="page-header-icon" style={{ background: 'var(--danger-light)', color: 'var(--danger)' }}>
              <ShieldCheck size={22} />
            </div>
            <div>
              <h1>Administration & Moderation Console</h1>
              <p className="page-header-desc">
                Authorized tools for account roles, content moderation, circular broadcasts, and system audit trail.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleRefreshView}
          >
            <RefreshCw size={13} />
            <span>Refresh State</span>
          </button>
        </div>

        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px', marginTop: '6px', paddingTop: '14px', borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ background: 'var(--bg-surface-subtle)', padding: '10px', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary-accent)' }}>{stats.usersCount}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Total Accounts</div>
            </div>
            <div style={{ background: 'var(--bg-surface-subtle)', padding: '10px', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>{stats.hostellersCount}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Hostellers</div>
            </div>
            <div style={{ background: 'var(--bg-surface-subtle)', padding: '10px', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-amber)' }}>{stats.postsCount}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Campus Posts</div>
            </div>
            <div style={{ background: 'var(--bg-surface-subtle)', padding: '10px', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--success)' }}>{stats.noticesCount}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Hostel Notices</div>
            </div>
            <div style={{ background: 'var(--bg-surface-subtle)', padding: '10px', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: stats.reportedCount > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>
                {stats.reportedCount}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Reported Items</div>
            </div>
          </div>
        )}
      </div>

      {errorMsg && (
        <div style={{ background: 'var(--danger-light)', color: 'var(--danger)', border: '1px solid var(--danger-border)', padding: '8px 14px', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', fontWeight: 600 }}>
          <AlertTriangle size={15} />
          <span>{errorMsg}</span>
        </div>
      )}

      {statusMsg && (
        <div style={{ background: 'var(--success-light)', color: 'var(--success)', border: '1px solid var(--success-border)', padding: '8px 14px', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', fontWeight: 600 }}>
          <CheckCircle size={15} />
          <span>{statusMsg}</span>
        </div>
      )}

      <div className="filter-bar">
        <button
          type="button"
          className={`filter-chip ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          User Accounts & Roles ({users.length})
        </button>

        <button
          type="button"
          className={`filter-chip ${activeTab === 'moderation' ? 'active' : ''}`}
          onClick={() => setActiveTab('moderation')}
        >
          Reported Content ({reportedPosts.length + reportedLF.length})
        </button>

        <button
          type="button"
          className={`filter-chip ${activeTab === 'logs' ? 'active' : ''}`}
          onClick={() => setActiveTab('logs')}
        >
          Action Audit Trail ({auditLogs.length})
        </button>
      </div>

      {activeTab === 'users' && (
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ position: 'relative', width: '300px', maxWidth: '100%' }}>
              <Search size={14} style={{ position: 'absolute', top: '10px', left: '10px', color: 'var(--text-subtle)' }} />
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: '32px' }}
                placeholder="Filter by name, email, or roll number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '6px' }}>
              {['All', 'student', 'warden', 'admin'].map(r => (
                <button
                  key={r}
                  type="button"
                  className={`btn ${roleFilter === r ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                  onClick={() => setRoleFilter(r)}
                  style={{ textTransform: 'capitalize' }}
                >
                  {r === 'All' ? 'All Roles' : r}
                </button>
              ))}
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)', textAlign: 'left', color: 'var(--text-subtle)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <th style={{ padding: '8px 10px' }}>User Details</th>
                  <th style={{ padding: '8px 10px' }}>Residence</th>
                  <th style={{ padding: '8px 10px' }}>Role</th>
                  <th style={{ padding: '8px 10px' }}>Set Role</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(u => {
                  const studentType = u.studentType || u.student_type;
                  const hostelBlock = u.hostelBlock || u.hostel_block;
                  const roomNumber = u.roomNumber || u.room_number;
                  const rollNumber = u.rollNumber || u.roll_number;

                  return (
                    <tr key={u.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '10px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                          {u.name} {u.displayName && u.displayName !== u.name ? `(${u.displayName})` : ''}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{u.email}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-subtle)' }}>{rollNumber || 'Staff'} • {u.branch || 'Campus'}</div>
                      </td>
                      <td style={{ padding: '10px' }}>
                        <span
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            padding: '2px 7px',
                            borderRadius: 'var(--radius-xs)',
                            background: studentType === 'Hosteller' ? 'var(--primary-accent-subtle)' : 'var(--bg-surface-subtle)',
                            color: studentType === 'Hosteller' ? 'var(--primary-accent)' : 'var(--text-muted)',
                            border: '1px solid var(--border-subtle)'
                          }}
                        >
                          {studentType || 'Staff'}
                        </span>
                        {hostelBlock && (
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                            {hostelBlock}{roomNumber ? ` (Rm ${roomNumber})` : ''}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '10px' }}>
                        <span
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            padding: '2px 7px',
                            borderRadius: 'var(--radius-xs)',
                            background:
                              u.role === 'admin'
                                ? 'var(--danger-light)'
                                : u.role === 'warden'
                                  ? 'var(--warning-light)'
                                  : 'var(--bg-surface-subtle)',
                            color:
                              u.role === 'admin'
                                ? 'var(--danger)'
                                : u.role === 'warden'
                                  ? 'var(--warning)'
                                  : 'var(--text-main)',
                            border: '1px solid var(--border-subtle)',
                            textTransform: 'uppercase'
                          }}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td style={{ padding: '10px' }}>
                        <select
                          className="form-select"
                          style={{ width: '120px', padding: '4px 6px', fontSize: '0.78rem' }}
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value, hostelBlock || 'Hostel Block B')}
                        >
                          <option value="student">Student</option>
                          <option value="warden">Warden</option>
                          <option value="admin">Administrator</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'moderation' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {reportedPosts.length === 0 && reportedLF.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              <ShieldCheck size={36} style={{ margin: '0 auto 10px auto', color: 'var(--success)' }} />
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
                Queue Clear: No Reported Items
              </h3>
              <p style={{ fontSize: '0.82rem' }}>
                All campus posts, student listings, and discussions currently adhere to campus standards.
              </p>
            </div>
          ) : (
            <>
              {reportedPosts.length > 0 && (
                <div className="card" style={{ padding: '16px' }}>
                  <h3 style={{ fontSize: '0.94rem', fontWeight: 700, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--danger)' }}>
                    <AlertTriangle size={16} /> Reported Campus Posts ({reportedPosts.length})
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {reportedPosts.map(p => (
                      <div key={p.id} style={{ background: 'var(--bg-surface-subtle)', padding: '12px', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-subtle)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                          <div>
                            <strong>{p.authorName || p.author_name}</strong>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginLeft: '6px' }}>{p.category}</span>
                          </div>
                          <span style={{ fontSize: '0.68rem', color: 'var(--danger)', fontWeight: 600, background: 'var(--danger-light)', padding: '1px 6px', borderRadius: 'var(--radius-xs)' }}>
                            Flagged: {p.reportReason || p.report_reason || 'Inappropriate'}
                          </span>
                        </div>
                        <p style={{ fontSize: '0.84rem', color: 'var(--text-main)', marginBottom: '10px' }}>{p.content}</p>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleDismissReport('post', p.id)}
                          >
                            <Check size={13} />
                            <span>Dismiss</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleRemoveContent('post', p.id)}
                          >
                            <Trash2 size={13} />
                            <span>Remove Content</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {reportedLF.length > 0 && (
                <div className="card" style={{ padding: '16px' }}>
                  <h3 style={{ fontSize: '0.94rem', fontWeight: 700, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--warning)' }}>
                    <AlertTriangle size={16} /> Reported Lost & Found Listings ({reportedLF.length})
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {reportedLF.map(item => (
                      <div key={item.id} style={{ background: 'var(--bg-surface-subtle)', padding: '12px', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-subtle)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                          <div>
                            <strong>{item.title}</strong>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginLeft: '6px' }}>{item.category} • Location: {item.location}</span>
                          </div>
                          <span style={{ fontSize: '0.68rem', color: 'var(--warning)', fontWeight: 600, background: 'var(--warning-light)', padding: '1px 6px', borderRadius: 'var(--radius-xs)' }}>
                            Reported Listing
                          </span>
                        </div>
                        <p style={{ fontSize: '0.84rem', color: 'var(--text-main)', marginBottom: '10px' }}>{item.description}</p>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleDismissReport('lost_found', item.id)}
                          >
                            <Check size={13} />
                            <span>Dismiss</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleRemoveContent('lost_found', item.id)}
                          >
                            <Trash2 size={13} />
                            <span>Delete Listing</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="card" style={{ padding: '16px' }}>
          <h3 style={{ fontSize: '0.94rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText size={16} style={{ color: 'var(--primary-accent)' }} /> Administrative Action Audit Logs
          </h3>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)', textAlign: 'left', color: 'var(--text-subtle)', fontSize: '0.7rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '6px 8px' }}>Timestamp</th>
                  <th style={{ padding: '6px 8px' }}>Action</th>
                  <th style={{ padding: '6px 8px' }}>Administrator</th>
                  <th style={{ padding: '6px 8px' }}>Target</th>
                  <th style={{ padding: '6px 8px' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map(log => (
                  <tr key={log.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '8px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td style={{ padding: '8px' }}>
                      <span style={{ fontWeight: 600, color: 'var(--primary-accent)', background: 'var(--primary-accent-subtle)', padding: '2px 6px', borderRadius: 'var(--radius-xs)', fontSize: '0.7rem' }}>
                        {log.action}
                      </span>
                    </td>
                    <td style={{ padding: '8px', fontWeight: 600 }}>{log.performedBy || log.performed_by}</td>
                    <td style={{ padding: '8px', color: 'var(--text-muted)' }}>{log.targetType || log.target_type} ({log.targetId || log.target_id})</td>
                    <td style={{ padding: '8px', color: 'var(--text-main)', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
