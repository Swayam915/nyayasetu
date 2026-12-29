import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { Sparkles, CheckCircle, AlertCircle, ArrowRight, ShieldCheck, Clock, UserCheck } from 'lucide-react';

export default function QueryPage() {
  const [userInput, setUserInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [submittedQuery, setSubmittedQuery] = useState(null);
  const [error, setError] = useState('');

  // Step 1: Classify with Groq LLM
  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!userInput.trim() || userInput.trim().length < 10) {
      setError('Please describe your legal issue in at least 10 characters.');
      return;
    }

    setError('');
    setLoading(true);
    setAnalysis(null);
    setSubmittedQuery(null);

    try {
      const res = await apiFetch('/classify', {
        method: 'POST',
        body: JSON.stringify({ query: userInput.trim() })
      });

      if (res.data?.success) {
        setAnalysis(res.data);
      } else {
        setError(res.data?.message || 'Could not analyze query. Please try again.');
      }
    } catch (err) {
      setError('Connection failed. Make sure your Express backend is running on port 5050.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Save to MongoDB
  const handleSaveToDb = async () => {
    if (!analysis) return;
    setLoading(true);
    setError('');

    const queryId = 'Q' + Date.now();
    const payload = {
      query_id: queryId,
      user_input: userInput.trim(),
      title: userInput.trim().slice(0, 80),
      detected_category: analysis.category || 'Other',
      confidence_score: analysis.confidence || 'Low',
      urgency_level: analysis.urgency || 'low',
      suggested_lawyer_type: analysis.suggested_lawyer || 'General Lawyer',
      document_uploaded: false,
      status: 'pending'
    };

    try {
      const res = await apiFetch('/query', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      if (res.data?.success) {
        setSubmittedQuery(res.data.query);
      } else {
        setError(res.data?.message || 'Failed to persist query to database.');
      }
    } catch (err) {
      setError('Failed to save case.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '60px 24px', minHeight: '80vh', background: 'var(--cream)' }}>
      <div className="container" style={{ maxWidth: '800px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <h1 style={{ fontSize: '36px', color: 'var(--navy)', marginBottom: '8px' }}>
            Submit Your Legal Query
          </h1>
          <p style={{ color: 'var(--text-light)', fontSize: '15px' }}>
            Describe your problem in plain language. Our AI determines the legal domain, assesses urgency, and routes it to verified advocates.
          </p>
        </div>

        {/* Input Card */}
        <div className="card" style={{ marginBottom: '30px' }}>
          <form onSubmit={handleAnalyze}>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '14px', marginBottom: '8px', color: 'var(--navy)' }}>
              Describe Your Legal Issue
            </label>
            <textarea
              rows={5}
              value={userInput}
              onChange={(e) => { setUserInput(e.target.value); setError(''); }}
              placeholder="e.g. My landlord refuses to return my security deposit of ₹50,000 even though I vacated the flat 2 months ago and gave 30 days notice in writing..."
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
                fontSize: '14px',
                fontFamily: 'inherit',
                outline: 'none',
                resize: 'vertical',
                marginBottom: '14px'
              }}
            />

            {error && (
              <div style={{
                padding: '10px 14px',
                background: 'var(--danger-light)',
                color: 'var(--danger)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '13px',
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !userInput.trim()}
              className="btn btn-primary"
              style={{ padding: '12px 24px', fontSize: '14px' }}
            >
              <Sparkles size={16} />
              {loading ? 'Analyzing with AI...' : 'Analyze with AI'}
            </button>
          </form>
        </div>

        {/* AI Analysis Result Card */}
        {analysis && !submittedQuery && (
          <div className="card" style={{
            border: '2px solid rgba(201,153,42,0.3)',
            background: 'linear-gradient(180deg, #ffffff 0%, #faf8f5 100%)',
            marginBottom: '30px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: 'var(--gold)' }}>
              <Sparkles size={20} />
              <h3 style={{ fontSize: '18px', color: 'var(--navy)' }}>AI Analysis &amp; Classification</h3>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '16px',
              marginBottom: '20px'
            }}>
              <div style={{ background: '#fff', padding: '14px', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 600 }}>Legal Domain</span>
                <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--navy)', marginTop: '4px' }}>
                  {analysis.category}
                </div>
              </div>

              <div style={{ background: '#fff', padding: '14px', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 600 }}>Assessed Urgency</span>
                <div style={{ marginTop: '4px' }}>
                  <span className={`badge badge-${analysis.urgency}`}>
                    {analysis.urgency} Urgency
                  </span>
                </div>
              </div>

              <div style={{ background: '#fff', padding: '14px', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 600 }}>Suggested Advocate</span>
                <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--navy)', marginTop: '4px' }}>
                  {analysis.suggested_lawyer}
                </div>
              </div>
            </div>

            {analysis.reasoning && (
              <div style={{
                background: 'rgba(201,153,42,0.06)',
                padding: '12px 16px',
                borderRadius: '8px',
                fontSize: '13px',
                color: 'var(--navy)',
                marginBottom: '20px',
                borderLeft: '3px solid var(--gold)'
              }}>
                <strong>Reasoning:</strong> {analysis.reasoning}
              </div>
            )}

            <div style={{ display: 'flex', gap: '14px' }}>
              <button
                onClick={handleSaveToDb}
                disabled={loading}
                className="btn btn-navy"
                style={{ padding: '12px 24px' }}
              >
                <CheckCircle size={16} />
                {loading ? 'Saving Case...' : 'Submit Case to Portal'}
              </button>
            </div>
          </div>
        )}

        {/* Successfully Submitted Card */}
        {submittedQuery && (
          <div className="card" style={{
            background: 'var(--success-light)',
            borderColor: 'rgba(22, 163, 74, 0.3)',
            textAlign: 'center',
            padding: '40px 24px'
          }}>
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              background: 'var(--success)',
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
              margin: '0 auto 16px'
            }}>
              <CheckCircle size={32} />
            </div>

            <h2 style={{ fontSize: '24px', color: 'var(--navy)', marginBottom: '8px' }}>
              Case Successfully Submitted!
            </h2>
            <p style={{ color: 'var(--text-light)', fontSize: '14px', marginBottom: '16px' }}>
              Your case has been registered under Tracking ID: <strong>{submittedQuery.query_id}</strong>
            </p>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <Link to="/dashboard" className="btn btn-primary">
                View in My Dashboard <ArrowRight size={16} />
              </Link>
              <button
                onClick={() => { setSubmittedQuery(null); setAnalysis(null); setUserInput(''); }}
                className="btn btn-outline"
              >
                Submit Another Query
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
