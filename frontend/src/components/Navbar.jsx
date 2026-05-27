import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        <Link to="/" style={styles.logo}>
          <div style={styles.logoIcon}></div>
          <span style={styles.logoText}>JobAero</span>
        </Link>

        <div style={styles.links}>
          <Link to="/offres" style={styles.link}>Explore</Link>
          <Link to="/couleurs" style={styles.link}>🎨 Couleurs</Link>
          <Link to="/carte" style={styles.link}>🗺️ Carte</Link>
          <Link to="/cv-bot" style={styles.cvBtn}>📄 Bot CV</Link>
          <Link to="/chat" style={styles.chatBtn}>💬 JobBot</Link>
          <Link to="/dashboard" style={styles.dashboardLink}>
            🖥️ Dashboard
          </Link>

          {user ? (
            <div style={styles.userSection}>
              {user.role === 'admin' && (
                <Link to="/admin" style={styles.adminLink}>⚙️ Admin</Link>
              )}
              <Link to="/profil" style={styles.profileLink}>
                👤 Mon Profil
              </Link>
              <button onClick={onLogout} style={styles.logoutBtn}>Déconnexion</button>
            </div>
          ) : (
            <div style={styles.links}>
              <Link to="/login" style={styles.link}>Connexion</Link>
              <Link to="/register" style={styles.registerBtn}>S'inscrire</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    height: '75px',
    background: 'rgba(255, 255, 255, 0.85)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    display: 'flex',
    alignItems: 'center'
  },
  container: {
    width: '100%',
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 24px',
  },
  logo: { display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' },
  logoText: { fontWeight: 800, fontSize: '22px', color: '#1a5a7a', letterSpacing: '-0.5px' },
  logoIcon: { fontSize: '24px' },
  links: { display: 'flex', alignItems: 'center', gap: '30px' },
  link: { fontSize: '15px', fontWeight: 600, color: '#5a9ab5', textDecoration: 'none' },
  cvBtn: {
    background: 'rgba(138,79,255,0.12)',
    color: '#8A4FFF',
    border: '1px solid rgba(138,79,255,0.3)',
    padding: '8px 16px',
    borderRadius: '50px',
    fontSize: '14px',
    fontWeight: 700,
    textDecoration: 'none',
  },
  chatBtn: {
    background: '#00AADD',
    color: 'white',
    padding: '8px 20px',
    borderRadius: '50px',
    fontSize: '14px',
    fontWeight: 700,
    textDecoration: 'none',
    boxShadow: '0 4px 15px rgba(0,170,221,0.2)'
  },
  userSection: { 
    display: 'flex', 
    alignItems: 'center', 
    gap: '15px', 
    borderLeft: '1px solid #eee', 
    paddingLeft: '20px' 
  },
  
  // ✨ Style Premium pour le bouton Dashboard Epitech
  dashboardLink: {
    fontSize: '14px',
    fontWeight: 700,
    color: '#00C896',
    textDecoration: 'none',
    padding: '8px 16px',
    borderRadius: '12px',
    background: '#e8fbf5',
    transition: '0.3s'
  },

  profileLink: { 
    fontSize: '14px', 
    fontWeight: 700, 
    color: '#1a5a7a',
    textDecoration: 'none',
    padding: '8px 16px',
    borderRadius: '12px',
    background: '#f0f7fa',
    transition: '0.3s'
  },
  adminLink: {
    fontSize: '14px',
    fontWeight: 700,
    color: '#FF6B6B',
    textDecoration: 'none',
    padding: '8px 14px',
    borderRadius: '12px',
    background: 'rgba(255,107,107,0.1)',
    border: '1px solid rgba(255,107,107,0.25)',
  },
  logoutBtn: { background: 'none', border: 'none', color: '#ff4d4d', fontSize: '14px', fontWeight: 700, cursor: 'pointer' },
  registerBtn: { background: '#00C896', color: 'white', padding: '10px 22px', borderRadius: '50px', fontSize: '14px', fontWeight: 700, textDecoration: 'none' }
};

export default Navbar;