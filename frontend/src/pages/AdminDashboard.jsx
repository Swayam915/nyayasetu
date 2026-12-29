import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Users, FileText, Shield, UserCheck, Trash2, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'queries'
  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [queriesList, setQueriesList] = useState([]);
  const [lawyersList, setLawyersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    loadAllAdminData();
  }, [roleFilter]);

  const loadAllAdminData = async () => {
    setLoading(true);
    try {
      const userParams = new URLSearchParams();
      if (roleFilter) userParams.append('role', roleFilter);

      const [statsRes, usersRes, queriesRes, lawyersRes] = await Promise.all([
        apiFetch('/admin/stats'),
        apiFetch(`/admin/users?${userParams.toString()}`),
        apiFetch('/admin/queries'),
        apiFetch('/lawyers')
      ]);

      if (statsRes.data?.success) setStats(statsRes.data.stats);
      if (usersRes.data?.success) setUsersList(usersRes.data.users || []);
      if (queriesRes.data?.success) setQueriesList(queriesRes.data.queries || []);
      if (lawyersRes.data?.success) setLawyersList(lawyersRes.data.lawyers || []);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    setActionLoading(true);
    try {
      const res = await apiFetch(`/admin/users/${userId}/role`, {
        method: 'PUT',
        body: JSON.stringify({ role: newRole })
      });
      if (res.data?.success) {
        setUsersList(prev => prev.map(u => u._id === userId ? { ...u, role: newRole } : u));
        setActionError('');
      } else {
        setActionError(res.data?.message || 'Failed to update role.');
      }
    } catch (err) {
      setActionError('Error updating role.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusToggle = async (userId, currentStatus) => {
    setActionLoading(true);
    try {
      const res = await apiFetch(`/admin/users/${userId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: !currentStatus })
      });
      if (res.data?.success) {
        setUsersList(prev => prev.map(u => u._id === userId ? { ...u, isActive: !currentStatus } : u));
        setActionError('');
      } else {
        setActionError(res.data?.message || 'Failed to update status.');
      }
    } catch (err) {
      setActionError('Error updating user status.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete user "${userName}"?`)) return;
    setActionLoading(true);
    try {
      const res = await apiFetch(`/admin/users/${userId}`, { method: 'DELETE' });
      if (res.data?.success) {
        setUsersList(prev => prev.filter(u => u._id !== userId));
        setActionError('');
      } else {
        setActionError(res.data?.message || 'Failed to delete user.');
      }
    } catch (err) {
      setActionError('Error deleting user.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssignLawyer = async (queryId, lawyerId) => {
    setActionLoading(true);
    try {
      const res = await apiFetch(`/admin/queries/${queryId}/assign`, {
        method: 'PUT',
        body: JSON.stringify({ lawyer_id: lawyerId || null })
      });
      if (res.data?.success) {
        setQueriesList(prev => prev.map(q => q._id === queryId ? res.data.query : q));
        setActionError('');
      } else {
        setActionError(res.data?.message || 'Failed to assign lawyer.');
      }
    } catch (err) {
      setActionError('Error assigning lawyer.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div style={{ padding: '50px 24px', minHeight: '85vh', background: 'var(--cream)' }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', color: 'var(--navy)' }}>Administrator Console</h1>
          <p style={{ color: 'var(--text-light)', fontSize: '14px' }}>
            System overview, role assignments, advocate matching, and account management.
          </p>
        </div>

        {/* Platform Telemetry Row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '32px'
        }}>
          <div className="card">
            <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--navy)' }}>
              {stats?.users?.total || 0}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '4px' }}>
              Citizens ({stats?.users?.users || 0}) • Lawyers ({stats?.users?.lawyers || 0}) • Admins ({stats?.users?.admins || 0})
            </div>
          </div>

          <div className="card">
            <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--navy)' }}>
              {stats?.queries?.total || 0}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '4px' }}>
              Total Case Inquiries
            </div>
          </div>

          <div className="card">
            <div style={{ fontSize: '26px', fontWeight: 700, color: '#b45309' }}>
              {stats?.queries?.pending || 0}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '4px' }}>
              Pending Inquiries
            </div>
          </div>

          <div className="card">
            <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--success)' }}>
              {stats?.queries?.resolved || 0}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '4px' }}>
              Resolved Cases
            </div>
          </div>
        </div>

        {/* Tab switcher */}
        {actionError && (
          <div style={{
            padding: '10px 14px',
            background: 'var(--danger-light)',
            color: 'var(--danger)',
            borderRadius: 'var(--radius-sm)',
            fontSize: '13px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <AlertTriangle size={16} />
            <span>{actionError}</span>
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
          <button
            onClick={() => setActiveTab('users')}
            className={`btn ${activeTab === 'users' ? 'btn-navy' : 'btn-outline'}`}
          >
            <Users size={16} /> User Accounts ({usersList.length})
          </button>
          <button
            onClick={() => setActiveTab('queries')}
            className={`btn ${activeTab === 'queries' ? 'btn-navy' : 'btn-outline'}`}
          >
            <FileText size={16} /> Case Dispatcher ({queriesList.length})
          </button>
        </div>

        {/* Section 1: Users Table */}
        {activeTab === 'users' && (
          <div className="card" style={{ overflowX: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', gap: '16px', flexWrap: 'wrap' }}>
              <h3 style={{ fontSize: '18px', color: 'var(--navy)' }}>User Accounts Management</h3>

              <div style={{ display: 'flex', gap: '12px' }}>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-light)', fontSize: '13px' }}
                >
                  <option value="">All Roles</option>
                  <option value="user">Citizens Only</option>
                  <option value="lawyer">Lawyers Only</option>
                  <option value="admin">Admins Only</option>
                </select>
              </div>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'var(--cream2)', borderBottom: '2px solid var(--border-light)' }}>
                  <th style={{ padding: '12px' }}>Name & Email</th>
                  <th style={{ padding: '12px' }}>Role</th>
                  <th style={{ padding: '12px' }}>Status</th>
                  <th style={{ padding: '12px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {usersList.map((u) => (
                  <tr key={u._id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '12px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--navy)' }}>{u.name}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>{u.email}</div>
                    </td>

                    <td style={{ padding: '12px' }}>
                      <select
                        value={u.role}
                        disabled={actionLoading}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid var(--border-light)', fontSize: '12px' }}
                      >
                        <option value="user">User</option>
                        <option value="lawyer">Lawyer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>

                    <td style={{ padding: '12px' }}>
                      <button
                        onClick={() => handleStatusToggle(u._id, u.isActive)}
                        className={`badge ${u.isActive ? 'badge-active' : 'badge-urgent'}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                      >
                        {u.isActive ? 'Active' : 'Deactivated'}
                      </button>
                    </td>

                    <td style={{ padding: '12px' }}>
                      <button
                        onClick={() => handleDeleteUser(u._id, u.name)}
                        className="btn btn-outline"
                        style={{ color: 'var(--danger)', padding: '4px 8px', fontSize: '12px', borderColor: 'transparent' }}
                        title="Delete user"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Section 2: Case Dispatcher Table */}
        {activeTab === 'queries' && (
          <div className="card" style={{ overflowX: 'auto' }}>
            <h3 style={{ fontSize: '18px', color: 'var(--navy)', marginBottom: '16px' }}>
              Assign Legal Cases to Registered Advocates
            </h3>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'var(--cream2)', borderBottom: '2px solid var(--border-light)' }}>
                  <th style={{ padding: '12px' }}>Query ID & Title</th>
                  <th style={{ padding: '12px' }}>Category & Urgency</th>
                  <th style={{ padding: '12px' }}>Status</th>
                  <th style={{ padding: '12px' }}>Assigned Advocate</th>
                </tr>
              </thead>
              <tbody>
                {queriesList.map((q) => (
                  <tr key={q._id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '12px', maxWidth: '300px' }}>
                      <div style={{ fontWeight: 700, color: 'var(--gold)', fontSize: '12px' }}>{q.query_id}</div>
                      <div style={{ color: 'var(--navy)', fontWeight: 500 }}>{q.title || q.user_input?.slice(0, 50)}</div>
                    </td>

                    <td style={{ padding: '12px' }}>
                      <div>{q.detected_category}</div>
                      <span className={`badge badge-${q.urgency_level || 'low'}`} style={{ marginTop: '4px' }}>
                        {q.urgency_level}
                      </span>
                    </td>

                    <td style={{ padding: '12px' }}>
                      <span className={`badge badge-${q.status}`}>
                        {q.status}
                      </span>
                    </td>

                    <td style={{ padding: '12px' }}>
                      <select
                        value={q.lawyer_id?._id || q.lawyer_id || ''}
                        disabled={actionLoading}
                        onChange={(e) => handleAssignLawyer(q._id, e.target.value)}
                        style={{ padding: '6px 10px', borderRadius: '4px', border: '1px solid var(--border-light)', fontSize: '12px' }}
                      >
                        <option value="">Unassigned</option>
                        {lawyersList.map((l) => (
                          <option key={l._id} value={l._id}>
                            {l.name} ({l.specialization || 'Advocate'})
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
