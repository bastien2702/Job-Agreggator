import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav style={styles.nav}>
      {/* Reflet brillant en haut */}
      <div style={styles.shine} />

      <div style={styles.container}>
        {/* Logo */}
        <Link to="/" style={styles.logo}>
          <div style={styles.logoIcon}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" fill="url(#logoGrad)" />
              <path d="M8 12l3 3 5-5" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <defs>
                <linearGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#7FFFFF"/>
                  <stop offset="100%" stopColor="#0099CC"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <span style={styles.logoText}>JobAero</span>
        </Link>

        {/* Nav links */}
        <div style={styles.links}>
          {['Emplois', 'Entreprises', 'CV', 'Conseils'].map((item, i) => (
            <Link key={i} to={`/${item.toLowerCase()}`} style={styles.link}>
              {item}
            </Link>
          ))}
        </div>

        {/* Right */}
        <div style={styles.right}>
          {user ? (
            <>
              <button style={styles.iconBtn} title="Notifications">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                </svg>
                <span style={styles.badge}>4</span>
              </button>
              <div style={styles.profileBtn} onClick={() => setMenuOpen(!menuOpen)}>
                <div style={styles.avatar}>
                  {user.email?.[0]?.toUpperCase() || 'U'}
                </div>
                <span>Profil</span>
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
    background: 'linear-gradient(180deg, rgba(255,255,255,0.7) 0%, rgba(200,240,255,0.5) 100%)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderBottom: '1px solid rgba(255,255,255,0.8)',
    boxShadow: '0 4px 20px rgba(100,180,255,0.15), inset 0 1px 0 rgba(255,255,255,0.9)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    overflow: 'visible',  // ← change 'hidden' en 'visible'
  },
  shine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0) 100%)',
    pointerEvents: 'none',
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
    position: 'relative',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  logoIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(200,240,255,0.8))',
    border: '1px solid rgba(255,255,255,0.9)',
    boxShadow: '0 2px 8px rgba(0,150,220,0.2), inset 0 1px 0 rgba(255,255,255,0.9)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontFamily: 'Varela Round, sans-serif',
    fontWeight: 400,
    fontSize: 20,
    color: '#1a5a7a',
    letterSpacing: '-0.3px',
    textShadow: '0 1px 2px rgba(255,255,255,0.8)',
  },
  links: {
    display: 'flex',
    gap: 28,
    flex: 1,
    justifyContent: 'center',
  },
  link: {
    color: '#2d6a8a',
    fontSize: 14,
    fontWeight: 700,
    textShadow: '0 1px 2px rgba(255,255,255,0.8)',
    transition: 'color 0.2s',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  iconBtn: {
    background: 'linear-gradient(180deg, rgba(255,255,255,0.7), rgba(200,240,255,0.5))',
    border: '1px solid rgba(255,255,255,0.8)',
    borderRadius: '50%',
    width: 36,
    height: 36,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#2d6a8a',
    cursor: 'pointer',
    position: 'relative',
    boxShadow: '0 2px 8px rgba(100,180,255,0.2)',
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    background: 'linear-gradient(135deg, #00E5FF, #0099CC)',
    color: 'white',
    fontSize: 9,
    fontWeight: 800,
    width: 15,
    height: 15,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid white',
  },
  profileBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    background: 'linear-gradient(180deg, rgba(255,255,255,0.7) 0%, rgba(100,210,255,0.4) 50%, rgba(0,180,255,0.3) 100%)',
    border: '1px solid rgba(255,255,255,0.9)',
    borderRadius: 999,
    padding: '6px 14px 6px 6px',
    cursor: 'pointer',
    position: 'relative',
    fontSize: 13,
    fontWeight: 700,
    color: '#1a5a7a',
    boxShadow: '0 2px 8px rgba(0,150,220,0.2), inset 0 1px 0 rgba(255,255,255,0.9)',
  },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #7FFFFF, #0099CC)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 12,
    fontWeight: 800,
    color: 'white',
    boxShadow: '0 1px 4px rgba(0,150,220,0.4)',
  },
  dropdown: {
    position: 'absolute',
    top: '110%',
    right: 0,
    background: 'linear-gradient(180deg, rgba(255,255,255,0.95), rgba(220,245,255,0.95))',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.9)',
    borderRadius: 14,
    boxShadow: '0 8px 32px rgba(0,150,220,0.2)',
    padding: '8px',
    minWidth: 160,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    zIndex: 9999,  
  },
  dropItem: {
    padding: '10px 14px',
    borderRadius: 8,
    color: '#1a5a7a',
    fontSize: 13,
    fontWeight: 700,
    display: 'block',
  },
  dropItemBtn: {
    padding: '10px 14px',
    borderRadius: 8,
    color: '#cc4444',
    fontSize: 13,
    fontWeight: 700,
    background: 'none',
    border: 'none',
    textAlign: 'left',
    cursor: 'pointer',
    width: '100%',
  },
  loginBtn: {
    color: '#2d6a8a',
    fontSize: 13,
    fontWeight: 700,
    padding: '8px 14px',
  },
  registerBtn: {
    background: 'linear-gradient(180deg, rgba(255,255,255,0.6) 0%, rgba(100,220,255,0.4) 50%, rgba(0,180,255,0.5) 100%)',
    border: '1px solid rgba(255,255,255,0.9)',
    borderRadius: 999,
    padding: '8px 18px',
    fontSize: 13,
    fontWeight: 700,
    color: '#1a5a7a',
    boxShadow: '0 2px 8px rgba(0,150,220,0.2), inset 0 1px 0 rgba(255,255,255,0.9)',
  },
};

export default Navbar;