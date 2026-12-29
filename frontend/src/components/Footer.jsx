import React from 'react';
import { Link } from 'react-router-dom';
import { Scale, ShieldCheck, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{
      background: 'var(--navy)',
      color: 'rgba(255,255,255,0.7)',
      padding: '50px 32px 30px',
      borderTop: '1px solid rgba(201,153,42,0.2)',
      marginTop: 'auto'
    }}>
      <div className="container" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '40px',
        marginBottom: '40px'
      }}>
        {/* Col 1 */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              background: 'var(--gold)',
              borderRadius: '8px',
              display: 'grid',
              placeItems: 'center',
              color: 'var(--navy)'
            }}>
              <Scale size={18} strokeWidth={2.4} />
            </div>
            <span style={{ fontFamily: 'Playfair Display', fontSize: '20px', fontWeight: 700, color: '#fff' }}>
              Nyaya<span style={{ color: 'var(--gold2)' }}>Setu</span>
            </span>
          </div>
          <p style={{ fontSize: '13px', lineHeight: 1.6, color: 'rgba(255,255,255,0.6)' }}>
            Digital bridge democratizing access to Indian legal awareness, AI-powered document risk analysis, and verified legal advocates.
          </p>
        </div>

        {/* Col 2 */}
        <div>
          <h4 style={{ color: '#fff', fontSize: '15px', marginBottom: '16px', fontWeight: 600 }}>Quick Navigation</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
            <li><Link to="/awareness" style={{ color: 'rgba(255,255,255,0.7)', transition: 'color 0.2s' }}>Citizen Legal Handbook</Link></li>
            <li><Link to="/query" style={{ color: 'rgba(255,255,255,0.7)', transition: 'color 0.2s' }}>AI Query Classification</Link></li>
            <li><Link to="/document" style={{ color: 'rgba(255,255,255,0.7)', transition: 'color 0.2s' }}>Document Risk Scanner</Link></li>
            <li><Link to="/lawyers" style={{ color: 'rgba(255,255,255,0.7)', transition: 'color 0.2s' }}>Advocate Directory</Link></li>
          </ul>
        </div>

        {/* Col 3 */}
        <div>
          <h4 style={{ color: '#fff', fontSize: '15px', marginBottom: '16px', fontWeight: 600 }}>Statutory Disclaimer</h4>
          <p style={{ fontSize: '12px', lineHeight: 1.6, color: 'rgba(255,255,255,0.5)' }}>
            NyayaSetu provides informational assistance and AI case analysis based on Indian statutory law. It does not substitute formal legal representation or create an attorney-client relationship.
          </p>
        </div>
      </div>

      <div className="container" style={{
        borderTop: '1px solid rgba(255,255,255,0.08)',
        paddingTop: '20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: '12px',
        color: 'rgba(255,255,255,0.45)'
      }}>
        <span>© {new Date().getFullYear()} NyayaSetu. Built for Indian Legal Empowerment.</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          Powered by React • Node.js • MongoDB • Groq LLM
        </span>
      </div>
    </footer>
  );
}
