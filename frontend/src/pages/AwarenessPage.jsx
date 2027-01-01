import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import {
  BookOpen,
  Home,
  Laptop,
  Shield,
  Users,
  Briefcase,
  Scale,
  Phone,
  Search,
  ChevronDown,
  X,
  ArrowRight,
} from 'lucide-react';

// ===========================================================================
// CONSTANTS & STATIC DATA (Immutable, external to render lifecycle - OCP)
// ===========================================================================

const VIEWS = [
  { id: 'handbook', label: 'Handbook' },
  { id: 'changes', label: 'New Criminal Laws' },
  { id: 'glossary', label: 'Glossary' },
  { id: 'helplines', label: 'Helplines' },
];

const TOPICS = [
  {
    id: 'property',
    name: 'Property & Tenancy',
    icon: Home,
    desc: 'Eviction, security deposits, ancestral property, registry checks.',
    laws: 'Transfer of Property Act 1882 · Model Tenancy Act 2021 · Registration Act 1908',
    cards: [
      {
        tag: 'Act',
        t: 'Transfer of Property Act, 1882',
        f: 'Governs sale, lease, mortgage and gift of property.',
        b: [
          "Sec 106: a monthly tenancy generally needs 15 days' written notice to end",
          'Lease terms bind both landlord and tenant',
          'Check state rent laws for local variations',
        ],
      },
      {
        tag: 'Act',
        t: 'Model Tenancy Act, 2021',
        f: 'A template law states can adopt for fair tenancy rules.',
        b: [
          'Written agreement to be submitted to the Rent Authority',
          "Residential security deposit capped at 2 months' rent",
          'Eviction only through the Rent Court or Tribunal',
        ],
      },
      {
        tag: 'Right',
        t: 'No arbitrary eviction',
        f: 'A landlord cannot throw you out without due legal process.',
        b: [
          'No forced entry or cutting off water/power',
          'Notice must be given as the law or lease requires',
          'Approach the Rent Authority or civil court if threatened',
        ],
      },
      {
        tag: 'Right',
        t: "Daughters' share in ancestral property",
        f: 'Hindu Succession (Amendment) Act, 2005.',
        b: [
          'Daughters are equal coparceners by birth',
          'Same rights and liabilities as sons',
          'Claim via partition suit if denied',
        ],
      },
      {
        tag: 'Step',
        t: 'Verify before you buy',
        f: 'Registry and title checks protect you from fraud.',
        b: [
          'Check the sale deed and encumbrance certificate',
          'Confirm registration at the Sub-Registrar office',
          'Leases over 11 months must be registered',
        ],
      },
      {
        tag: 'Step',
        t: 'Getting your deposit back',
        f: 'Refund is tied to the lease terms.',
        b: [
          'Read the refund clause in your agreement',
          'Send a written demand with proof of handover',
          'Escalate with a legal notice, then file a claim',
        ],
      },
    ],
  },
  {
    id: 'cyber',
    name: 'Cyber Crime & Online Fraud',
    icon: Laptop,
    desc: 'Reporting online fraud, identity theft and harassment.',
    laws: 'Information Technology Act 2000 · Bharatiya Nyaya Sanhita 2023 · DPDP Act 2023',
    cards: [
      {
        tag: 'Act',
        t: 'Information Technology Act, 2000',
        f: "India's core law on cyber offences and e-records.",
        b: [
          'Sec 66C: identity theft',
          'Sec 66D: cheating by impersonation online',
          'Sec 67: publishing obscene material',
        ],
      },
      {
        tag: 'Step',
        t: 'Report a financial fraud fast',
        f: 'Speed matters: report as soon as it happens.',
        b: [
          'Call the national cyber helpline 1930',
          'File at cybercrime.gov.in',
          'Inform your bank and request a block or hold',
        ],
      },
      {
        tag: 'Step',
        t: 'Preserve evidence',
        f: 'Screenshots and records strengthen your complaint.',
        b: [
          'Save chats, UPI IDs, URLs and transaction IDs',
          'Do not delete the original messages',
          'Note dates and times',
        ],
      },
      {
        tag: 'Act',
        t: 'DPDP Act, 2023',
        f: 'Protects your digital personal data.',
        b: [
          'Consent needed to process your data',
          'Right to correction and erasure',
          'Complaints go to the Data Protection Board',
        ],
      },
      {
        tag: 'Right',
        t: 'Online harassment & morphed images',
        f: 'Stalking and intimate-image abuse are punishable.',
        b: [
          'Report the content to the platform',
          'File a complaint at the cyber cell',
          'Request takedown via official channels',
        ],
      },
    ],
  },
  {
    id: 'consumer',
    name: 'Consumer Protection',
    icon: Shield,
    desc: 'Defective goods, poor service, refunds and unfair practices.',
    laws: 'Consumer Protection Act 2019 · Consumer Protection (E-Commerce) Rules 2020',
    cards: [
      {
        tag: 'Act',
        t: 'Consumer Protection Act, 2019',
        f: 'Replaced the 1986 Act; covers online sales too.',
        b: [
          'Covers defective goods and deficient services',
          'Misleading ads and unfair contracts included',
          'Creates the CCPA regulator',
        ],
      },
      {
        tag: 'Right',
        t: 'Six core consumer rights',
        f: 'Safety, information, choice, hearing, redressal, education.',
        b: [
          'Know the true price, quality and expiry',
          'Be heard in the proper forum',
          'Seek compensation for loss',
        ],
      },
      {
        tag: 'Step',
        t: 'How to file a complaint',
        f: 'You can file online without a lawyer.',
        b: [
          'Send a written notice to the seller first',
          'File on e-Daakhil',
          'Attach bills, photos and correspondence',
        ],
      },
      {
        tag: 'Forum',
        t: 'Which commission?',
        f: 'Based on the value of goods or services paid.',
        b: [
          'District: up to ₹50 lakh',
          'State: ₹50 lakh to ₹2 crore',
          'National: above ₹2 crore',
        ],
      },
      {
        tag: 'Help',
        t: 'National Consumer Helpline',
        f: 'Free pre-litigation help and mediation.',
        b: [
          'Call 1915',
          'Use the NCH app or portal',
          'Many disputes are settled with the company directly',
        ],
      },
    ],
  },
  {
    id: 'family',
    name: 'Family & Matrimonial Law',
    icon: Users,
    desc: 'Marriage, divorce, maintenance and protection from abuse.',
    laws: 'Hindu Marriage Act 1955 · Special Marriage Act 1954 · DV Act 2005',
    cards: [
      {
        tag: 'Act',
        t: 'Hindu Marriage Act, 1955',
        f: 'Rules on marriage, separation and divorce for Hindus.',
        b: [
          'Grounds for divorce listed in the Act',
          'Mutual consent divorce available',
          'Courts can order maintenance',
        ],
      },
      {
        tag: 'Act',
        t: 'Special Marriage Act, 1954',
        f: 'Civil marriage regardless of religion.',
        b: [
          "30 days' public notice before marriage",
          'Used for inter-faith and inter-caste couples',
          'Registered by the Marriage Officer',
        ],
      },
      {
        tag: 'Act',
        t: 'Domestic Violence Act, 2005',
        f: 'Civil protection for women in a domestic relationship.',
        b: [
          'Covers physical, emotional, sexual and economic abuse',
          'Protection, residence and monetary orders',
          'Contact a Protection Officer or helpline 181',
        ],
      },
      {
        tag: 'Right',
        t: 'Right to maintenance',
        f: 'A spouse, child or parent unable to support themselves can claim it.',
        b: [
          'Claim under BNSS Sec 144 (earlier CrPC 125)',
          'Personal laws may add further rights',
          'Interim maintenance can be sought during a case',
        ],
      },
      {
        tag: 'Right',
        t: 'Right to residence',
        f: 'A woman cannot be thrown out of the shared household.',
        b: [
          'Applies even if she does not own it',
          'Court can pass a residence order',
          'Seek immediate relief through the magistrate',
        ],
      },
    ],
  },
  {
    id: 'labour',
    name: 'Employment & Labour Law',
    icon: Briefcase,
    desc: 'Wages, gratuity, provident fund and workplace safety.',
    laws: 'Code on Wages · EPF Act · Payment of Gratuity Act · POSH Act 2013',
    cards: [
      {
        tag: 'Right',
        t: 'Timely and full wages',
        f: 'Employers must pay wages on time with lawful deductions only.',
        b: [
          'Get payslips and a clear salary structure',
          'Minimum wage applies by state and sector',
          'Complain to the Labour Commissioner',
        ],
      },
      {
        tag: 'Act',
        t: 'Payment of Gratuity Act, 1972',
        f: 'A lump sum for long service.',
        b: [
          'Generally after 5 years of continuous service',
          'Formula: based on last salary and years served',
          'Employer must pay within 30 days of claim',
        ],
      },
      {
        tag: 'Scheme',
        t: 'Provident Fund (EPF)',
        f: 'Retirement savings from both employer and employee.',
        b: [
          'Check your balance on the EPFO portal',
          'Keep your UAN active when changing jobs',
          'Report non-deposit to the EPFO office',
        ],
      },
      {
        tag: 'Act',
        t: 'POSH Act, 2013',
        f: 'Prevents sexual harassment at work.',
        b: [
          'Every workplace of 10+ staff needs an Internal Committee',
          'Complaint within 3 months of the incident',
          'Conciliation or inquiry follows',
        ],
      },
      {
        tag: 'Right',
        t: 'Fair termination',
        f: 'Dismissal should follow the contract and the law.',
        b: [
          'Check the notice period in your letter',
          'Ask for full and final settlement',
          'Raise an industrial dispute if needed',
        ],
      },
    ],
  },
  {
    id: 'criminal',
    name: 'Criminal Law & Police Procedures',
    icon: Scale,
    desc: 'FIRs, arrest rights, bail and free legal aid.',
    laws: 'Bharatiya Nagarik Suraksha Sanhita 2023 · Bharatiya Nyaya Sanhita 2023 · Constitution Art. 21 & 22',
    cards: [
      {
        tag: 'Right',
        t: 'Right to file an FIR',
        f: 'Police must register a cognizable offence.',
        b: [
          'Zero FIR can be filed at any police station',
          'You are entitled to a free copy of the FIR',
          'If refused, send it to the Superintendent of Police or approach the Magistrate',
        ],
      },
      {
        tag: 'Right',
        t: 'Rights on arrest',
        f: 'Article 22 and Supreme Court guidelines protect you.',
        b: [
          'Be told the grounds of arrest',
          'Inform a relative or friend',
          'Produced before a magistrate within 24 hours',
        ],
      },
      {
        tag: 'Step',
        t: 'Bail basics',
        f: 'Bailable and non-bailable offences work differently.',
        b: [
          'Bailable: bail is a matter of right',
          'Non-bailable: the court decides',
          'Anticipatory bail can be sought before arrest',
        ],
      },
      {
        tag: 'Help',
        t: 'Free legal aid',
        f: 'Available through Legal Services Authorities.',
        b: [
          'Women, children and low-income persons qualify',
          'Call NALSA helpline 15100',
          'Ask the court to appoint a lawyer',
        ],
      },
      {
        tag: 'Right',
        t: "Women's special safeguards",
        f: 'Added protections during arrest and questioning.',
        b: [
          'Arrest by a woman officer where required',
          "Generally not after sunset and before sunrise without a magistrate's order",
          'Statement recorded at a place of her choice for some offences',
        ],
      },
    ],
  },
];

const HELP_DATA = [
  { n: '112', t: '112', name: 'National Emergency', d: 'Police, fire and ambulance in one number.', g: 'Emergency' },
  { n: '100', t: '100', name: 'Police', d: 'Report a crime or ask for police help.', g: 'Emergency' },
  { n: '108', t: '108', name: 'Ambulance', d: 'Medical emergencies (service varies by state).', g: 'Emergency' },
  { n: '181', t: '181', name: 'Women Helpline', d: 'Support for women facing violence or abuse.', g: 'Women & Child' },
  { n: '1091', t: '1091', name: 'Women in Distress', d: "Police women's helpline.", g: 'Women & Child' },
  { n: '1098', t: '1098', name: 'CHILDLINE', d: 'Help for children in need of care or protection.', g: 'Women & Child' },
  { n: '14567', t: '14567', name: 'Elder Helpline', d: 'Guidance and support for senior citizens.', g: 'Women & Child' },
  { n: '1930', t: '1930', name: 'Cyber Fraud Helpline', d: 'Report online financial fraud quickly. Also cybercrime.gov.in.', g: 'Cyber & Consumer' },
  { n: '1915', t: '1915', name: 'National Consumer Helpline', d: 'Complaints about goods, services and refunds.', g: 'Cyber & Consumer' },
  { n: '1800-11-4000', t: '18001114000', name: 'Consumer Helpline (toll-free)', d: 'Alternate toll-free consumer number.', g: 'Cyber & Consumer' },
  { n: '15100', t: '15100', name: 'NALSA Legal Aid', d: 'Free legal services through Legal Services Authorities.', g: 'Legal aid & support' },
  { n: '14416', t: '14416', name: 'Tele-MANAS', d: 'Free mental health support, in many languages.', g: 'Legal aid & support' },
];

const TOPIC_HELPLINES = {
  property: ['15100', '112'],
  cyber: ['1930', '112'],
  consumer: ['1915', '18001114000'],
  family: ['181', '1091', '1098', '14567'],
  labour: ['15100', '181'],
  criminal: ['112', '100', '15100'],
};

const SWAP_ACTS = [
  {
    key: 'IPC → BNS',
    oldName: 'IPC',
    newName: 'BNS',
    fullName: 'Bharatiya Nyaya Sanhita',
    scope: 'Offences & punishments',
  },
  {
    key: 'CrPC → BNSS',
    oldName: 'CrPC',
    newName: 'BNSS',
    fullName: 'Bharatiya Nagarik Suraksha Sanhita',
    scope: 'Procedure: FIR, arrest, bail',
  },
  {
    key: 'Evidence Act → BSA',
    oldName: 'Evidence Act',
    newName: 'BSA',
    fullName: 'Bharatiya Sakshya Adhiniyam',
    scope: 'Evidence, incl. digital',
  },
];

const SECTION_MAP = {
  'IPC → BNS': [
    ['379', 'Theft', '303(2)'],
    ['420', 'Cheating', '318(4)'],
    ['302', 'Murder', '103(1)'],
    ['307', 'Attempt to murder', '109'],
    ['376', 'Rape', '64'],
    ['498A', 'Cruelty by husband or relatives', '85'],
    ['304B', 'Dowry death', '80'],
    ['354', 'Assault on woman to outrage modesty', '74'],
    ['406', 'Criminal breach of trust', '316'],
    ['506', 'Criminal intimidation', '351'],
  ],
  'CrPC → BNSS': [
    ['154', 'Registering an FIR', '173'],
    ['125', 'Maintenance for wife, children, parents', '144'],
    ['41', 'Arrest by police without warrant', '35'],
    ['437', 'Bail in non-bailable offences', '480'],
    ['438', 'Anticipatory bail', '482'],
    ['167', 'Custody beyond 24 hours', '187'],
    ['164', 'Statement before a magistrate', '183'],
    ['156(3)', 'Magistrate orders investigation', '175(3)'],
  ],
  'Evidence Act → BSA': [
    ['65B', 'Electronic records as evidence', '63'],
    ['24', 'Confession by inducement or threat', '22'],
    ['3', 'Definition of evidence', '2'],
  ],
};

const TERMS_DATA = [
  ['FIR', 'Process', 'First Information Report: the written record police make when told about a cognizable offence.', 'Starts the criminal process. You are entitled to a free copy.'],
  ['Zero FIR', 'Process', 'An FIR that can be filed at any police station, whatever the area of the crime.', 'Police must register it and transfer it, so you are not sent away.'],
  ['Cognizable offence', 'Offence', 'A serious offence where police can arrest and investigate without a court order.', 'Police must register an FIR for it.'],
  ['Non-cognizable offence', 'Offence', "A less serious offence where police need a magistrate's permission to investigate.", 'You may need to approach the magistrate.'],
  ['Bailable offence', 'Bail', 'An offence where bail is a matter of right.', 'The accused must be released on furnishing bail.'],
  ['Non-bailable offence', 'Bail', 'An offence where the court decides whether to grant bail.', 'The court weighs the gravity and the risk of flight.'],
  ['Anticipatory bail', 'Bail', 'Bail sought before arrest, when you fear being arrested.', 'Now under BNSS Sec 482.'],
  ['Coparcener', 'Property', 'A person who gets a right in joint family property by birth.', 'Daughters are coparceners after the 2005 amendment.'],
  ['Injunction', 'Civil', 'A court order telling someone to do or stop doing something.', 'Used to stop illegal eviction or construction.'],
  ['Quashing', 'Procedure', 'A High Court cancelling an FIR or proceeding.', 'Possible when it is baseless or an abuse of process.'],
  ['Affidavit', 'Document', 'A written statement you swear to be true before an authorised officer.', 'False statements can be punished.'],
  ['Summons vs warrant', 'Procedure', 'A summons asks you to appear. A warrant orders your arrest or a search.', 'Know which one you got before responding.'],
];

const TAG_STYLES = {
  Act: { background: 'rgba(201,153,42,0.15)', color: '#9a7618' },
  Right: { background: 'rgba(22,163,74,0.12)', color: '#15803d' },
  Step: { background: 'rgba(2,132,199,0.12)', color: '#0369a1' },
  Forum: { background: 'rgba(124,58,237,0.12)', color: '#6d28d9' },
  Help: { background: 'rgba(239,68,68,0.12)', color: '#b91c1c' },
  Scheme: { background: 'rgba(245,158,11,0.12)', color: '#b45309' },
};

function getTagStyle(tag) {
  return TAG_STYLES[tag] || TAG_STYLES.Act;
}

// ===========================================================================
// SUBCOMPONENT 1: FlashCard (SRP: Flippable card presentation)
// ===========================================================================
const FlashCard = React.memo(function FlashCard({ card, index, totalCards, flipped }) {
  const tagStyle = getTagStyle(card.tag);

  return (
    <div style={{ perspective: '1000px', height: '270px' }}>
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          transition: 'transform 0.5s',
          transformStyle: 'preserve-3d',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* Front face */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            borderRadius: '18px',
            padding: '22px',
            display: 'flex',
            flexDirection: 'column',
            background: '#ffffff',
            border: '1px solid var(--border-light)',
            boxShadow: 'var(--shadow-sm)',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <span
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                background: 'var(--navy)',
                color: 'var(--gold2)',
                fontWeight: 600,
                fontSize: '13px',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              {index + 1}
            </span>
            <span
              style={{
                ...tagStyle,
                fontWeight: 600,
                fontSize: '12px',
                padding: '3px 12px',
                borderRadius: '999px',
              }}
            >
              {card.tag}
            </span>
          </div>
          <h4
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: '19px',
              fontWeight: 700,
              lineHeight: 1.25,
              color: 'var(--navy)',
              margin: '0 0 8px',
            }}
          >
            {card.t}
          </h4>
          <p style={{ margin: 0, color: 'var(--text-light)', fontSize: '14px', lineHeight: 1.55, flex: 1 }}>
            {card.f}
          </p>
          <div style={{ marginTop: 'auto', paddingTop: '10px', fontSize: '12px', color: 'var(--gold)', fontWeight: 500 }}>
            Tap to flip →
          </div>
        </div>

        {/* Back face */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            borderRadius: '18px',
            padding: '22px',
            display: 'flex',
            flexDirection: 'column',
            background: 'var(--navy)',
            color: '#fff',
            transform: 'rotateY(180deg)',
            overflow: 'hidden',
          }}
        >
          <h4
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: '17px',
              fontWeight: 700,
              color: 'var(--gold2)',
              margin: '0 0 14px',
              lineHeight: 1.3,
            }}
          >
            {card.t}
          </h4>
          <ul style={{ margin: 0, paddingLeft: '18px', flex: 1 }}>
            {card.b.map((point, i) => (
              <li key={i} style={{ marginBottom: '8px', fontSize: '13.5px', lineHeight: 1.5, color: '#d1dae8' }}>
                {point}
              </li>
            ))}
          </ul>
          <div style={{ marginTop: 'auto', paddingTop: '10px', fontSize: '12px', color: '#7a8ca8', fontWeight: 500 }}>
            Card {index + 1} of {totalCards}
          </div>
        </div>
      </div>
    </div>
  );
});

// ===========================================================================
// SUBCOMPONENT 2: HandbookView (SRP: Indian Legal Rights Handbook View)
// ===========================================================================
function HandbookView({ activeTopicIndex, onSelectTopic }) {
  const [flippedCards, setFlippedCards] = useState({});
  const topic = TOPICS[activeTopicIndex] || TOPICS[0];
  const TopicIcon = topic.icon;

  useEffect(() => {
    setFlippedCards({});
  }, [activeTopicIndex]);

  const topicHelplines = useMemo(() => {
    const list = TOPIC_HELPLINES[topic.id] || [];
    return list.map((telNum) => HELP_DATA.find((h) => h.t === telNum)).filter(Boolean);
  }, [topic.id]);

  const handleCardFlip = useCallback((cardIndex) => {
    setFlippedCards((prev) => ({ ...prev, [cardIndex]: !prev[cardIndex] }));
  }, []);

  const handleFlipAll = useCallback(() => {
    const allFlipped = topic.cards.every((_, i) => flippedCards[i]);
    if (allFlipped) {
      setFlippedCards({});
    } else {
      const all = {};
      topic.cards.forEach((_, i) => { all[i] = true; });
      setFlippedCards(all);
    }
  }, [topic.cards, flippedCards]);

  const handleReset = useCallback(() => {
    setFlippedCards({});
  }, []);

  const allFlipped = topic.cards.every((_, i) => flippedCards[i]);

  return (
    <div>
      {/* Hero header */}
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 18px',
            background: 'var(--gold-soft)',
            borderRadius: '999px',
            color: 'var(--gold)',
            fontSize: '13px',
            fontWeight: 600,
            marginBottom: '16px',
          }}
        >
          <BookOpen size={15} />
          Citizen Legal Literacy
        </div>
        <h1
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: '44px',
            color: 'var(--navy)',
            marginBottom: '10px',
            lineHeight: 1.15,
          }}
        >
          Indian Legal Rights Handbook
        </h1>
        <p style={{ color: 'var(--text-light)', fontSize: '16px', maxWidth: '680px', margin: '0 auto' }}>
          Empower yourself with key statutory protections, reporting channels, and judicial remedies under Indian law.
        </p>
      </div>

      {/* Category Tabs */}
      <div
        role="tablist"
        aria-label="Legal categories"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          gap: '12px',
          marginBottom: '34px',
        }}
      >
        {TOPICS.map((t, i) => {
          const Icon = t.icon;
          const active = i === activeTopicIndex;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              onClick={() => {
                setFlippedCards({});
                onSelectTopic(i);
              }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '10px',
                padding: '16px 8px',
                minHeight: '94px',
                background: active ? 'var(--navy)' : '#ffffff',
                color: active ? 'var(--gold)' : 'var(--navy)',
                border: active ? '2px solid #3b6ef5' : '1px solid var(--border-light)',
                borderRadius: '14px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '13px',
                lineHeight: 1.25,
                textAlign: 'center',
                boxShadow: active ? '0 0 0 2px #3b6ef5' : 'var(--shadow-sm)',
                transition: 'all 0.2s ease',
              }}
            >
              <Icon size={22} />
              <span>{t.name}</span>
            </button>
          );
        })}
      </div>

      {/* Main Panel */}
      <div
        className="card"
        style={{
          borderRadius: '28px',
          padding: '40px',
          boxShadow: 'var(--shadow-md)',
          background: '#ffffff',
          border: '1px solid var(--border-light)',
        }}
      >
        {/* Panel header */}
        <div style={{ display: 'flex', gap: '18px', alignItems: 'center', marginBottom: '24px' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '16px',
              background: 'var(--gold-soft)',
              color: 'var(--gold)',
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
            }}
          >
            <TopicIcon size={30} />
          </div>
          <div>
            <h2
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: '32px',
                fontWeight: 700,
                color: 'var(--navy)',
                margin: 0,
                lineHeight: 1.2,
              }}
            >
              {topic.name}
            </h2>
            <p style={{ margin: '4px 0 0', color: 'var(--text-light)', fontSize: '14px' }}>{topic.desc}</p>
          </div>
        </div>

        {/* Governing statutes */}
        <div
          style={{
            background: 'var(--cream)',
            borderLeft: '4px solid var(--gold)',
            borderRadius: '6px 14px 14px 6px',
            padding: '16px 24px',
            marginBottom: '16px',
          }}
        >
          <strong
            style={{
              display: 'block',
              fontSize: '13px',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              color: 'var(--navy)',
              marginBottom: '4px',
            }}
          >
            Governing Statutes &amp; Acts:
          </strong>
          <span style={{ color: 'var(--text-light)', fontSize: '14px' }}>{topic.laws}</span>
        </div>

        {/* Topic helplines row */}
        {topicHelplines.length > 0 && (
          <div
            style={{
              display: 'flex',
              gap: '10px',
              alignItems: 'center',
              flexWrap: 'wrap',
              background: '#fdf3f1',
              border: '1px solid #f3d3cd',
              borderRadius: '14px',
              padding: '12px 18px',
              marginBottom: '30px',
            }}
          >
            <span style={{ fontWeight: 600, color: 'var(--red, #c0392b)', display: 'flex', gap: '6px', alignItems: 'center', fontSize: '14px' }}>
              <Phone size={16} /> Helplines for this topic:
            </span>
            {topicHelplines.map((h) => (
              <span
                key={h.t}
                style={{
                  display: 'inline-flex',
                  gap: '6px',
                  alignItems: 'center',
                  background: '#ffffff',
                  border: '1px solid #f3d3cd',
                  borderRadius: '999px',
                  padding: '4px 14px',
                  fontSize: '13.5px',
                  color: 'var(--navy)',
                  fontWeight: 500,
                }}
              >
                <strong style={{ color: 'var(--red, #c0392b)' }}>{h.n}</strong> {h.name}
              </span>
            ))}
          </div>
        )}

        {/* Section title & count */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap', marginBottom: '16px' }}>
          <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '24px', fontWeight: 700, margin: 0, color: 'var(--navy)' }}>
            Essential Rights &amp; Practical Steps:
          </h3>
          <span style={{ color: 'var(--text-light)', fontSize: '14px' }}>
            {topic.cards.length} cards · tap to flip
          </span>
        </div>

        {/* Flashcard grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
            gap: '18px',
          }}
        >
          {topic.cards.map((card, i) => (
            <button
              key={`${topic.id}-${i}`}
              onClick={() => handleCardFlip(i)}
              aria-label={`Flip card: ${card.t}`}
              style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', textAlign: 'left', outline: 'none' }}
            >
              <FlashCard card={card} index={i} totalCards={topic.cards.length} flipped={!!flippedCards[i]} />
            </button>
          ))}
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '28px' }}>
          <button
            onClick={handleFlipAll}
            style={{
              background: 'var(--navy)',
              color: 'var(--gold2)',
              border: '1px solid var(--navy)',
              borderRadius: '10px',
              padding: '10px 24px',
              fontFamily: 'inherit',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'opacity 0.2s',
            }}
          >
            {allFlipped ? 'Unflip all cards' : 'Flip all cards'}
          </button>
          <button
            onClick={handleReset}
            style={{
              background: '#ffffff',
              color: 'var(--navy)',
              border: '1px solid var(--border-light)',
              borderRadius: '10px',
              padding: '10px 24px',
              fontFamily: 'inherit',
              fontWeight: 500,
              fontSize: '14px',
              cursor: 'pointer',
            }}
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

// ===========================================================================
// SUBCOMPONENT 3: ChangesView (SRP: New Criminal Laws Old vs New Converter)
// ===========================================================================
function ChangesView() {
  const [activeTabKey, setActiveTabKey] = useState('IPC → BNS');
  const [searchQuery, setSearchQuery] = useState('');

  const currentRows = SECTION_MAP[activeTabKey] || [];

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return currentRows;
    return currentRows.filter(([oldSec, topic, newSec]) => {
      const fullText = `${oldSec} ${topic} ${newSec}`.toLowerCase();
      return fullText.includes(q);
    });
  }, [currentRows, searchQuery]);

  return (
    <div>
      {/* View Header */}
      <div style={{ textAlign: 'center', margin: '6px 0 24px' }}>
        <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '36px', fontWeight: 700, margin: '0 0 6px', color: 'var(--navy)' }}>
          New Criminal Laws: Old vs New
        </h2>
        <p style={{ color: 'var(--text-light)', margin: '0 auto', maxWidth: '640px', fontSize: '16px' }}>
          India replaced three colonial-era codes. Pick one, then search for the old section number.
        </p>
      </div>

      {/* Banner */}
      <div
        style={{
          background: 'var(--navy)',
          color: '#ffffff',
          borderRadius: '22px',
          padding: '20px 26px',
          display: 'flex',
          gap: '24px',
          alignItems: 'center',
          flexWrap: 'wrap',
          marginBottom: '22px',
        }}
      >
        <div
          style={{
            background: 'var(--gold)',
            color: 'var(--navy)',
            borderRadius: '14px',
            padding: '10px 18px',
            textAlign: 'center',
            fontWeight: 600,
            lineHeight: 1.2,
          }}
        >
          <small style={{ fontSize: '12px', display: 'block', textTransform: 'uppercase' }}>In force since</small>
          <strong style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '24px', fontWeight: 700, display: 'block' }}>
            1 July 2024
          </strong>
        </div>
        <div style={{ flex: 1, minWidth: '240px' }}>
          <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '21px', fontWeight: 700, color: 'var(--gold2)', margin: '0 0 4px' }}>
            Same offences, new section numbers
          </h3>
          <p style={{ margin: 0, color: '#d5dbe8', fontSize: '14.5px', lineHeight: 1.5 }}>
            FIRs and court papers now use the new numbers, but older cases, documents and websites may still quote IPC or CrPC.
          </p>
        </div>
      </div>

      {/* 3 Switcher Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '14px',
          marginBottom: '22px',
        }}
      >
        {SWAP_ACTS.map((act) => {
          const selected = act.key === activeTabKey;
          return (
            <button
              key={act.key}
              onClick={() => setActiveTabKey(act.key)}
              aria-selected={selected}
              style={{
                background: selected ? 'var(--navy)' : '#ffffff',
                color: selected ? '#ffffff' : 'var(--navy)',
                border: selected ? '2px solid #3b6ef5' : '1px solid var(--border-light)',
                boxShadow: selected ? '0 0 0 2px #3b6ef5' : 'var(--shadow-sm)',
                borderRadius: '16px',
                padding: '16px',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              <s style={{ color: selected ? '#aab4cc' : 'var(--text-light)', fontSize: '14px' }}>{act.oldName}</s>
              <span style={{ margin: '0 6px', color: selected ? 'var(--gold2)' : 'var(--gold)' }}>→</span>
              <strong
                style={{
                  display: 'inline-block',
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: '18px',
                  fontWeight: 700,
                  color: selected ? 'var(--gold2)' : 'var(--navy)',
                }}
              >
                {act.newName}
              </strong>
              <small style={{ display: 'block', color: selected ? '#d5dbe8' : 'var(--text-light)', marginTop: '4px', fontSize: '12px' }}>
                {act.fullName}
                <br />
                {act.scope}
              </small>
            </button>
          );
        })}
      </div>

      {/* Comparison Table Panel */}
      <div
        className="card"
        style={{
          borderRadius: '24px',
          padding: '30px',
          background: '#ffffff',
          border: '1px solid var(--border-light)',
          boxShadow: 'var(--shadow-md)',
          marginBottom: '24px',
        }}
      >
        {/* Search input */}
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            border: '1px solid var(--border-light)',
            background: 'var(--cream)',
            borderRadius: '12px',
            padding: '10px 14px',
            marginBottom: '18px',
            color: 'var(--text-light)',
            cursor: 'text',
          }}
        >
          <Search size={18} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by section number or topic, e.g. 420 or bail"
            style={{
              border: 0,
              background: 'none',
              flex: 1,
              fontFamily: 'inherit',
              outline: 0,
              color: 'var(--navy)',
              fontSize: '14.5px',
            }}
          />
        </label>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '15px' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', fontSize: '13px', color: 'var(--text-light)', fontWeight: 600, padding: '10px 14px', borderBottom: '2px solid var(--border-light)' }}>
                  Old section
                </th>
                <th style={{ textAlign: 'left', fontSize: '13px', color: 'var(--text-light)', fontWeight: 600, padding: '10px 14px', borderBottom: '2px solid var(--border-light)' }}>
                  Covers
                </th>
                <th style={{ width: '40px', borderBottom: '2px solid var(--border-light)' }}></th>
                <th style={{ textAlign: 'left', fontSize: '13px', color: 'var(--text-light)', fontWeight: 600, padding: '10px 14px', borderBottom: '2px solid var(--border-light)' }}>
                  New section
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map(([oldSec, desc, newSec], idx) => {
                const oldPrefix = activeTabKey.split(' ')[0];
                const newPrefix = activeTabKey.split('→ ')[1];
                return (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '12px 14px', fontWeight: 600, color: 'var(--red, #c0392b)', whiteSpace: 'nowrap' }}>
                      {oldPrefix} {oldSec}
                    </td>
                    <td style={{ padding: '12px 14px', color: 'var(--text)' }}>
                      {desc}
                    </td>
                    <td style={{ padding: '12px 4px', color: 'var(--text-light)', textAlign: 'center' }}>
                      →
                    </td>
                    <td style={{ padding: '12px 14px', fontWeight: 600, color: 'var(--green, #1d7a46)', whiteSpace: 'nowrap' }}>
                      {newPrefix} {newSec}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredRows.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text-light)', padding: '30px 16px', fontSize: '14.5px' }}>
            No match. Try a different number or keyword.
          </div>
        )}
      </div>
    </div>
  );
}

// ===========================================================================
// SUBCOMPONENT 4: GlossaryView (SRP: Legal Dictionary with A-Z + Accordion)
// ===========================================================================
function GlossaryView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLetter, setSelectedLetter] = useState('');
  const [openItems, setOpenItems] = useState({});

  const availableLetters = useMemo(() => {
    return new Set(TERMS_DATA.map((t) => t[0][0].toUpperCase()));
  }, []);

  const alphabet = useMemo(() => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), []);

  const toggleAccordion = useCallback((index) => {
    setOpenItems((prev) => ({ ...prev, [index]: !prev[index] }));
  }, []);

  const filteredTerms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TERMS_DATA.filter(([term, , meaning]) => {
      const firstLetter = term[0].toUpperCase();
      const matchesLetter = !selectedLetter || firstLetter === selectedLetter;
      const matchesSearch = !q || (term + ' ' + meaning).toLowerCase().includes(q);
      return matchesLetter && matchesSearch;
    });
  }, [searchQuery, selectedLetter]);

  return (
    <div>
      {/* Header */}
      <div style={{ textAlign: 'center', margin: '6px 0 24px' }}>
        <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '36px', fontWeight: 700, margin: '0 0 6px', color: 'var(--navy)' }}>
          Legal Glossary
        </h2>
        <p style={{ color: 'var(--text-light)', margin: '0 auto', maxWidth: '640px', fontSize: '16px' }}>
          Plain-language meanings of terms you will hear at the police station and in court.
        </p>
      </div>

      <div
        className="card"
        style={{
          borderRadius: '24px',
          padding: '30px',
          background: '#ffffff',
          border: '1px solid var(--border-light)',
          boxShadow: 'var(--shadow-md)',
          marginBottom: '24px',
        }}
      >
        {/* Search */}
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            border: '1px solid var(--border-light)',
            background: 'var(--cream)',
            borderRadius: '12px',
            padding: '10px 14px',
            marginBottom: '16px',
            color: 'var(--text-light)',
            cursor: 'text',
          }}
        >
          <Search size={18} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search a term, e.g. FIR"
            style={{
              border: 0,
              background: 'none',
              flex: 1,
              fontFamily: 'inherit',
              outline: 0,
              color: 'var(--navy)',
              fontSize: '14.5px',
            }}
          />
        </label>

        {/* A-Z letter filters */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '18px' }}>
          {alphabet.map((letter) => {
            const hasTerms = availableLetters.has(letter);
            const isActive = selectedLetter === letter;
            return (
              <button
                key={letter}
                disabled={!hasTerms}
                onClick={() => setSelectedLetter((prev) => (prev === letter ? '' : letter))}
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-light)',
                  background: isActive ? 'var(--navy)' : hasTerms ? '#ffffff' : 'var(--cream)',
                  color: isActive ? 'var(--gold2)' : hasTerms ? 'var(--navy)' : 'var(--text-light)',
                  cursor: hasTerms ? 'pointer' : 'default',
                  fontWeight: 600,
                  fontSize: '13px',
                  opacity: hasTerms ? 1 : 0.35,
                  transition: 'all 0.15s',
                }}
              >
                {letter}
              </button>
            );
          })}
        </div>

        {/* Terms list */}
        <div>
          {filteredTerms.map(([term, tag, meaning, whyMatters], i) => {
            const isOpen = !!openItems[i];
            return (
              <div
                key={i}
                style={{
                  border: '1px solid var(--border-light)',
                  borderRadius: '14px',
                  marginBottom: '10px',
                  background: '#ffffff',
                  overflow: 'hidden',
                  transition: 'border-color 0.2s',
                }}
              >
                <button
                  onClick={() => toggleAccordion(i)}
                  aria-expanded={isOpen}
                  style={{
                    width: '100%',
                    background: 'none',
                    border: 0,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    padding: '14px 18px',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      background: 'var(--gold-soft)',
                      color: '#9a7618',
                      fontFamily: "'Playfair Display', Georgia, serif",
                      fontWeight: 700,
                      fontSize: '15px',
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {term[0]}
                  </span>
                  <strong
                    style={{
                      flex: 1,
                      fontFamily: "'Playfair Display', Georgia, serif",
                      fontSize: '17px',
                      color: 'var(--navy)',
                    }}
                  >
                    {term}
                  </strong>
                  <span
                    style={{
                      fontSize: '12.5px',
                      background: 'var(--cream)',
                      borderRadius: '999px',
                      padding: '3px 12px',
                      color: 'var(--text-light)',
                      fontWeight: 500,
                    }}
                  >
                    {tag}
                  </span>
                  <ChevronDown
                    size={18}
                    style={{
                      color: 'var(--text-light)',
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.25s',
                    }}
                  />
                </button>

                {isOpen && (
                  <div
                    style={{
                      padding: '0 18px 16px 64px',
                      color: 'var(--text-light)',
                      fontSize: '14.5px',
                      lineHeight: 1.6,
                      borderTop: '1px dashed var(--border-light)',
                      paddingTop: '12px',
                    }}
                  >
                    <p style={{ margin: '0 0 6px' }}>
                      <strong style={{ color: 'var(--navy)' }}>Meaning:</strong> {meaning}
                    </p>
                    <p style={{ margin: 0 }}>
                      <strong style={{ color: 'var(--navy)' }}>Why it matters:</strong> {whyMatters}
                    </p>
                  </div>
                )}
              </div>
            );
          })}

          {filteredTerms.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--text-light)', padding: '30px 16px', fontSize: '14.5px' }}>
              No term found. Try another letter or search keyword.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ===========================================================================
// SUBCOMPONENT 5: HelplinesView (SRP: Full National Directory)
// ===========================================================================
function HelplinesView() {
  const [selectedGroup, setSelectedGroup] = useState('All');

  const groups = useMemo(() => {
    return ['All', ...new Set(HELP_DATA.map((h) => h.g))];
  }, []);

  const filteredHelplines = useMemo(() => {
    if (selectedGroup === 'All') return HELP_DATA;
    return HELP_DATA.filter((h) => h.g === selectedGroup);
  }, [selectedGroup]);

  return (
    <div
      style={{
        background: 'var(--navy)',
        borderRadius: '28px',
        padding: '40px 36px',
        color: '#ffffff',
      }}
    >
      <h2
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: '34px',
          fontWeight: 700,
          margin: '0 0 6px',
          textAlign: 'center',
          color: '#ffffff',
        }}
      >
        Helplines &amp; Quick Contacts
      </h2>
      <p style={{ textAlign: 'center', color: '#c3cbe0', margin: '0 auto 22px', maxWidth: '640px', fontSize: '15.5px' }}>
        Free national numbers. If you are in immediate danger, call 112 first.
      </p>

      {/* Filter pills */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '22px' }}>
        {groups.map((g) => {
          const isSelected = g === selectedGroup;
          return (
            <button
              key={g}
              onClick={() => setSelectedGroup(g)}
              style={{
                border: '1px solid #34456b',
                background: isSelected ? 'var(--gold)' : 'transparent',
                color: isSelected ? 'var(--navy)' : '#ffffff',
                borderRadius: '999px',
                padding: '8px 18px',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {g}
            </button>
          );
        })}
      </div>

      {/* Helpline cards grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
          gap: '16px',
          marginTop: '20px',
        }}
      >
        {filteredHelplines.map((h) => (
          <div
            key={h.t}
            style={{
              background: '#16264a',
              border: '1px solid #2a3b63',
              borderRadius: '16px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '28px', fontWeight: 700, color: 'var(--gold2)' }}>
              {h.n}
            </div>
            <strong style={{ fontWeight: 600, fontSize: '15px', color: '#ffffff' }}>{h.name}</strong>
            <small style={{ color: '#aab4cc', fontSize: '12.5px', lineHeight: 1.45, flex: 1 }}>{h.d}</small>
          </div>
        ))}
      </div>

      <p style={{ margin: '26px 0 0', fontSize: '13px', color: '#9aa6bf', textAlign: 'center' }}>
        Numbers are national and may change; some states run their own lines. Verify on the official portal before relying on them.
      </p>
    </div>
  );
}

// ===========================================================================
// SUBCOMPONENT 6: EmergencyDrawer (SRP: Slide-over Emergency Contact Drawer)
// ===========================================================================
function EmergencyDrawer({ isOpen, onClose, onViewAll }) {
  const topHelplines = useMemo(() => {
    const topNumbers = ['112', '1930', '181', '1098', '15100'];
    return topNumbers.map((num) => HELP_DATA.find((h) => h.t === num)).filter(Boolean);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop overlay */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 27, 51, 0.45)',
          zIndex: 9998,
          backdropFilter: 'blur(3px)',
        }}
      />

      {/* Slide-over Drawer */}
      <aside
        role="dialog"
        aria-label="Emergency Helplines"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: '340px',
          maxWidth: '100vw',
          background: '#ffffff',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-10px 0 30px rgba(15, 27, 51, 0.25)',
        }}
      >
        {/* Drawer header */}
        <header
          style={{
            background: 'var(--red, #c0392b)',
            color: '#ffffff',
            padding: '18px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <strong style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '20px', fontWeight: 700 }}>
            Emergency Helplines
          </strong>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{
              background: 'none',
              border: 0,
              color: '#ffffff',
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <X size={22} />
          </button>
        </header>

        {/* Drawer body */}
        <div style={{ padding: '14px 18px', overflowY: 'auto', flex: 1 }}>
          {topHelplines.map((h) => (
            <a
              key={h.t}
              href={`tel:${h.t}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                border: '1px solid var(--border-light)',
                borderRadius: '14px',
                padding: '12px 14px',
                marginBottom: '10px',
                textDecoration: 'none',
                color: 'var(--navy)',
                transition: 'background 0.2s',
              }}
            >
              <span
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: '22px',
                  fontWeight: 700,
                  color: 'var(--red, #c0392b)',
                  minWidth: '60px',
                }}
              >
                {h.n}
              </span>
              <span style={{ flex: 1, fontSize: '14px', fontWeight: 500 }}>{h.name}</span>
              <Phone size={18} style={{ color: 'var(--green, #1d7a46)' }} />
            </a>
          ))}
        </div>

        {/* Drawer footer */}
        <div style={{ padding: '14px 18px', borderTop: '1px solid var(--border-light)' }}>
          <button
            onClick={() => {
              onClose();
              onViewAll();
            }}
            style={{
              width: '100%',
              background: 'var(--navy)',
              color: 'var(--gold2)',
              border: 0,
              borderRadius: '10px',
              padding: '12px',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            View all helplines <ArrowRight size={16} />
          </button>
        </div>
      </aside>
    </>
  );
}

// ===========================================================================
// MAIN COMPONENT: AwarenessPage
// ===========================================================================
export default function AwarenessPage() {
  const location = useLocation();
  const [activeView, setActiveView] = useState('handbook');
  const [activeTopicIndex, setActiveTopicIndex] = useState(0);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Synchronize ?topic=<id> query param against allowlisted TOPICS ids
  useEffect(() => {
    const topicParam = new URLSearchParams(location.search).get('topic')?.trim().toLowerCase();
    if (!topicParam) return;
    const matchedIndex = TOPICS.findIndex((t) => t.id === topicParam);
    if (matchedIndex !== -1) {
      setActiveTopicIndex(matchedIndex);
      const hash = location.hash.replace('#', '').toLowerCase();
      if (!hash || hash === 'handbook') {
        setActiveView('handbook');
      }
    }
  }, [location.search, location.hash]);

  // Synchronize hash in URL for direct bookmarks (#handbook, #changes, #glossary, #helplines)
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      if (VIEWS.some((v) => v.id === hash)) {
        setActiveView(hash);
      }
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [location.hash]);

  const switchView = useCallback((viewId) => {
    setActiveView(viewId);
    window.location.hash = viewId;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div style={{ minHeight: '85vh', background: 'var(--cream)', paddingBottom: '60px' }}>
      {/* Sticky Subnav Bar */}
      <div
        style={{
          position: 'sticky',
          top: '70px',
          zIndex: 90,
          background: 'rgba(248, 249, 251, 0.98)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid var(--border-light)',
          padding: '10px 32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        {/* Left balance spacer (matches right actions width for true viewport center) */}
        <div style={{ flex: '1 1 0', display: 'flex', alignItems: 'center' }} />

        {/* Center: Subnav 4-view tabs — aligned directly below the main navigation */}
        <div
          role="tablist"
          aria-label="Awareness sections"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            overflowX: 'auto',
          }}
        >
          {VIEWS.map((v) => {
            const isSelected = v.id === activeView;
            return (
              <button
                key={v.id}
                role="tab"
                aria-selected={isSelected}
                onClick={() => switchView(v.id)}
                style={{
                  border: 0,
                  background: isSelected ? 'var(--navy)' : 'transparent',
                  color: isSelected ? 'var(--gold2)' : 'var(--text-light)',
                  padding: '8px 20px',
                  borderRadius: '999px',
                  fontWeight: 600,
                  fontSize: '14.5px',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s ease',
                  boxShadow: isSelected ? '0 2px 8px rgba(15, 27, 51, 0.15)' : 'none',
                }}
              >
                {v.label}
              </button>
            );
          })}
        </div>

        {/* Right side: Quick Helplines Drawer Button */}
        <div style={{ flex: '1 1 0', display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <button
            onClick={() => setIsDrawerOpen(true)}
            aria-haspopup="dialog"
            style={{
              display: 'inline-flex',
              gap: '6px',
              alignItems: 'center',
              background: '#fdf3f1',
              color: 'var(--red, #c0392b)',
              border: '1px solid #f3d3cd',
              fontWeight: 600,
              fontSize: '13.5px',
              padding: '8px 16px',
              borderRadius: '10px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              boxShadow: '0 1px 3px rgba(192,57,43,0.08)',
              transition: 'background 0.2s',
            }}
          >
            <Phone size={15} />
            <span>Emergency Helplines</span>
          </button>
        </div>
      </div>

      {/* Main Container */}
      <main className="container" style={{ maxWidth: '1000px', marginTop: '30px' }}>
        {activeView === 'handbook' && (
          <HandbookView activeTopicIndex={activeTopicIndex} onSelectTopic={setActiveTopicIndex} />
        )}

        {activeView === 'changes' && <ChangesView />}

        {activeView === 'glossary' && <GlossaryView />}

        {activeView === 'helplines' && <HelplinesView />}

        {/* Disclaimer */}
        <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-light)', marginTop: '32px' }}>
          Sample content for legal literacy. General information only — not legal advice. Consult a qualified advocate for your specific matter.
        </p>
      </main>

      {/* Emergency Drawer */}
      <EmergencyDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onViewAll={() => switchView('helplines')}
      />
    </div>
  );
}
