import React, { useState } from 'react';
import { BookOpen, Shield, Home, Laptop, Users, Briefcase, ChevronDown, ChevronUp, Scale } from 'lucide-react';

export default function AwarenessPage() {
  const [activeTab, setActiveTab] = useState('property');

  const topics = [
    {
      id: 'property',
      title: 'Property & Tenancy',
      icon: Home,
      summary: 'Rights regarding tenant eviction, security deposits, ancestral property shares, and registry verification.',
      laws: ['Transfer of Property Act, 1882', 'Model Tenancy Act', 'Rent Control Act'],
      points: [
        'Landlords cannot evict tenants without due legal process or arbitrary rent hikes without prior notice.',
        'Security deposits must be refunded within the notice period agreed in the registered lease.',
        'Daughters have equal coparcenary rights in ancestral Hindu joint family property (Hindu Succession Amendment Act 2005).'
      ]
    },
    {
      id: 'cyber',
      title: 'Cyber Crime & Online Fraud',
      icon: Laptop,
      summary: 'Safeguards against UPI fraud, identity theft, unauthorized data leaks, and social media harassment.',
      laws: ['Information Technology Act, 2000 (Section 43, 66)', 'Bharatiya Nyaya Sanhita (BNS)'],
      points: [
        'Report online financial fraud within the golden hour to Helpline 1930 or cybercrime.gov.in.',
        'Never delete screenshots, transaction IDs, or server logs — digital evidence is paramount under Indian Evidence Act / BSA.',
        'Banks must reimburse unauthorized electronic transactions if reported within 3 days (RBI circular).'
      ]
    },
    {
      id: 'consumer',
      title: 'Consumer Protection',
      icon: Shield,
      summary: 'Remedies against defective goods, misleading advertisements, unfair trade practices, and deficient services.',
      laws: ['Consumer Protection Act, 2019', 'Central Consumer Protection Authority (CCPA)'],
      points: [
        'Consumers can file complaints online from anywhere via the e-Daakhil portal (edaakhil.nic.in).',
        'District Consumer Commission hears claims up to ₹50 Lakhs with nominal court fees.',
        'E-commerce platforms are liable for defective products and cannot charge cancellation fees without equivalent customer compensation.'
      ]
    },
    {
      id: 'family',
      title: 'Family & Matrimonial Law',
      icon: Users,
      summary: 'Divorce proceedings, custody rights, domestic violence protection, and maintenance allowances.',
      laws: ['Protection of Women from Domestic Violence Act (PWDVA) 2005', 'Hindu Marriage Act 1955', 'Special Marriage Act 1954'],
      points: [
        'A wife and minor children can claim maintenance under Section 125 CrPC / Section 144 BNSS regardless of personal laws.',
        'Mediation is prioritized by Family Courts to resolve disputes amicably without protracted litigation.',
        'Domestic violence includes physical, emotional, verbal, sexual, and economic abuse.'
      ]
    },
    {
      id: 'labour',
      title: 'Employment & Labour Law',
      icon: Briefcase,
      summary: 'Protection against unpaid wages, wrongful termination, sexual harassment at workplace, and PF entitlements.',
      laws: ['POSH Act 2013', 'Payment of Wages Act', 'Industrial Disputes Act', 'Code on Wages'],
      points: [
        'Every organization with 10+ employees must constitute an Internal Complaints Committee (ICC) under POSH Act.',
        'Employees are entitled to provident fund (EPFO) benefits if the establishment has 20 or more staff.',
        'Termination requires formal written notice or severance pay according to the appointment contract.'
      ]
    },
    {
      id: 'criminal',
      title: 'Criminal Law & Police Procedures',
      icon: Scale,
      summary: 'Fundamental rights upon arrest, zero FIR filing, bail procedures, and police conduct rules.',
      laws: ['Bharatiya Nagarik Suraksha Sanhita (BNSS) / CrPC', 'BNS / IPC', 'Article 22 of Constitution'],
      points: [
        'Zero FIR allows any police station to register an FIR for a cognizable offense regardless of territorial jurisdiction.',
        'An arrested person has the constitutional right to be informed of grounds of arrest and produced before a magistrate within 24 hours.',
        'Women cannot be arrested after sunset and before sunrise except in exceptional circumstances with magistrate permission.'
      ]
    }
  ];

  const currentTopic = topics.find(t => t.id === activeTab) || topics[0];

  return (
    <div style={{ padding: '60px 24px', minHeight: '85vh', background: 'var(--cream)' }}>
      <div className="container" style={{ maxWidth: '960px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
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
            <BookOpen size={15} />
            Citizen Legal Literacy
          </div>
          <h1 style={{ fontSize: '36px', color: 'var(--navy)', marginBottom: '8px' }}>
            Indian Legal Rights Handbook
          </h1>
          <p style={{ color: 'var(--text-light)', fontSize: '15px' }}>
            Empower yourself with key statutory protections, reporting channels, and judicial remedies under Indian law.
          </p>
        </div>

        {/* Category Tabs */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '10px',
          marginBottom: '32px'
        }}>
          {topics.map(t => {
            const Icon = t.icon;
            const active = t.id === activeTab;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '14px 10px',
                  background: active ? 'var(--navy)' : '#fff',
                  color: active ? 'var(--gold2)' : 'var(--navy)',
                  border: active ? '1.5px solid var(--gold2)' : '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '12px',
                  boxShadow: 'var(--shadow-sm)',
                  transition: 'all 0.2s'
                }}
              >
                <Icon size={20} />
                <span>{t.title}</span>
              </button>
            );
          })}
        </div>

        {/* Content Box */}
        <div className="card" style={{ padding: '36px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'rgba(201,153,42,0.12)',
              color: 'var(--gold)',
              display: 'grid',
              placeItems: 'center'
            }}>
              <currentTopic.icon size={22} />
            </div>
            <div>
              <h2 style={{ fontSize: '22px', color: 'var(--navy)' }}>{currentTopic.title}</h2>
              <p style={{ fontSize: '13px', color: 'var(--text-light)' }}>{currentTopic.summary}</p>
            </div>
          </div>

          <div style={{
            background: 'var(--cream)',
            padding: '12px 16px',
            borderRadius: '8px',
            margin: '20px 0',
            borderLeft: '3px solid var(--gold)'
          }}>
            <strong style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--navy)', letterSpacing: '0.5px' }}>
              Governing Statutes & Acts:
            </strong>
            <div style={{ fontSize: '13px', color: 'var(--text-light)', marginTop: '4px' }}>
              {currentTopic.laws.join(' • ')}
            </div>
          </div>

          <h3 style={{ fontSize: '16px', color: 'var(--navy)', marginBottom: '14px' }}>
            Essential Rights & Practical Steps:
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {currentTopic.points.map((pt, idx) => (
              <div key={idx} style={{
                display: 'flex',
                gap: '12px',
                padding: '12px 16px',
                background: '#fff',
                border: '1px solid var(--border-light)',
                borderRadius: '8px',
                fontSize: '14px',
                lineHeight: 1.5,
                color: 'var(--text)'
              }}>
                <span style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '50%',
                  background: 'var(--navy)',
                  color: 'var(--gold2)',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: '11px',
                  fontWeight: 700,
                  flexShrink: 0
                }}>
                  {idx + 1}
                </span>
                <span>{pt}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
