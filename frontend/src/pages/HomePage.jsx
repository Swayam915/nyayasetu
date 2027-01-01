import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  AlertTriangle,
  Users,
  ArrowRight,
  Home,
  Shield,
  Briefcase,
  Package,
  ChevronDown,
  X,
  Check,
} from 'lucide-react';

// ===========================================================================
// STATIC DATA — external to render lifecycle (OCP)
// ===========================================================================

const EMPOWER_CARDS = [
  {
    icon: Sparkles,
    iconColor: '#c9a13b',
    title: 'Instant AI Case Analysis',
    desc: 'Submit plain-language descriptions of disputes. Our LLM pipeline classifies the legal domain, calculates urgency, and suggests advocate specializations.',
    cta: 'Try Classification',
    to: '/query',
  },
  {
    icon: AlertTriangle,
    iconColor: '#f09595',
    title: 'Contract & Document Scan',
    desc: 'Upload rental agreements, employment contracts, or notices in PDF or DOCX format. Get an immediate clause-by-clause risk summary before signing.',
    cta: 'Scan Document',
    to: '/document',
  },
  {
    icon: Users,
    iconColor: '#85b7eb',
    title: 'Verified Advocate Matching',
    desc: 'Browse certified advocates registered with State Bar Councils. Track responses and professional guidance directly inside your secure portal.',
    cta: 'Explore Lawyers',
    to: '/lawyers',
  },
];

function EmpowerCard({ card }) {
  const Icon = card.icon;

  const handlePointerMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--ry', ((x - 0.5) * 14).toFixed(1) + 'deg');
    el.style.setProperty('--rx', ((0.5 - y) * 14).toFixed(1) + 'deg');
    el.style.setProperty('--mx', (x * 100).toFixed(0) + '%');
    el.style.setProperty('--my', (y * 100).toFixed(0) + '%');
    el.classList.add('hot');
  };

  const handlePointerLeave = (e) => {
    const el = e.currentTarget;
    el.classList.remove('hot');
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <article
      className="empower-card"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="empower-card-glare" />
      <div className="empower-card-ic" style={{ color: card.iconColor }}>
        <Icon size={28} strokeWidth={1.8} />
      </div>
      <h3>{card.title}</h3>
      <p>{card.desc}</p>
      <Link to={card.to} className="empower-card-lk">
        {card.cta}{' '}
        <span className="empower-arrow">
          <ArrowRight size={16} />
        </span>
      </Link>
    </article>
  );
}

const TRUST_STRIP = [
  { value: '6', suffix: '+', label: 'Core Indian legal domains' },
  { value: 'BNS · BNSS · BSA', suffix: '', label: 'New criminal laws covered' },
  { value: 'OCR', suffix: '', label: 'Risk audit for PDF, DOCX & scanned photos' },
  { value: 'Verified', suffix: '', label: 'Bar Council registered advocates' },
];

const HOW_IT_WORKS = [
  { num: '1', title: 'Describe Your Issue', desc: 'Write it in plain English or Hindi. No legal jargon needed.' },
  { num: '2', title: 'Instant AI Analysis', desc: 'We detect the legal domain, urgency and the Indian Acts that apply.' },
  { num: '3', title: 'Scan Supporting Docs', desc: 'Upload agreements, notices or phone photos. OCR reads them for you.' },
  { num: '4', title: 'Get Advocate Guidance', desc: 'Up to 2 registered advocates review your case and guide you.' },
];

const SCENARIOS = [
  {
    icon: Home,
    iconBg: 'rgba(201,153,42,0.14)',
    iconColor: 'var(--gold)',
    linkColor: '#b8902f',
    title: 'Deposit not returned',
    quote: '"Landlord not returning my ₹50,000 security deposit."',
    to: '/awareness?topic=property#handbook',
  },
  {
    icon: Shield,
    iconBg: '#fdeceb',
    iconColor: '#d64541',
    linkColor: '#d64541',
    title: 'Fake UPI link',
    quote: '"I lost money after clicking a fake payment link."',
    to: '/awareness?topic=cyber#handbook',
  },
  {
    icon: Briefcase,
    iconBg: '#e9f2fb',
    iconColor: '#2f78c4',
    linkColor: '#2f78c4',
    title: 'Salary withheld',
    quote: '"My employer has not paid me for 2 months."',
    to: '/awareness?topic=labour#handbook',
  },
  {
    icon: Package,
    iconBg: '#f1f4f9',
    iconColor: 'var(--navy)',
    linkColor: 'var(--navy)',
    title: 'Defective product',
    quote: '"The phone I bought online is faulty and no refund."',
    to: '/awareness?topic=consumer#handbook',
  },
];

const MYTH_VS_FACT = [
  {
    title: 'Zero FIR',
    sub: '(BNSS Sec 173)',
    myth: 'You can only file an FIR at your local police station.',
    fact: 'Any police station must register a cognizable offence and transfer it.',
  },
  {
    title: 'Arrest safeguards',
    sub: '(Article 22)',
    myth: 'Police can hold you as long as they like without telling anyone.',
    fact: 'You must be told the grounds, can inform a family member, and be produced before a Magistrate within 24 hours.',
  },
  {
    title: 'Golden hour for cyber fraud',
    sub: '',
    myth: 'Once money is sent online, it is gone for good.',
    fact: 'Call 1930 immediately. Quick reporting can help freeze the funds.',
  },
  {
    title: 'Free legal aid',
    sub: '(Art. 39A · NALSA 15100)',
    myth: 'Only people who can pay can get a lawyer.',
    fact: 'Women, children, SC/ST and low-income citizens are entitled to a free government-appointed lawyer.',
  },
];

const LAW_SWAP = [
  { oldLaw: 'IPC 1860', newLaw: 'BNS', fullName: 'Bharatiya Nyaya Sanhita' },
  { oldLaw: 'CrPC 1973', newLaw: 'BNSS', fullName: 'Bharatiya Nagarik Suraksha Sanhita' },
  { oldLaw: 'Evidence Act 1872', newLaw: 'BSA', fullName: 'Bharatiya Sakshya Adhiniyam' },
];

const LADDER_RUNGS = [
  {
    step: 'STEP 1',
    title: 'Helplines & Legal Notice',
    minHeight: '250px',
    dark: false,
    items: [
      { text: 'Consumer helpline ', bold: '1915' },
      { text: 'Cyber fraud ', bold: '1930' },
      { text: 'Send a written legal notice', bold: '' },
    ],
  },
  {
    step: 'STEP 2',
    title: 'Settle Out of Court',
    minHeight: '290px',
    dark: false,
    items: [
      { text: 'Lok Adalat: fast, no court fee, binding', bold: '' },
      { text: 'Family court mediation', bold: '' },
    ],
  },
  {
    step: 'STEP 3',
    title: 'Tribunals & Commissions',
    minHeight: '330px',
    dark: false,
    items: [
      { text: 'Consumer Commissions (District, State, National)', bold: '' },
      { text: 'RERA', bold: '' },
      { text: 'Labour Commissioner', bold: '' },
      { text: 'Rent Authority', bold: '' },
    ],
  },
  {
    step: 'STEP 4',
    title: 'Courts',
    minHeight: '370px',
    dark: true,
    items: [
      { text: 'District / Magistrate Courts', bold: '' },
      { text: 'High Courts', bold: '' },
      { text: 'Supreme Court of India', bold: '' },
      { text: 'Free legal aid: ', bold: '15100' },
    ],
  },
];

const SPECIALIZED_SPHERES = [
  { label: 'Criminal Law (BNS/IPC)', hash: '#handbook' },
  { label: 'Family & Matrimonial', hash: '#handbook' },
  { label: 'Property & Tenancy', hash: '#handbook' },
  { label: 'Cyber Crime & IT Act', hash: '#handbook' },
  { label: 'Consumer Protection', hash: '#handbook' },
  { label: 'Labour & Wages', hash: '#handbook' },
];

const FAQS = [
  {
    q: 'Is NyayaSetu free to use?',
    a: 'Browsing the handbook, AI case analysis, and document risk scanning are free to use. Consultation terms are agreed directly with the advocate.',
  },
  {
    q: 'Can I upload a photo or scanned PDF of a legal notice?',
    a: 'Yes. Built-in OCR reads digital PDFs, scanned PDFs, DOCX files, and clear phone photos before running the risk check.',
  },
  {
    q: 'Does AI guidance replace a real lawyer?',
    a: 'No. It gives plain-language information and an initial assessment. For formal advice or court work, please consult a qualified advocate.',
  },
  {
    q: 'Who sees my submitted query?',
    a: 'Your query is visible in your dashboard and to verified advocates on the platform. Up to 2 advocates can advise on a single case.',
  },
  {
    q: 'Are the new 2024 criminal laws (BNS, BNSS, BSA) supported?',
    a: 'Yes. Our Legal Handbook, Section Converter, and AI assistants cover BNS, BNSS, and BSA alongside the older IPC and CrPC references.',
  },
];

// ===========================================================================
// MAIN COMPONENT: HomePage
// ===========================================================================
export default function HomePage() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', background: '#ffffff', color: 'var(--navy)' }}>

      {/* 1. EXISTING: Hero */}
      <section style={{
        background: 'linear-gradient(180deg, #0f1b33 0%, #13234a 100%)',
        color: '#ffffff',
        textAlign: 'center',
        padding: '96px 16px 136px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div className="container" style={{ maxWidth: '880px', position: 'relative' }}>
          <span style={{
            display: 'inline-flex',
            gap: '8px',
            alignItems: 'center',
            border: '1px solid #34456b',
            background: 'rgba(255,255,255,0.04)',
            color: 'var(--gold2)',
            fontWeight: 600,
            fontSize: '14px',
            padding: '8px 20px',
            borderRadius: '999px',
          }}>
            <Sparkles size={16} />
            AI-Powered Legal Analysis for Indian Citizens
          </span>

          <h1 style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontWeight: 700,
            fontSize: 'clamp(34px, 5vw, 56px)',
            lineHeight: 1.18,
            margin: '30px 0 20px',
          }}>
            Legal Clarity &amp; Assistance,<br />
            <span style={{ color: 'var(--gold2)' }}>Democratized For Everyone.</span>
          </h1>

          <p style={{
            color: '#cfd6e6',
            fontSize: '18px',
            maxWidth: '700px',
            margin: '0 auto 36px',
            lineHeight: 1.6,
          }}>
            NyayaSetu classifies your legal disputes instantly using AI, detects risky clauses in contracts, and connects you with verified legal advocates across India.
          </p>

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/query" className="btn btn-primary" style={{ padding: '15px 28px', fontSize: '15px', borderRadius: '10px' }}>
              Submit Legal Query <ArrowRight size={18} />
            </Link>
            <Link to="/document" className="btn btn-outline" style={{
              border: '1px solid #4a5b82',
              color: '#ffffff',
              fontWeight: 600,
              padding: '15px 28px',
              fontSize: '15px',
              borderRadius: '10px',
            }}>
              Analyze Document Risk
            </Link>
          </div>
        </div>
      </section>

      {/* 2. NEW: Trust Strip (overlapping hero bottom) */}
      <section style={{ marginTop: '-58px', padding: '0 16px', position: 'relative', zIndex: 3 }}>
        <div className="container" style={{ maxWidth: '1000px', padding: 0 }}>
          <div style={{
            background: '#ffffff',
            border: '1px solid #e6e8ee',
            borderRadius: '20px',
            boxShadow: '0 10px 30px rgba(15,27,51,0.1)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          }}>
            {TRUST_STRIP.map((item, idx) => (
              <div key={idx} style={{
                padding: '22px 20px',
                textAlign: 'center',
                borderRight: idx < TRUST_STRIP.length - 1 ? '1px solid #e6e8ee' : 'none',
              }}>
                <strong style={{
                  display: 'block',
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: '24px',
                  fontWeight: 700,
                  color: 'var(--navy)',
                }}>
                  {item.value}
                  {item.suffix && <span style={{ color: 'var(--gold)' }}>{item.suffix}</span>}
                </strong>
                <span style={{ fontSize: '13.5px', color: '#5b6478' }}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. EXISTING: How NyayaSetu Empowers You */}
      <section style={{ padding: '80px 20px 96px', background: '#ffffff' }}>
        <div className="container" style={{ maxWidth: '1040px' }}>
          <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '42px', fontWeight: 700, textAlign: 'center', margin: '0 0 10px', color: 'var(--navy)' }}>
            How NyayaSetu Empowers You
          </h2>
          <p style={{ textAlign: 'center', color: '#5b6478', fontSize: '18px', margin: '0 auto 56px', maxWidth: '620px' }}>
            Bridging the complexity of Indian statutory codes into plain language and actionable next steps.
          </p>

          <div className="empower-grid">
            {EMPOWER_CARDS.map((card, idx) => (
              <EmpowerCard key={idx} card={card} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. NEW: How NyayaSetu Works */}
      <section style={{ padding: '80px 16px', background: '#f1f4f9' }}>
        <div className="container" style={{ maxWidth: '1000px' }}>
          <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '38px', fontWeight: 700, textAlign: 'center', margin: '0 0 10px', color: 'var(--navy)' }}>
            How NyayaSetu Works
          </h2>
          <p style={{ textAlign: 'center', color: '#5b6478', fontSize: '17px', margin: '0 auto 44px', maxWidth: '640px' }}>
            From problem to guidance in four simple steps.
          </p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px',
            position: 'relative',
          }}>
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: '28px',
                left: '12%',
                right: '12%',
                borderTop: '2px dashed #c4cbd9',
                zIndex: 0,
                pointerEvents: 'none',
              }}
            />
            {HOW_IT_WORKS.map((s) => (
              <div key={s.num} style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  background: 'var(--navy)',
                  color: 'var(--gold2)',
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontWeight: 700,
                  fontSize: '22px',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto 16px',
                  border: '5px solid #f1f4f9',
                  boxShadow: '0 4px 12px rgba(15,27,51,0.12)',
                }}>
                  {s.num}
                </div>
                <h4 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '19px', fontWeight: 700, margin: '0 0 6px', color: 'var(--navy)' }}>
                  {s.title}
                </h4>
                <p style={{ margin: 0, color: '#5b6478', fontSize: '14.5px', lineHeight: 1.55 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. NEW: Common Scenarios */}
      <section style={{ padding: '80px 16px', background: '#ffffff' }}>
        <div className="container" style={{ maxWidth: '1000px' }}>
          <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '38px', fontWeight: 700, textAlign: 'center', margin: '0 0 10px', color: 'var(--navy)' }}>
            What People Use NyayaSetu For
          </h2>
          <p style={{ textAlign: 'center', color: '#5b6478', fontSize: '17px', margin: '0 auto 44px', maxWidth: '640px' }}>
            Tap a situation that sounds like yours to see your rights.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '18px' }}>
            {SCENARIOS.map((sc, idx) => {
              const Icon = sc.icon;
              return (
                <Link
                  key={idx}
                  to={sc.to}
                  className="card"
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e6e8ee',
                    borderRadius: '18px',
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    boxShadow: '0 3px 12px rgba(15,27,51,0.05)',
                  }}
                >
                  <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: sc.iconBg, color: sc.iconColor, display: 'grid', placeItems: 'center' }}>
                    <Icon size={22} />
                  </div>
                  <h4 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '18px', fontWeight: 700, margin: '4px 0 0', color: 'var(--navy)' }}>
                    {sc.title}
                  </h4>
                  <p style={{ margin: 0, color: '#5b6478', fontSize: '14px', lineHeight: 1.55, flex: 1 }}>
                    {sc.quote}
                  </p>
                  <span style={{ color: sc.linkColor, fontWeight: 600, display: 'inline-flex', gap: '6px', alignItems: 'center', fontSize: '14px', marginTop: '6px' }}>
                    Check Your Rights <ArrowRight size={15} />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. NEW: Know Your Rights (Myth vs Fact) */}
      <section style={{ padding: '80px 16px', background: '#f1f4f9' }}>
        <div className="container" style={{ maxWidth: '1000px' }}>
          <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '38px', fontWeight: 700, textAlign: 'center', margin: '0 0 10px', color: 'var(--navy)' }}>
            Know Your Rights: Myth vs Fact
          </h2>
          <p style={{ textAlign: 'center', color: '#5b6478', fontSize: '17px', margin: '0 auto 44px', maxWidth: '640px' }}>
            Four things every citizen should know.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
            {MYTH_VS_FACT.map((item, idx) => (
              <div key={idx} style={{
                background: '#ffffff',
                border: '1px solid #e6e8ee',
                borderRadius: '18px',
                padding: '26px',
                boxShadow: '0 3px 12px rgba(15,27,51,0.05)',
              }}>
                <h4 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '19px', fontWeight: 700, margin: '0 0 14px', color: 'var(--navy)' }}>
                  {item.title} {item.sub && <small style={{ color: '#5b6478', fontWeight: 500, fontSize: '14px' }}>{item.sub}</small>}
                </h4>
                <div style={{ background: '#f3ecd9', borderRadius: '12px', padding: '12px 14px', fontSize: '14.5px', marginBottom: '10px', lineHeight: 1.5, color: '#0f1b33' }}>
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11.5px', letterSpacing: '0.08em', color: '#9a7618', marginBottom: '4px' }}>
                    <X size={13} strokeWidth={2.5} /> MYTH
                  </strong>
                  <div>{item.myth}</div>
                </div>
                <div style={{ background: '#0f1b33', borderRadius: '12px', padding: '12px 14px', fontSize: '14.5px', lineHeight: 1.5, color: '#ffffff' }}>
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11.5px', letterSpacing: '0.08em', color: '#c9a13b', marginBottom: '4px' }}>
                    <Check size={13} strokeWidth={2.5} /> FACT
                  </strong>
                  <div>{item.fact}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. NEW: India's New Criminal Laws Spotlight */}
      <section style={{ padding: '80px 16px', background: 'linear-gradient(180deg, #0f1b33, #13234a)', color: '#ffffff' }}>
        <div className="container" style={{ maxWidth: '1000px', textAlign: 'center' }}>
          <span style={{
            display: 'inline-block',
            background: 'var(--gold)',
            color: 'var(--navy)',
            fontWeight: 600,
            fontSize: '13.5px',
            borderRadius: '999px',
            padding: '4px 16px',
            marginBottom: '18px',
          }}>
            In force since 1 July 2024
          </span>
          <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '38px', fontWeight: 700, margin: '0 0 10px', color: '#ffffff' }}>
            India&apos;s New Criminal Laws
          </h2>
          <p style={{ color: '#c3cbe0', fontSize: '17px', margin: '0 auto 38px', maxWidth: '640px' }}>
            Three colonial-era codes were replaced. Old FIRs and websites may still quote the old numbers, so we help you convert.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '18px', marginBottom: '34px' }}>
            {LAW_SWAP.map((sw, idx) => (
              <div key={idx} style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid #2a3b63',
                borderRadius: '18px',
                padding: '22px',
                textAlign: 'center',
              }}>
                <s style={{ color: '#aab4cc', fontSize: '15px' }}>{sw.oldLaw}</s>
                <span style={{ color: '#c3cbe0', margin: '0 6px' }}>→</span>
                <strong style={{ display: 'block', fontFamily: "'Playfair Display', Georgia, serif", fontSize: '28px', color: 'var(--gold2)', margin: '4px 0' }}>
                  {sw.newLaw}
                </strong>
                <small style={{ color: '#c3cbe0', fontSize: '13.5px' }}>{sw.fullName}</small>
              </div>
            ))}
          </div>

          <Link to="/awareness#changes" className="btn btn-primary" style={{ padding: '15px 28px', fontSize: '15px', borderRadius: '10px' }}>
            Open the Section Converter <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* 8. NEW: Dispute Resolution Ladder */}
      <section style={{ padding: '80px 16px', background: '#ffffff' }}>
        <div className="container" style={{ maxWidth: '1000px' }}>
          <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '38px', fontWeight: 700, textAlign: 'center', margin: '0 0 10px', color: 'var(--navy)' }}>
            Where Do Cases Go?
          </h2>
          <p style={{ textAlign: 'center', color: '#5b6478', fontSize: '17px', margin: '0 auto 44px', maxWidth: '640px' }}>
            Court is not always the first step. Start low, climb only if needed.
          </p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '16px',
            alignItems: 'end',
          }}>
            {LADDER_RUNGS.map((rung, idx) => (
              <div
                key={idx}
                style={{
                  background: rung.dark ? 'var(--navy)' : '#ffffff',
                  color: rung.dark ? '#ffffff' : 'var(--navy)',
                  border: rung.dark ? '1px solid var(--navy)' : '1px solid #e6e8ee',
                  borderTop: '5px solid var(--gold)',
                  borderRadius: '18px',
                  padding: '22px',
                  minHeight: rung.minHeight,
                  boxShadow: '0 3px 12px rgba(15,27,51,0.05)',
                }}
              >
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--gold)', letterSpacing: '0.08em' }}>
                  {rung.step}
                </div>
                <h4 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '19px', fontWeight: 700, margin: '6px 0 12px' }}>
                  {rung.title}
                </h4>
                <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '14px', color: rung.dark ? '#c3cbe0' : '#5b6478', lineHeight: 1.6 }}>
                  {rung.items.map((li, i) => (
                    <li key={i} style={{ marginBottom: '6px' }}>
                      {li.text}
                      {li.bold && (
                        <strong style={{ color: rung.dark ? 'var(--gold2)' : '#d64541' }}>
                          {li.bold}
                        </strong>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. EXISTING: Specialized Guidance Across Indian Legal Spheres (Balanced 3x2 Grid) */}
      <section style={{ padding: '80px 16px', background: '#f1f4f9' }}>
        <div className="container" style={{ maxWidth: '1000px', textAlign: 'center' }}>
          <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '36px', fontWeight: 700, margin: '0 0 10px', color: 'var(--navy)' }}>
            Specialized Guidance Across Indian Legal Spheres
          </h2>
          <p style={{ color: '#5b6478', margin: '0 auto 40px', maxWidth: '640px', fontSize: '16.5px' }}>
            Comprehensive knowledge base calibrated for Indian laws, penalties, and dispute remedies.
          </p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '18px',
            marginBottom: '44px',
          }}>
            {SPECIALIZED_SPHERES.map((sp, idx) => (
              <Link
                key={idx}
                to={`/awareness${sp.hash}`}
                className="card"
                style={{
                  background: '#ffffff',
                  borderRadius: '14px',
                  padding: '26px 16px',
                  textAlign: 'center',
                  fontWeight: 600,
                  fontSize: '15px',
                  color: 'var(--navy)',
                  boxShadow: '0 3px 12px rgba(15,27,51,0.07)',
                  display: 'block',
                }}
              >
                {sp.label}
              </Link>
            ))}
          </div>

          <Link to="/awareness" className="btn btn-navy" style={{ padding: '15px 26px', borderRadius: '10px', fontSize: '15px' }}>
            Read Citizen Rights Handbook <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* 10. NEW: Frequently Asked Questions */}
      <section style={{ padding: '80px 16px', background: '#ffffff' }}>
        <div className="container" style={{ maxWidth: '760px' }}>
          <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '36px', fontWeight: 700, textAlign: 'center', margin: '0 0 10px', color: 'var(--navy)' }}>
            Frequently Asked Questions
          </h2>
          <p style={{ textAlign: 'center', color: '#5b6478', fontSize: '16.5px', margin: '0 auto 40px' }}>
            Quick answers before you start.
          </p>

          <div>
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  style={{
                    border: '1px solid #e6e8ee',
                    borderRadius: '14px',
                    marginBottom: '12px',
                    background: '#ffffff',
                    overflow: 'hidden',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    style={{
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '12px',
                      background: 'none',
                      border: 0,
                      padding: '18px 22px',
                      fontWeight: 600,
                      fontSize: '16.5px',
                      color: 'var(--navy)',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      style={{
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s',
                      }}
                    />
                  </button>
                  {isOpen && (
                    <div style={{ padding: '0 22px 18px', color: '#5b6478', fontSize: '15px', lineHeight: 1.6 }}>
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
