import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Scale, ShieldAlert, CheckCircle, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [role, setRole] = useState('user'); // 'user' | 'lawyer' | 'admin'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    specialization: '',
    barCouncilId: '',
    experience: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, register, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        const payload = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role,
          ...(role === 'lawyer' ? {
            specialization: formData.specialization,
            barCouncilId: formData.barCouncilId,
            experience: Number(formData.experience) || 0
          } : {})
        };
        const res = await register(payload);
        if (res.success) {
          navigate(getDashboardPath(role));
        } else {
          setError(res.message || 'Registration failed.');
        }
      } else {
        const res = await login(formData.email, formData.password, role);
        if (res.success) {
          navigate(getDashboardPath(role));
        } else {
          setError(res.message || 'Login failed. Please check credentials and selected role.');
        }
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '80vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy2) 100%)'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '460px',
        background: 'rgba(255, 255, 255, 0.04)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(201, 153, 42, 0.25)',
        borderRadius: 'var(--radius-lg)',
        padding: '36px 32px',
        color: '#fff',
        boxShadow: '0 24px 60px rgba(0,0,0,0.45)'
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{
            width: '46px',
            height: '46px',
            background: 'linear-gradient(135deg, var(--gold), #b3821a)',
            borderRadius: '12px',
            display: 'grid',
            placeItems: 'center',
            color: 'var(--navy)',
            margin: '0 auto 12px',
            boxShadow: '0 4px 12px rgba(201,153,42,0.3)'
          }}>
            <Scale size={26} strokeWidth={2.4} />
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: 700, fontFamily: 'Playfair Display' }}>
            {isRegister ? 'Create Account' : 'Welcome Back'}
          </h2>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', marginTop: '4px' }}>
            {isRegister ? 'Register your profile on NyayaSetu' : 'Select your role and sign in to continue'}
          </p>
        </div>

        {/* Mode switcher tabs */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          background: 'rgba(255,255,255,0.06)',
          borderRadius: 'var(--radius-sm)',
          padding: '4px',
          marginBottom: '20px'
        }}>
          <button
            type="button"
            onClick={() => { setIsRegister(false); setError(''); }}
            style={{
              padding: '8px',
              border: 'none',
              background: !isRegister ? 'var(--gold)' : 'transparent',
              color: !isRegister ? 'var(--navy)' : 'rgba(255,255,255,0.7)',
              fontWeight: 600,
              fontSize: '13px',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setIsRegister(true); setError(''); }}
            style={{
              padding: '8px',
              border: 'none',
              background: isRegister ? 'var(--gold)' : 'transparent',
              color: isRegister ? 'var(--navy)' : 'rgba(255,255,255,0.7)',
              fontWeight: 600,
              fontSize: '13px',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            Create Account
          </button>
        </div>

        {/* Role Selector */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: '8px' }}>
            Sign In As:
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
            {[
              { id: 'user', label: 'Citizen' },
              { id: 'lawyer', label: 'Lawyer' },
              { id: 'admin', label: 'Admin' }
            ].map(r => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRole(r.id)}
                style={{
                  padding: '8px 4px',
                  borderRadius: '6px',
                  border: role === r.id ? '1.5px solid var(--gold2)' : '1px solid rgba(255,255,255,0.15)',
                  background: role === r.id ? 'rgba(201,153,42,0.2)' : 'rgba(255,255,255,0.03)',
                  color: role === r.id ? 'var(--gold2)' : 'rgba(255,255,255,0.75)',
                  fontWeight: role === r.id ? 600 : 400,
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* Error notification */}
        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            borderRadius: 'var(--radius-sm)',
            padding: '10px 14px',
            fontSize: '13px',
            color: '#fca5a5',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <ShieldAlert size={16} flexShrink={0} />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {isRegister && (
            <div>
              <label style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: '4px' }}>
                Full Name
              </label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Ramesh Kumar"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  background: 'rgba(255,255,255,0.07)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: '6px',
                  color: '#fff',
                  fontSize: '13px',
                  outline: 'none'
                }}
              />
            </div>
          )}

          <div>
            <label style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: '4px' }}>
              Email Address
            </label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="name@example.com"
              style={{
                width: '100%',
                padding: '10px 12px',
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: '6px',
                color: '#fff',
                fontSize: '13px',
                outline: 'none'
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: '4px' }}>
              Password
            </label>
            <input
              type="password"
              name="password"
              required
              minLength={6}
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              style={{
                width: '100%',
                padding: '10px 12px',
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: '6px',
                color: '#fff',
                fontSize: '13px',
                outline: 'none'
              }}
            />
          </div>

          {/* Lawyer Registration Extra Fields */}
          {isRegister && role === 'lawyer' && (
            <>
              <div>
                <label style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: '4px' }}>
                  Legal Specialization
                </label>
                <input
                  type="text"
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleChange}
                  placeholder="e.g. Criminal Law, Property Law"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    background: 'rgba(255,255,255,0.07)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '6px',
                    color: '#fff',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: '4px' }}>
                    Bar Council ID
                  </label>
                  <input
                    type="text"
                    name="barCouncilId"
                    value={formData.barCouncilId}
                    onChange={handleChange}
                    placeholder="MAH/1234/2015"
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      background: 'rgba(255,255,255,0.07)',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: '6px',
                      color: '#fff',
                      fontSize: '13px',
                      outline: 'none'
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: '4px' }}>
                    Years Experience
                  </label>
                  <input
                    type="number"
                    name="experience"
                    value={formData.experience}
                    onChange={handleChange}
                    placeholder="e.g. 8"
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      background: 'rgba(255,255,255,0.07)',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: '6px',
                      color: '#fff',
                      fontSize: '13px',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px', marginTop: '10px', fontSize: '14px' }}
          >
            {loading ? 'Authenticating...' : isRegister ? 'Complete Registration' : `Sign In as ${role.toUpperCase()}`}
          </button>
        </form>
      </div>
    </div>
  );
}
