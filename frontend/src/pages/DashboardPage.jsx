import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Clock, CheckCircle2, AlertTriangle, FileText, Plus, MessageSquare, ChevronRight, User } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCase, setSelectedCase] = useState(null);

  useEffect(() => {
    fetchQueries();
  }, []);

  const fetchQueries = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/queries');
      if (res.data?.success) {
        setQueries(res.data.queries || []);
      }
    } catch (err) {
      console.error('Failed to load queries:', err);
    } finally {
      setLoading(false);
    }
  };

  const totalCases = queries.length;
  const { pendingCases, inProgressCases, resolvedCases } = useMemo(() => {
    let pending = 0;
    let inProgress = 0;
    let resolved = 0;
    for (const q of queries) {
      if (q.status === 'pending') pending += 1;
      else if (q.status === 'in_progress') inProgress += 1;
      else if (q.status === 'resolved') resolved += 1;
    }
    return { pendingCases: pending, inProgressCases: inProgress, resolvedCases: resolved };
  }, [queries]);

  return (
    <div style={{ padding: '50px 24px', minHeight: '85vh', background: 'var(--cream)' }}>
      <div className="container">
        {/* Top Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '32px'
        }}>
          <div>
            <h1 style={{ fontSize: '32px', color: 'var(--navy)' }}>
              Welcome back, {user?.name || 'Citizen'}
            </h1>
            <p style={{ color: 'var(--text-light)', fontSize: '14px' }}>
              Track the live progress of your submitted legal queries and advocate replies.
            </p>
          </div>

          <Link to="/query" className="btn btn-primary">
            <Plus size={16} /> Submit New Query
          </Link>
        </div>

        {/* Stats Row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
          marginBottom: '36px'
        }}>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '10px',
              background: 'var(--cream2)',
              color: 'var(--navy)',
              display: 'grid',
              placeItems: 'center'
            }}>
              <FileText size={22} />
            </div>
            <div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--navy)', lineHeight: 1 }}>{totalCases}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '4px' }}>Total Inquiries</div>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '10px',
              background: '#fefce8',
              color: '#ca8a04',
              display: 'grid',
              placeItems: 'center'
            }}>
              <Clock size={22} />
            </div>
            <div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: '#ca8a04', lineHeight: 1 }}>{pendingCases}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '4px' }}>Pending Review</div>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '10px',
              background: 'var(--info-light)',
              color: 'var(--info)',
              display: 'grid',
              placeItems: 'center'
            }}>
              <AlertTriangle size={22} />
            </div>
            <div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--info)', lineHeight: 1 }}>{inProgressCases}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '4px' }}>Under Review</div>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '10px',
              background: 'var(--success-light)',
              color: 'var(--success)',
              display: 'grid',
              placeItems: 'center'
            }}>
              <CheckCircle2 size={22} />
            </div>
            <div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--success)', lineHeight: 1 }}>{resolvedCases}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '4px' }}>Resolved Cases</div>
            </div>
          </div>
        </div>

        {/* Case List Section */}
        <div className="card">
          <h2 style={{ fontSize: '18px', color: 'var(--navy)', marginBottom: '20px' }}>Your Case Records</h2>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-light)' }}>
              Loading inquiries...
            </div>
          ) : queries.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '50px 20px' }}>
              <FileText size={40} color="var(--text-light)" style={{ marginBottom: '12px' }} />
              <h3 style={{ fontSize: '18px', color: 'var(--navy)', marginBottom: '8px' }}>No Legal Cases Yet</h3>
              <p style={{ color: 'var(--text-light)', fontSize: '14px', marginBottom: '20px' }}>
                You have not submitted any queries. Get instant AI categorization and lawyer advice now.
              </p>
              <Link to="/query" className="btn btn-primary">
                Submit Your First Query
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {queries.map((q) => (
                <div
                  key={q._id}
                  onClick={() => setSelectedCase(q)}
                  style={{
                    padding: '18px',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    transition: 'border-color 0.2s, background 0.2s',
                    background: selectedCase?._id === q._id ? 'var(--cream2)' : 'transparent'
                  }}
                >
                  <div style={{ maxWidth: '75%' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--gold)' }}>
                        {q.query_id}
                      </span>
                      <span className={`badge badge-${q.urgency_level || 'low'}`}>
                        {q.urgency_level || 'low'} urgency
                      </span>
                      <span className={`badge badge-${q.status || 'pending'}`}>
                        {q.status}
                      </span>
                    </div>

                    <h4 style={{ fontSize: '16px', color: 'var(--navy)', marginBottom: '4px' }}>
                      {q.title || q.user_input?.slice(0, 70)}
                    </h4>

                    <div style={{ fontSize: '13px', color: 'var(--text-light)', display: 'flex', gap: '16px', marginTop: '6px' }}>
                      <span>Domain: <strong>{q.detected_category}</strong></span>
                      {q.lawyer_id ? (
                        <span style={{ color: 'var(--info)' }}>
                          Advocate Assigned: <strong>{q.lawyer_id.name}</strong>
                        </span>
                      ) : (
                        <span style={{ color: '#b45309' }}>Advocate: Pending Assignment</span>
                      )}
                      <span>Replies: <strong>{q.responses?.length || 0}</strong></span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--navy)' }}>
                    <span style={{ fontSize: '13px', fontWeight: 600 }}>Details</span>
                    <ChevronRight size={18} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Selected Case Modal / Details Card */}
        {selectedCase && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(10, 22, 40, 0.65)',
            display: 'grid',
            placeItems: 'center',
            zIndex: 1000,
            padding: '20px'
          }}>
            <div style={{
              background: '#fff',
              maxWidth: '650px',
              width: '100%',
              borderRadius: 'var(--radius-md)',
              padding: '28px',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--gold)' }}>{selectedCase.query_id}</span>
                  <h3 style={{ fontSize: '20px', color: 'var(--navy)', marginTop: '2px' }}>{selectedCase.title}</h3>
                </div>
                <button onClick={() => setSelectedCase(null)} className="btn btn-outline" style={{ padding: '6px 12px' }}>
                  Close
                </button>
              </div>

              <div style={{ marginBottom: '18px', background: 'var(--cream)', padding: '14px', borderRadius: '8px' }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-light)', marginBottom: '4px' }}>Original Issue:</div>
                <p style={{ fontSize: '14px', color: 'var(--text)', whiteSpace: 'pre-wrap' }}>{selectedCase.user_input}</p>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <h4 style={{ fontSize: '15px', color: 'var(--navy)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <MessageSquare size={16} /> Advocate Advice & Responses ({selectedCase.responses?.length || 0})
                </h4>

                {(!selectedCase.responses || selectedCase.responses.length === 0) ? (
                  <p style={{ fontSize: '13px', color: 'var(--text-light)', fontStyle: 'italic' }}>
                    No lawyer responses yet. Once an advocate reviews your inquiry, their advice will appear here.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {selectedCase.responses.map((resp, i) => (
                      <div key={i} style={{
                        padding: '12px 14px',
                        background: '#f8fafc',
                        borderLeft: '3px solid var(--gold)',
                        borderRadius: '6px'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                          <strong>{resp.author_name} ({resp.author_role.toUpperCase()})</strong>
                          <span style={{ color: 'var(--text-light)' }}>{new Date(resp.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p style={{ fontSize: '13px', color: 'var(--navy)', whiteSpace: 'pre-wrap' }}>{resp.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
