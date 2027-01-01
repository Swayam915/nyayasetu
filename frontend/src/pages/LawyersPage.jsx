import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { Award, Briefcase, Mail, CheckCircle2 } from 'lucide-react';
import CustomSelect from '../components/CustomSelect';

const SPECIALIZATION_OPTIONS = [
  { value: '', label: 'All Specializations' },
  { value: 'Criminal Law', label: 'Criminal Law' },
  { value: 'Family Law', label: 'Family Law' },
  { value: 'Property Law', label: 'Property Law' },
  { value: 'Cyber Law', label: 'Cyber Law' },
  { value: 'Labour Law', label: 'Labour Law' },
  { value: 'Corporate Law', label: 'Corporate Law' },
  { value: 'Consumer Law', label: 'Consumer Law' },
  { value: 'Civil Law', label: 'Civil Law' },
];

const EXPERIENCE_OPTIONS = [
  { value: '', label: 'Any Experience' },
  { value: '5', label: '5+ Years' },
  { value: '10', label: '10+ Years' },
  { value: '15', label: '15+ Years' },
];

export default function LawyersPage() {
  const [lawyers, setLawyers] = useState([]);
  const [specialization, setSpecialization] = useState('');
  const [minExperience, setMinExperience] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    const loadLawyers = async () => {
      setLoading(true);
      const params = new URLSearchParams();
      if (specialization) params.append('specialization', specialization);
      if (minExperience) params.append('minExperience', minExperience);

      try {
        const res = await apiFetch(`/lawyers?${params.toString()}`);
        if (!ignore && res.data?.success) {
          setLawyers(res.data.lawyers || []);
        }
      } catch (err) {
        console.error('Failed to fetch lawyers:', err);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadLawyers();
    return () => {
      ignore = true;
    };
  }, [specialization, minExperience]);

  return (
    <div style={{ padding: '60px 24px', minHeight: '85vh', background: 'var(--cream)' }}>
      <div className="container">
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '36px', color: 'var(--navy)', marginBottom: '8px' }}>
            Verified Legal Advocates Directory
          </h1>
          <p style={{ color: 'var(--text-light)', fontSize: '15px' }}>
            Find certified advocates registered across Bar Councils in India. Filter by practice area and years of experience.
          </p>
        </div>

        {/* Filters Card */}
        <div className="card" style={{ marginBottom: '36px', position: 'relative', zIndex: 20 }}>
          <div style={{
            display: 'flex',
            gap: '16px',
            flexWrap: 'wrap',
            alignItems: 'center'
          }}>
            <div style={{ flex: '1', minWidth: '220px' }}>
              <label
                htmlFor="lawyer-specialization-filter"
                style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-light)', display: 'block', marginBottom: '6px' }}
              >
                Practice Area / Domain
              </label>
              <CustomSelect
                id="lawyer-specialization-filter"
                value={specialization}
                onChange={setSpecialization}
                options={SPECIALIZATION_OPTIONS}
              />
            </div>

            <div style={{ flex: '1', minWidth: '180px' }}>
              <label
                htmlFor="lawyer-experience-filter"
                style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-light)', display: 'block', marginBottom: '6px' }}
              >
                Minimum Practice Experience
              </label>
              <CustomSelect
                id="lawyer-experience-filter"
                value={minExperience}
                onChange={setMinExperience}
                options={EXPERIENCE_OPTIONS}
              />
            </div>
          </div>
        </div>

        {/* Lawyer Cards Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-light)' }}>
            Loading verified advocates...
          </div>
        ) : lawyers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-light)' }}>
            No advocates found matching your filter criteria.
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '24px'
          }}>
            {lawyers.map((lawyer) => (
              <div key={lawyer._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontSize: '18px', color: 'var(--navy)' }}>{lawyer.name}</h3>
                    <div style={{ fontSize: '13px', color: 'var(--gold)', fontWeight: 600, marginTop: '2px' }}>
                      {lawyer.specialization || 'General Legal Practice'}
                    </div>
                  </div>
                  <span className="badge badge-active">
                    <CheckCircle2 size={12} /> Verified
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-light)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Award size={15} color="var(--navy)" />
                    <span>Bar Council ID: <strong>{lawyer.barCouncilId || 'Verified Member'}</strong></span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Briefcase size={15} color="var(--navy)" />
                    <span>Experience: <strong>{lawyer.experience || 0} Years Practice</strong></span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Mail size={15} color="var(--navy)" />
                    <span>{lawyer.email}</span>
                  </div>
                </div>

                <a
                  href={`mailto:${lawyer.email}?subject=NyayaSetu Legal Consultation Request`}
                  className="btn btn-navy"
                  style={{ width: '100%', padding: '10px', marginTop: 'auto', fontSize: '13px' }}
                >
                  Request Legal Consultation
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
