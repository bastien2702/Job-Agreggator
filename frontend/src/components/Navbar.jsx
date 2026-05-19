import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate();

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        <Link to="/" style={styles.logo}>
          <div style={styles.logoIcon}>✈️</div>
          <span style={styles.logoText}>JobAero</span>
        </Link>

        <div style={styles.links}>
          <Link to="/offres" style={styles.link}>Explorer</Link>
          <Link to="/carte" style={styles.link}>🗺️ Carte</Link>
          <Link to="/chat" style={styles.chatBtn}>💬 JobBot</Link>
          {user ? (
            <>
              <Link to="/dashboard" style={styles.link}>Tableau de bord</Link>
              {user.role === 'admin' && (
                <Link to="/admin" style={{...styles.link, color: '#00C896'}}>Admin</Link>
              )}
              <div style={styles.userSection}>
                <span style={styles.userName}>{user.email.split('@')[0]}</span>
                <button onClick={onLogout} style={styles.logoutBtn}>Déconnexion</button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" style={styles.link}>Connexion</Link>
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
    height: '70px',
    background: 'rgba(255, 255, 255, 0.7)',
    backdropFilter: 'blur(10px)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.5)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 24px',
  },
  logo: { display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 800, fontSize: '20px', color: '#1a5a7a' },
  logoIcon: { fontSize: '24px' },
  links: { display: 'flex', alignItems: 'center', gap: '25px' },
  link: { fontSize: '14px', fontWeight: 600, color: '#5a9ab5' },
  chatBtn: { background: 'linear-gradient(135deg, #00AADD, #00CC88)', color: 'white', padding: '7px 16px', borderRadius: '50px', fontSize: '13px', fontWeight: 700, boxShadow: '0 2px 10px rgba(0,170,200,0.25)' },
  userSection: { display: 'flex', alignItems: 'center', gap: '15px', marginLeft: '10px', paddingLeft: '15px', borderLeft: '1px solid #ddd' },
  userName: { fontSize: '13px', fontWeight: 700, color: '#1a3a4a' },
  logoutBtn: { background: 'none', color: '#ff4d4d', fontSize: '13px', fontWeight: 700 },
  registerBtn: { background: '#00C896', color: 'white', padding: '8px 20px', borderRadius: '50px', fontSize: '14px', fontWeight: 700 }
};

export default Navbar;