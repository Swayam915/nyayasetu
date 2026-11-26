import React from 'react';
import { Link } from 'react-router-dom';
import { Scale, ShieldCheck, FileText, Users, ArrowRight, CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';

export default function HomePage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy2) 50%, #0d1a33 100%)',
        color: 'var(--white)',
        padding: '90px 24px 80px',
        position: 'relative',
        overflow: 'hidden',
        textAlign: 'center'
      }}>
        {/* Glow backdrop */}
        <div style={{
          position: 'absolute',
          top: '-20%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '700px',
          height: '700px',
          background: 'radial-gradient(circle, rgba(201,153,42,0.12) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <div className="container" style={{ position: 'relative', maxWidth: '840px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            background: 'rgba(201,153,42,0.12)',
            border: '1px solid rgba(201,153,42,0.3)',
            borderRadius: '30px',
            color: 'var(--gold2)',
            fontSize: '13px',
            fontWeight: 600,
            marginBottom: '24px'
          }}>
            <Sparkles size={16} />
            AI-Powered Legal Triage for Indian Citizens
          </div>

          <h1 style={{
            fontSize: '48px',
            lineHeight: 1.2,
            marginBottom: '20px',
            fontWeight: 700
          }}>
            Legal Clarity & Assistance,<br />
            <span style={{ color: 'var(--gold2)' }}>Democratized For Everyone.</span>
          </h1>

          <p style={{
            fontSize: '18px',
            lineHeight: 1.6,
            color: 'rgba(255,255,255,0.75)',
            marginBottom: '36px',
            maxWidth: '680px',
            margin: '0 auto 36px'
          }}>
            NyayaSetu classifies your legal disputes instantly using AI, detects risky clauses in contracts, and connects you with verified legal advocates across India.
          </p>

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/query" className="btn btn-primary" style={{ padding: '14px 28px', fontSize: '15px' }}>
              Submit Legal Query <ArrowRight size={18} />
            </Link>
            <Link to="/document" className="btn btn-outline" style={{
              color: '#fff',
              borderColor: 'rgba(255,255,255,0.3)',
              padding: '14px 28px',
              fontSize: '15px'
            }}>
              Analyze Document Risk
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section style={{ padding: '80px 24px', background: 'var(--white)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '50px' }}>
            <h2 style={{ fontSize: '32px', color: 'var(--navy)', marginBottom: '12px' }}>
              How NyayaSetu Empowers You
            </h2>
            <p style={{ color: 'var(--text-light)', fontSize: '16px', maxWidth: '560px', margin: '0 auto' }}>
              Bridging the complexity of Indian statutory codes into plain language and actionable next steps.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '30px'
          }}>
            {/* Card 1 */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'rgba(201,153,42,0.12)',
                color: 'var(--gold)',
                display: 'grid',
                placeItems: 'center'
              }}>
                <Sparkles size={24} />
              </div>
              <h3 style={{ fontSize: '20px', color: 'var(--navy)' }}>Instant AI Case Triage</h3>
              <p style={{ color: 'var(--text-light)', fontSize: '14px', lineHeight: 1.6 }}>
                Submit plain-language descriptions of disputes. Our LLM pipeline classifies the legal domain, calculates urgency, and suggests advocate specializations.
              </p>
              <Link to="/query" style={{ color: 'var(--gold)', fontWeight: 600, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', marginTop: 'auto' }}>
                Try Classification <ArrowRight size={14} />
              </Link>
            </div>

            {/* Card 2 */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'rgba(239,68,68,0.1)',
                color: 'var(--danger)',
                display: 'grid',
                placeItems: 'center'
              }}>
                <AlertTriangle size={24} />
              </div>
              <h3 style={{ fontSize: '20px', color: 'var(--navy)' }}>Contract & Document Scan</h3>
              <p style={{ color: 'var(--text-light)', fontSize: '14px', lineHeight: 1.6 }}>
                Upload rental agreements, employment contracts, or notices in PDF or DOCX format. Get an immediate clause-by-clause risk summary before signing.
              </p>
              <Link to="/document" style={{ color: 'var(--danger)', fontWeight: 600, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', marginTop: 'auto' }}>
                Scan Document <ArrowRight size={14} />
              </Link>
            </div>

            {/* Card 3 */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'rgba(2,132,199,0.1)',
                color: 'var(--info)',
                display: 'grid',
                placeItems: 'center'
              }}>
                <Users size={24} />
              </div>
              <h3 style={{ fontSize: '20px', color: 'var(--navy)' }}>Verified Advocate Matching</h3>
              <p style={{ color: 'var(--text-light)', fontSize: '14px', lineHeight: 1.6 }}>
                Browse certified advocates registered with State Bar Councils. Track responses and professional guidance directly inside your secure portal.
              </p>
              <Link to="/lawyers" style={{ color: 'var(--info)', fontWeight: 600, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', marginTop: 'auto' }}>
                Explore Lawyers <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Legal Domains Banner */}
      <section style={{ padding: '70px 24px', background: 'var(--cream2)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '28px', color: 'var(--navy)', marginBottom: '10px' }}>
            Specialized Guidance Across Indian Legal Spheres
          </h2>
          <p style={{ color: 'var(--text-light)', marginBottom: '40px', fontSize: '15px' }}>
            Comprehensive knowledge base calibrated for Indian laws, penalties, and dispute remedies.
          </p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px'
          }}>
            {['Criminal Law (BNS/IPC)', 'Family & Matrimonial', 'Property & Tenancy', 'Cyber Crime & IT Act', 'Consumer Protection', 'Labour & Wages'].map((cat, i) => (
              <div key={i} style={{
                background: '#fff',
                padding: '20px 16px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
                fontWeight: 600,
                fontSize: '14px',
                color: 'var(--navy)',
                boxShadow: 'var(--shadow-sm)'
              }}>
                {cat}
              </div>
            ))}
          </div>

          <div style={{ marginTop: '36px' }}>
            <Link to="/awareness" className="btn btn-navy" style={{ padding: '12px 26px' }}>
              Read Citizen Rights Handbook <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
