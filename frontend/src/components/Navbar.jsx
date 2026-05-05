import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        {/* Logo */}
        <Link to="/" style={styles.logo}>
          <div style={styles.logoIcon}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" fill="white" opacity="0.3"/>
              <path d="M8 12l3 3 5-5" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span style={styles.logoText}>JobAero</span>
        </Link>

        {/* Nav links */}
        <div style={styles.links}>
          <Link to="/offres" style={styles.link}>Emplois</Link>
          <Link to="/entreprises" style={styles.link}>Entreprises</Link>
          <Link to="/cv" style={styles.link}>CV</Link>
          <Link to="/conseils" style={styles.link}>Conseils</Link>
        </div>

        {/* Right side */}
        <div style={styles.right}>
          {user ? (
            <>
              <button style={styles.iconBtn} title="Notifications">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                </svg>
                <span style={styles.badge}>4</span>
              </button>
              <button style={styles.iconBtn} title="Favoris">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              </button>
              <div style={styles.profileBtn} onClick={() => setMenuOpen(!menuOpen)}>
                <div style={styles.avatar}>
                  {user.email?.[0]?.toUpperCase() || 'U'}
                </div>
                <span style={styles.profileText}>Profil</span>
                {menuOpen && (
                  <div style={styles.dropdown}>
                    <Link to="/dashboard" style={styles.dropItem}>Dashboard</Link>
                    {user.role === 'admin' && (
                      <Link to="/admin" style={styles.dropItem}>Admin</Link>
                    )}
                    <button onClick={onLogout} style={styles.dropItemBtn}>Déconnexion</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" style={styles.loginBtn}>Connexion</Link>
              <Link to="/register" style={styles.registerBtn}>S'inscrire</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    background: 'rgba(255,255,255,0.85)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid rgba(0,0,0,0.06)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  container: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '0 24px',
    height: 64,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 32,
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    fontWeight: 700,
    fontSize: 18,
    color: '#1F2937',
  },
  logoIcon: {
    width: 32,
    height: 32,
    background: 'linear-gradient(135deg, #00C896, #00A878)',
    borderRadius: 10,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontWeight: 700,
    fontSize: 18,
  },
  links: {
    display: 'flex',
    gap: 32,
    flex: 1,
    justifyContent: 'center',
  },
  link: {
    color: '#6B7280',
    fontSize: 15,
    fontWeight: 500,
    transition: 'color 0.2s',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  iconBtn: {
    background: 'none',
    border: 'none',
    width: 36,
    height: 36,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#6B7280',
    cursor: 'pointer',
    position: 'relative',
    background: '#F3F4F6',
  },
  badge: {
    position: 'absolute',
    top: 2,
    right: 2,
    background: '#00C896',
    color: 'white',
    fontSize: 10,
    fontWeight: 700,
    width: 16,
    height: 16,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    background: '#00C896',
    color: 'white',
    borderRadius: 999,
    padding: '6px 16px 6px 6px',
    cursor: 'pointer',
    position: 'relative',
    fontSize: 14,
    fontWeight: 600,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 13,
    fontWeight: 700,
  },
  profileText: {
    fontSize: 14,
    fontWeight: 600,
  },
  dropdown: {
    position: 'absolute',
    top: '110%',
    right: 0,
    background: 'white',
    borderRadius: 12,
    boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
    padding: '8px',
    minWidth: 160,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  dropItem: {
    padding: '10px 14px',
    borderRadius: 8,
    color: '#374151',
    fontSize: 14,
    fontWeight: 500,
    display: 'block',
    transition: 'background 0.15s',
  },
  dropItemBtn: {
    padding: '10px 14px',
    borderRadius: 8,
    color: '#EF4444',
    fontSize: 14,
    fontWeight: 500,
    background: 'none',
    border: 'none',
    textAlign: 'left',
    cursor: 'pointer',
    width: '100%',
  },
  loginBtn: {
    color: '#374151',
    fontSize: 14,
    fontWeight: 600,
    padding: '8px 16px',
  },
  registerBtn: {
    background: '#00C896',
    color: 'white',
    fontSize: 14,
    fontWeight: 600,
    padding: '8px 20px',
    borderRadius: 999,
  },
};

export default Navbar;
