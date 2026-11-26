import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Scale, User, LogOut, LayoutDashboard } from 'lucide-react';

export default function Navbar() {
  const { isAuthenticated, user, logout, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{
      background: 'var(--navy)',
      padding: '16px 32px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      {/* Brand */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          width: '38px',
          height: '38px',
          background: 'linear-gradient(135deg, var(--gold), #b3821a)',
          borderRadius: '10px',
          display: 'grid',
          placeItems: 'center',
          color: 'var(--navy)',
          boxShadow: '0 4px 10px rgba(201,153,42,0.3)'
        }}>
          <Scale size={22} strokeWidth={2.4} />
        </div>
        <div style={{ lineHeight: 1.1 }}>
          <span style={{
            fontFamily: 'Playfair Display',
            fontSize: '22px',
            fontWeight: 700,
            color: 'var(--white)',
            letterSpacing: '0.5px'
          }}>
            Nyaya<span style={{ color: 'var(--gold2)' }}>Setu</span>
          </span>
          <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', letterSpacing: '1px', textTransform: 'uppercase' }}>
            Legal Intelligence
          </div>
        </div>
      </Link>

      {/* Nav Links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
        <NavLink to="/awareness" style={({ isActive }) => ({
          color: isActive ? 'var(--gold2)' : 'rgba(255,255,255,0.75)',
          fontSize: '14px',
          fontWeight: 500,
          transition: 'color 0.2s'
        })}>
          Legal Awareness
        </NavLink>

        <NavLink to="/query" style={({ isActive }) => ({
          color: isActive ? 'var(--gold2)' : 'rgba(255,255,255,0.75)',
          fontSize: '14px',
          fontWeight: 500,
          transition: 'color 0.2s'
        })}>
          Submit Query
        </NavLink>

        <NavLink to="/document" style={({ isActive }) => ({
          color: isActive ? 'var(--gold2)' : 'rgba(255,255,255,0.75)',
          fontSize: '14px',
          fontWeight: 500,
          transition: 'color 0.2s'
        })}>
          Document Risk AI
        </NavLink>

        <NavLink to="/lawyers" style={({ isActive }) => ({
          color: isActive ? 'var(--gold2)' : 'rgba(255,255,255,0.75)',
          fontSize: '14px',
          fontWeight: 500,
          transition: 'color 0.2s'
        })}>
          Find Lawyers
        </NavLink>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        {isAuthenticated ? (
          <>
            <Link to={getDashboardPath()} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
              <LayoutDashboard size={16} />
              {user?.role === 'admin' ? 'Admin Console' : user?.role === 'lawyer' ? 'Lawyer Desk' : 'My Dashboard'}
            </Link>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 12px',
              background: 'rgba(255,255,255,0.06)',
              borderRadius: '20px',
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              <User size={14} color="var(--gold2)" />
              <span style={{ fontSize: '13px', color: '#fff', fontWeight: 500 }}>
                {user?.name?.split(' ')[0] || 'User'}
              </span>
              <span style={{
                fontSize: '10px',
                padding: '2px 6px',
                background: 'rgba(201,153,42,0.2)',
                color: 'var(--gold2)',
                borderRadius: '10px',
                textTransform: 'uppercase',
                fontWeight: 600
              }}>
                {user?.role}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="btn btn-outline"
              style={{
                color: 'rgba(255,255,255,0.75)',
                borderColor: 'rgba(255,255,255,0.2)',
                padding: '8px 12px',
                fontSize: '13px'
              }}
              title="Log out"
            >
              <LogOut size={15} />
            </button>
          </>
        ) : (
          <Link to="/login" className="btn btn-primary" style={{ padding: '8px 20px', fontSize: '13px' }}>
            Login / Sign Up
          </Link>
        )}
      </div>
    </nav>
  );
}
