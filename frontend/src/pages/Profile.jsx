// frontend/src/pages/Profile.jsx
import React from 'react';
import { UserProfile } from '@clerk/clerk-react';

function Profile() {
  return (
    <div style={styles.pageWrapper}>
      {/* Background decoratif (Blobs) */}
      <div style={styles.blob1}></div>
      <div style={styles.blob2}></div>

      <div style={styles.headerSection}>
        <h1 style={styles.title}>Paramètres du Compte</h1>
        <p style={styles.subtitle}>Gérez vos informations personnelles, votre sécurité et vos comptes liés.</p>
      </div>

      <div style={styles.profileContainer}>
        <UserProfile 
          routing="hash" 
          appearance={{
            elements: {
              card: {
                boxShadow: "0 20px 40px rgba(0,0,0,0.05)",
                border: "1px solid #f0f0f0",
                borderRadius: "24px",
              },
              navbar: {
                borderRight: "1px solid #f0f0f0",
              },
              headerTitle: {
                color: "#1a5a7a",
              },
              headerSubtitle: {
                color: "#5a9ab5",
              }
            }
          }}
        />
      </div>
    </div>
  );
}

const styles = {
  pageWrapper: {
    minHeight: 'calc(100vh - 75px)',
    background: '#f8fafc',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '60px 20px',
    position: 'relative',
    overflow: 'hidden'
  },
  headerSection: {
    textAlign: 'center',
    marginBottom: '40px',
    zIndex: 2
  },
  title: {
    fontSize: '36px',
    fontWeight: 800,
    color: '#1a5a7a',
    marginBottom: '10px',
    letterSpacing: '-1px'
  },
  subtitle: {
    fontSize: '16px',
    color: '#5a9ab5',
    maxWidth: '500px'
  },
  profileContainer: {
    zIndex: 2,
    width: '100%',
    display: 'flex',
    justifyContent: 'center'
  },
  // ✨ Décorations d'arrière-plan (effet moderne)
  blob1: {
    position: 'absolute',
    top: '-100px',
    right: '-100px',
    width: '400px',
    height: '400px',
    background: 'radial-gradient(circle, rgba(0,170,221,0.05) 0%, rgba(255,255,255,0) 70%)',
    borderRadius: '50%',
    zIndex: 1
  },
  blob2: {
    position: 'absolute',
    bottom: '-150px',
    left: '-100px',
    width: '500px',
    height: '500px',
    background: 'radial-gradient(circle, rgba(0,200,150,0.05) 0%, rgba(255,255,255,0) 70%)',
    borderRadius: '50%',
    zIndex: 1
  }
};

export default Profile;