import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Briefcase, Users, MessageSquare, CheckCircle, Clock, Send, AlertTriangle, Phone, Mail, User } from 'lucide-react';

export default function LawyerDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('cases'); // 'cases' | 'clients'
  const [stats, setStats] = useState(null);
  const [cases, setCases] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCase, setSelectedCase] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replyError, setReplyError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const currentUserId = user?._id || user?.id;

  const getAdvisingLawyerIds = (caseItem) => {
    const ids = new Set();
    (caseItem?.responses || []).forEach((r) => {
      if (r.author_role === 'lawyer' && r.author_id) {
        ids.add(String(r.author_id));
      }
    });
    return ids;
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, casesRes, clientsRes] = await Promise.all([
        apiFetch('/lawyer/stats'),
        apiFetch('/lawyer/cases'),
        apiFetch('/lawyer/clients')
      ]);

      if (statsRes.data?.success) setStats(statsRes.data.stats);
      if (casesRes.data?.success) setCases(casesRes.data.cases || []);
      if (clientsRes.data?.success) setClients(clientsRes.data.clients || []);
    } catch (err) {
      console.error('Failed to load lawyer portal data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (caseId, newStatus) => {
    setActionLoading(true);
    try {
      const res = await apiFetch(`/lawyer/cases/${caseId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });
      if (res.data?.success) {
        setCases(prev => prev.map(c => c._id === caseId ? { ...c, status: newStatus } : c));
        if (selectedCase?._id === caseId) {
          setSelectedCase(prev => ({ ...prev, status: newStatus }));
        }
        setReplyError('');
      } else {
        setReplyError(res.data?.message || 'Failed to update status.');
      }
    } catch (err) {
      setReplyError('Failed to update status.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSendResponse = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedCase) return;

    setActionLoading(true);
    setReplyError('');
    try {
      const res = await apiFetch(`/lawyer/cases/${selectedCase._id}/respond`, {
        method: 'POST',
        body: JSON.stringify({ message: replyText.trim() })
      });

      if (res.data?.success) {
        const updatedCase = res.data.case || res.data.query;
        setReplyText('');
        if (updatedCase) {
          setSelectedCase(updatedCase);
          setCases(prev => prev.map(c => (c._id === updatedCase._id ? updatedCase : c)));
        }
      } else {
        setReplyError(res.data?.message || 'Could not post response.');
      }
    } catch (err) {
      setReplyError('Failed to post response.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectCase = async (caseId) => {
    if (!window.confirm('Return this case to the unassigned pool?')) return;
    setActionLoading(true);
    try {
      const res = await apiFetch(`/lawyer/cases/${caseId}/reject`, {
        method: 'PUT'
      });
      if (res.data?.success) {
        setCases(prev => prev.filter(c => c._id !== caseId));
        setSelectedCase(null);
        setReplyError('');
      } else {
        setReplyError(res.data?.message || 'Failed to reject case.');
      }
    } catch (err) {
      setReplyError('Failed to reject case.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div style={{ padding: '50px 24px', minHeight: '85vh', background: 'var(--cream)' }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', color: 'var(--navy)' }}>
            Lawyer Consultation Desk
          </h1>
          <p style={{ color: 'var(--text-light)', fontSize: '14px' }}>
            Advocate <strong>{user?.name}</strong> • Bar Council: {user?.barCouncilId || 'Verified'} • {user?.specialization || 'Advocate'}
          </p>
        </div>

        {/* Stats Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '16px',
          marginBottom: '32px'
        }}>
          <div className="card">
            <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--navy)' }}>{stats?.totalCases || 0}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>Total Caseload</div>
          </div>
          <div className="card">
            <div style={{ fontSize: '26px', fontWeight: 700, color: '#b45309' }}>{stats?.pending || 0}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>Pending Review</div>
          </div>
          <div className="card">
            <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--info)' }}>{stats?.inProgress || 0}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>In Progress</div>
          </div>
          <div className="card">
            <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--success)' }}>{stats?.resolved || 0}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>Resolved</div>
          </div>
          <div className="card">
            <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--navy)' }}>{stats?.totalClients || 0}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>Unique Clients</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
          <button
            onClick={() => setActiveTab('cases')}
            className={`btn ${activeTab === 'cases' ? 'btn-navy' : 'btn-outline'}`}
          >
            <Briefcase size={16} /> Citizen Inquiries ({cases.length})
          </button>
          <button
            onClick={() => setActiveTab('clients')}
            className={`btn ${activeTab === 'clients' ? 'btn-navy' : 'btn-outline'}`}
          >
            <Users size={16} /> Advised Clients ({clients.length})
          </button>
        </div>

        {/* Tab 1: Cases */}
        {activeTab === 'cases' && (
          <div style={{ display: 'grid', gridTemplateColumns: selectedCase ? '1fr 1.2fr' : '1fr', gap: '24px' }}>
            <div className="card">
              <h3 style={{ fontSize: '17px', color: 'var(--navy)', marginBottom: '16px' }}>All Citizen Queries</h3>
              {loading ? (
                <p style={{ color: 'var(--text-light)', fontSize: '13px' }}>Loading cases...</p>
              ) : cases.length === 0 ? (
                <p style={{ color: 'var(--text-light)', fontSize: '13px' }}>No citizen queries have been submitted yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {cases.map((c) => {
                    const advisorCount = getAdvisingLawyerIds(c).size;
                    return (
                      <div
                        key={c._id}
                        onClick={() => { setSelectedCase(c); setReplyError(''); }}
                        style={{
                          padding: '14px',
                          border: '1px solid var(--border-light)',
                          borderRadius: 'var(--radius-sm)',
                          cursor: 'pointer',
                          background: selectedCase?._id === c._id ? 'var(--cream2)' : '#fff',
                          transition: 'background 0.2s'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px', gap: '8px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--gold)' }}>{c.query_id}</span>
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                            <span
                              className={`badge ${advisorCount >= 2 ? 'badge-medium' : 'badge-low'}`}
                              style={{ fontSize: '10px' }}
                            >
                              Advisors: {advisorCount}/2
                            </span>
                            <span className={`badge badge-${c.status}`}>{c.status}</span>
                          </div>
                        </div>
                        <h4 style={{ fontSize: '14px', color: 'var(--navy)', marginBottom: '4px' }}>
                          {c.title || c.user_input?.slice(0, 60)}
                        </h4>
                        <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>
                          Client: <strong>{c.user_id?.name || 'Anonymous'}</strong> • Category: {c.detected_category}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Selected Case Workspace */}
            {selectedCase && (
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--gold)' }}>{selectedCase.query_id}</span>
                    <h2 style={{ fontSize: '20px', color: 'var(--navy)' }}>{selectedCase.title}</h2>
                  </div>
                  <button onClick={() => setSelectedCase(null)} className="btn btn-outline" style={{ padding: '4px 10px', fontSize: '12px' }}>
                    Close
                  </button>
                </div>

                {/* Client info */}
                <div style={{
                  background: 'var(--cream)',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  marginBottom: '16px',
                  fontSize: '13px',
                  display: 'flex',
                  gap: '20px',
                  flexWrap: 'wrap'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <User size={14} color="var(--navy)" />
                    <strong>{selectedCase.user_id?.name || 'Anonymous Client'}</strong>
                  </div>
                  {selectedCase.user_id?.email && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Mail size={14} color="var(--navy)" />
                      <span>{selectedCase.user_id.email}</span>
                    </div>
                  )}
                  {selectedCase.user_id?.phone && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Phone size={14} color="var(--navy)" />
                      <span>{selectedCase.user_id.phone}</span>
                    </div>
                  )}
                </div>

                {/* Status & Actions Bar */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '16px',
                  paddingBottom: '14px',
                  borderBottom: '1px solid var(--border-light)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600 }}>Update Status:</span>
                    <select
                      value={selectedCase.status}
                      disabled={actionLoading}
                      onChange={(e) => handleUpdateStatus(selectedCase._id, e.target.value)}
                      style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--border-light)', fontSize: '12px' }}
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>

                  {(selectedCase.lawyer_id?._id === currentUserId || selectedCase.lawyer_id === currentUserId) && (
                    <button
                      onClick={() => handleRejectCase(selectedCase._id)}
                      disabled={actionLoading}
                      className="btn btn-outline"
                      style={{ color: 'var(--danger)', borderColor: 'rgba(239,68,68,0.3)', padding: '6px 12px', fontSize: '12px' }}
                    >
                      Decline Case
                    </button>
                  )}
                </div>

                {/* Case description */}
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-light)', display: 'block', marginBottom: '4px' }}>
                    Client's Statement:
                  </label>
                  <p style={{ fontSize: '13px', lineHeight: 1.6, background: '#f8fafc', padding: '12px', borderRadius: '6px' }}>
                    {selectedCase.user_input}
                  </p>
                </div>

                {/* Response Thread */}
                <div style={{ marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <h4 style={{ fontSize: '14px', color: 'var(--navy)', margin: 0 }}>
                      Advocate Advice &amp; Responses ({selectedCase.responses?.length || 0})
                    </h4>
                    <span style={{ fontSize: '12px', color: 'var(--text-light)', fontWeight: 600 }}>
                      Advisors: {getAdvisingLawyerIds(selectedCase).size}/2 Lawyers
                    </span>
                  </div>

                  {(!selectedCase.responses || selectedCase.responses.length === 0) ? (
                    <p style={{ fontSize: '12.5px', color: 'var(--text-light)', fontStyle: 'italic' }}>
                      No lawyer comments yet. Be one of up to 2 advocates to guide this citizen.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
                      {selectedCase.responses.map((r, idx) => {
                        const isSelf = r.author_id && currentUserId && String(r.author_id) === String(currentUserId);
                        return (
                          <div key={idx} style={{
                            padding: '10px 12px',
                            background: r.author_role === 'lawyer' ? 'rgba(201,153,42,0.06)' : 'var(--cream)',
                            borderLeft: r.author_role === 'lawyer' ? '3px solid var(--gold)' : '3px solid var(--navy)',
                            borderRadius: '4px',
                            fontSize: '12px'
                          }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, marginBottom: '2px' }}>
                              <span>
                                {r.author_name} ({r.author_role.toUpperCase()})
                                {isSelf && <span style={{ color: 'var(--gold)', marginLeft: '6px' }}>• You</span>}
                              </span>
                              <span style={{ color: 'var(--text-light)' }}>{new Date(r.createdAt).toLocaleDateString()}</span>
                            </div>
                            <p style={{ whiteSpace: 'pre-wrap' }}>{r.message}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Reply Form or Max 2 Lawyers Notice */}
                {(() => {
                  const advisorIds = getAdvisingLawyerIds(selectedCase);
                  const limitReached = advisorIds.size >= 2 && (!currentUserId || !advisorIds.has(String(currentUserId)));

                  if (limitReached) {
                    return (
                      <div style={{
                        padding: '12px 14px',
                        background: 'var(--warning-light)',
                        border: '1px solid rgba(245, 158, 11, 0.35)',
                        borderRadius: '8px',
                        fontSize: '13px',
                        color: '#92400e',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}>
                        <AlertTriangle size={16} />
                        <span>Maximum limit reached: 2 lawyers have already provided guidance on this case.</span>
                      </div>
                    );
                  }

                  return (
                    <form onSubmit={handleSendResponse}>
                      <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
                        Add Legal Advice / Next Steps:
                      </label>
                      {replyError && (
                        <div style={{
                          padding: '8px 12px',
                          background: 'var(--danger-light)',
                          color: 'var(--danger)',
                          borderRadius: '6px',
                          fontSize: '12px',
                          marginBottom: '8px'
                        }}>
                          {replyError}
                        </div>
                      )}
                      <textarea
                        rows={3}
                        value={replyText}
                        onChange={(e) => { setReplyText(e.target.value); setReplyError(''); }}
                        placeholder="Provide actionable guidance or request needed documents..."
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '6px',
                          border: '1px solid var(--border-light)',
                          fontSize: '13px',
                          fontFamily: 'inherit',
                          outline: 'none',
                          marginBottom: '10px'
                        }}
                      />
                      <button
                        type="submit"
                        disabled={actionLoading || !replyText.trim()}
                        className="btn btn-primary"
                        style={{ padding: '8px 18px', fontSize: '13px' }}
                      >
                        <Send size={14} /> Send Legal Response
                      </button>
                    </form>
                  );
                })()}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Client Directory */}
        {activeTab === 'clients' && (
          <div className="card">
            <h3 style={{ fontSize: '18px', color: 'var(--navy)', marginBottom: '16px' }}>Your Client Roster</h3>
            {clients.length === 0 ? (
              <p style={{ color: 'var(--text-light)', fontSize: '13px' }}>No active clients yet.</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                {clients.map((item, idx) => (
                  <div key={idx} style={{
                    padding: '16px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-light)',
                    background: '#fff'
                  }}>
                    <div style={{ fontWeight: 600, fontSize: '15px', color: 'var(--navy)' }}>{item.user?.name || 'Anonymous'}</div>
                    <div style={{ fontSize: '13px', color: 'var(--text-light)', margin: '4px 0 10px' }}>{item.user?.email}</div>

                    <div style={{ display: 'flex', gap: '10px', fontSize: '12px' }}>
                      <span className="badge badge-low">Total Cases: {item.totalCases}</span>
                      {item.openCases > 0 && <span className="badge badge-medium">Open: {item.openCases}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
