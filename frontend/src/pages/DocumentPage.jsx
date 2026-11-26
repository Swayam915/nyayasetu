import React, { useState } from 'react';
import { apiFetch } from '../services/api';
import { Upload, FileText, AlertTriangle, ShieldCheck, CheckCircle2, AlertCircle, FileSearch, ArrowRight, Edit3 } from 'lucide-react';

export default function DocumentPage() {
  const [mode, setMode] = useState('upload'); // 'upload' | 'paste'
  const [file, setFile] = useState(null);
  const [pastedText, setPastedText] = useState('');
  const [loading, setLoading] = useState(false);
  const [stepText, setStepText] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
      setAnalysis(null);
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');
    setAnalysis(null);

    let textToAnalyze = '';

    if (mode === 'upload') {
      if (!file) {
        setError('Please select a PDF, Word, text, or image file first.');
        return;
      }

      setLoading(true);
      try {
        setStepText('Extracting document text (OCR enabled for scans & images)...');
        const formData = new FormData();
        formData.append('document', file);

        const extractRes = await apiFetch('/analyze-document', {
          method: 'POST',
          body: formData
        });

        if (!extractRes.data?.success) {
          throw new Error(extractRes.data?.message || 'Failed to extract text from file.');
        }

        textToAnalyze = extractRes.data.text;
      } catch (err) {
        setError(err.message || 'Error extracting document text.');
        setLoading(false);
        setStepText('');
        return;
      }
    } else {
      if (!pastedText.trim() || pastedText.trim().length < 30) {
        setError('Please paste at least 30 characters of legal text or contract clauses.');
        return;
      }
      textToAnalyze = pastedText.trim();
      setLoading(true);
    }

    try {
      setStepText('Analyzing clauses, liabilities, and obligations via AI...');
      const aiRes = await apiFetch('/ai-analyze', {
        method: 'POST',
        body: JSON.stringify({ text: textToAnalyze })
      });

      if (!aiRes.data?.success) {
        throw new Error(aiRes.data?.message || 'Failed to run AI risk analysis.');
      }

      setAnalysis(aiRes.data);
    } catch (err) {
      setError(err.message || 'Error during AI risk audit.');
    } finally {
      setLoading(false);
      setStepText('');
    }
  };

  return (
    <div style={{ padding: '60px 24px', minHeight: '85vh', background: 'var(--cream)' }}>
      <div className="container" style={{ maxWidth: '860px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '4px 14px',
            background: 'rgba(201,153,42,0.12)',
            borderRadius: '20px',
            color: 'var(--gold)',
            fontSize: '12px',
            fontWeight: 600,
            marginBottom: '14px'
          }}>
            <FileSearch size={15} />
            AI Document Risk Audit
          </div>
          <h1 style={{ fontSize: '36px', color: 'var(--navy)', marginBottom: '8px' }}>
            Legal Document Risk Analyzer
          </h1>
          <p style={{ color: 'var(--text-light)', fontSize: '15px' }}>
            Scan agreements, notices, or contracts. NyayaBot highlights one-sided liability clauses, penalty terms, and provides pre-signing recommendations.
          </p>
        </div>

        {/* Mode Switcher Tabs */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          background: 'var(--cream2)',
          borderRadius: 'var(--radius-sm)',
          padding: '4px',
          maxWidth: '420px',
          margin: '0 auto 24px'
        }}>
          <button
            type="button"
            onClick={() => { setMode('upload'); setError(''); }}
            style={{
              padding: '10px',
              border: 'none',
              background: mode === 'upload' ? '#fff' : 'transparent',
              color: mode === 'upload' ? 'var(--navy)' : 'var(--text-light)',
              fontWeight: 600,
              fontSize: '13px',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              boxShadow: mode === 'upload' ? '0 2px 6px rgba(0,0,0,0.08)' : 'none'
            }}
          >
            <Upload size={15} /> Upload File
          </button>
          <button
            type="button"
            onClick={() => { setMode('paste'); setError(''); }}
            style={{
              padding: '10px',
              border: 'none',
              background: mode === 'paste' ? '#fff' : 'transparent',
              color: mode === 'paste' ? 'var(--navy)' : 'var(--text-light)',
              fontWeight: 600,
              fontSize: '13px',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              boxShadow: mode === 'paste' ? '0 2px 6px rgba(0,0,0,0.08)' : 'none'
            }}
          >
            <Edit3 size={15} /> Paste Text Directly
          </button>
        </div>

        {/* Input Card */}
        <div className="card" style={{ marginBottom: '30px' }}>
          <form onSubmit={handleAnalyze}>
            {mode === 'upload' ? (
              <div style={{
                border: '2px dashed var(--border-light)',
                borderRadius: 'var(--radius-md)',
                padding: '36px 20px',
                textAlign: 'center',
                background: file ? 'rgba(201,153,42,0.03)' : 'var(--cream)',
                cursor: 'pointer',
                marginBottom: '16px'
              }}>
                <input
                  type="file"
                  id="docUpload"
                  accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.webp"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
                <label htmlFor="docUpload" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    background: 'rgba(201,153,42,0.12)',
                    color: 'var(--gold)',
                    display: 'grid',
                    placeItems: 'center',
                    marginBottom: '10px'
                  }}>
                    <Upload size={22} />
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--navy)', marginBottom: '4px' }}>
                    {file ? file.name : 'Choose a file or drag & drop here'}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>
                    Supports PDF (including scanned documents & images), Word (.docx), TXT, PNG, JPG (Max 10 MB)
                  </div>
                </label>
              </div>
            ) : (
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '13px', color: 'var(--navy)', marginBottom: '6px' }}>
                  Paste Contract / Notice Text:
                </label>
                <textarea
                  rows={8}
                  value={pastedText}
                  onChange={(e) => { setPastedText(e.target.value); setError(''); }}
                  placeholder="Paste the terms, clauses, or entire text of your agreement here..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)',
                    fontSize: '13px',
                    fontFamily: 'inherit',
                    outline: 'none',
                    resize: 'vertical'
                  }}
                />
              </div>
            )}

            {error && (
              <div style={{
                padding: '12px 14px',
                background: 'var(--danger-light)',
                color: 'var(--danger)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '13px',
                lineHeight: 1.5,
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px'
              }}>
                <AlertCircle size={18} flexShrink={0} style={{ marginTop: '2px' }} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || (mode === 'upload' ? !file : !pastedText.trim())}
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px' }}
            >
              {loading ? stepText || 'Analyzing Document...' : 'Run Legal Risk Audit'}
            </button>
          </form>
        </div>

        {/* Audit Results */}
        {analysis && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Risk Banner */}
            <div className="card" style={{
              borderLeft: `5px solid ${analysis.risk_level === 'High' ? 'var(--danger)' : analysis.risk_level === 'Medium' ? 'var(--warning)' : 'var(--success)'}`
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-light)', textTransform: 'uppercase' }}>
                  Overall Assessment
                </span>
                <span className={`badge badge-${analysis.risk_level.toLowerCase()}`}>
                  {analysis.risk_level} Risk Level
                </span>
              </div>

              <h3 style={{ fontSize: '18px', color: 'var(--navy)', marginBottom: '8px' }}>Executive Summary</h3>
              <p style={{ fontSize: '14px', color: 'var(--text)', lineHeight: 1.6 }}>
                {analysis.summary}
              </p>
            </div>

            {/* Risky Clauses Section */}
            <div className="card">
              <h3 style={{ fontSize: '18px', color: 'var(--navy)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertTriangle size={18} color="var(--danger)" />
                Flagged Risky Clauses ({analysis.risky_clauses?.length || 0})
              </h3>

              {(!analysis.risky_clauses || analysis.risky_clauses.length === 0) ? (
                <p style={{ fontSize: '13px', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={16} /> No inherently high-risk terms detected in this text.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {analysis.risky_clauses.map((clause, idx) => (
                    <div key={idx} style={{
                      padding: '14px',
                      background: 'var(--cream)',
                      borderRadius: '8px',
                      border: '1px solid var(--border-light)'
                    }}>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--navy)', marginBottom: '4px' }}>
                        Clause #{idx + 1}: "{clause.clause}"
                      </div>
                      <div style={{ fontSize: '13px', color: 'var(--danger)', marginTop: '4px' }}>
                        <strong>Risk Reason:</strong> {clause.reason}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Key Obligations */}
            {analysis.obligations && analysis.obligations.length > 0 && (
              <div className="card">
                <h3 style={{ fontSize: '18px', color: 'var(--navy)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FileText size={18} color="var(--navy)" />
                  Your Key Obligations ({analysis.obligations.length})
                </h3>
                <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '14px', color: 'var(--text)' }}>
                  {analysis.obligations.map((ob, idx) => (
                    <li key={idx}>{ob}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Actionable Advice */}
            {analysis.advice && (
              <div className="card" style={{ background: 'var(--info-light)', borderColor: 'rgba(2,132,199,0.2)' }}>
                <h3 style={{ fontSize: '18px', color: 'var(--navy)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldCheck size={18} color="var(--info)" /> Actionable Recommendations
                </h3>
                <p style={{ fontSize: '14px', color: 'var(--navy)', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                  {analysis.advice}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
