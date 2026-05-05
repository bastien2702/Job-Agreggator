import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Admin = () => {
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [ingesting, setIngesting] = useState(false);
  const [ingestResult, setIngestResult] = useState(null);

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (tab === 'users') fetchUsers();
    if (tab === 'offers') fetchOffers();
  }, [tab]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:3000/admin/users', { headers });
      setUsers(res.data.users);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchOffers = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:3000/admin/offers', { headers });
      setOffers(res.data.offers);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Supprimer cet utilisateur ?')) return;
    await axios.delete(`http://localhost:3000/admin/users/${id}`, { headers });
    fetchUsers();
  };

  const deleteOffer = async (id) => {
    if (!window.confirm('Supprimer cette offre ?')) return;
    await axios.delete(`http://localhost:3000/admin/offers/${id}`, { headers });
    fetchOffers();
  };

  const changeRole = async (id, role) => {
    await axios.patch(`http://localhost:3000/admin/users/${id}/role`, { role }, { headers });
    fetchUsers();
  };

  const triggerIngestion = async () => {
    setIngesting(true);
    setIngestResult(null);
    try {
      const res = await axios.post('http://localhost:3000/ingestion/trigger', {}, { headers });
      setIngestResult(res.data);
    } catch (e) {
      setIngestResult({ error: 'Erreur lors de l\'ingestion' });
    } finally {
      setIngesting(false);
    }
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Interface Admin</h1>

      {/* Ingestion button */}
      <div style={styles.ingestCard}>
        <div>
          <h3 style={styles.ingestTitle}>Importer les offres WeLoveDevs</h3>
          <p style={styles.ingestSub}>Déclenche la collecte manuelle des offres</p>
        </div>
        <button style={styles.ingestBtn} onClick={triggerIngestion} disabled={ingesting}>
          {ingesting ? '⏳ Importation...' : '🚀 Lancer l\'import'}
        </button>
      </div>

      {ingestResult && (
        <div style={ingestResult.error ? styles.errorAlert : styles.successAlert}>
          {ingestResult.error || `✅ ${ingestResult.inserted} offres ajoutées, ${ingestResult.skipped} doublons ignorés`}
        </div>
      )}

      {/* Tabs */}
      <div style={styles.tabs}>
        <button style={{ ...styles.tab, ...(tab === 'users' ? styles.tabActive : {}) }} onClick={() => setTab('users')}>
          👥 Utilisateurs
        </button>
        <button style={{ ...styles.tab, ...(tab === 'offers' ? styles.tabActive : {}) }} onClick={() => setTab('offers')}>
          💼 Offres
        </button>
      </div>

      {loading ? (
        <div style={styles.loading}>Chargement...</div>
      ) : tab === 'users' ? (
        <div style={styles.table}>
          <div style={styles.tableHeader}>
            <span>Email</span>
            <span>Rôle</span>
            <span>Créé le</span>
            <span>Actions</span>
          </div>
          {users.map(user => (
            <div key={user.id} style={styles.tableRow}>
              <span style={styles.email}>{user.email}</span>
              <select
                style={styles.roleSelect}
                value={user.role}
                onChange={e => changeRole(user.id, e.target.value)}
              >
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
              <span style={styles.date}>{new Date(user.created_at).toLocaleDateString('fr-FR')}</span>
              <button style={styles.deleteBtn} onClick={() => deleteUser(user.id)}>
                Supprimer
              </button>
            </div>
          ))}
          {users.length === 0 && <p style={styles.empty}>Aucun utilisateur</p>}
        </div>
      ) : (
        <div style={styles.table}>
          <div style={styles.tableHeader}>
            <span>Titre</span>
            <span>Entreprise</span>
            <span>Ville</span>
            <span>Actions</span>
          </div>
          {offers.map(offer => (
            <div key={offer.id} style={styles.tableRow}>
              <span style={styles.email}>{offer.title}</span>
              <span style={styles.date}>{offer.company}</span>
              <span style={styles.date}>{offer.location}</span>
              <button style={styles.deleteBtn} onClick={() => deleteOffer(offer.id)}>
                Supprimer
              </button>
            </div>
          ))}
          {offers.length === 0 && <p style={styles.empty}>Aucune offre</p>}
        </div>
      )}
    </div>
  );
};

const styles = {
  page: {
    maxWidth: 1100,
    margin: '0 auto',
    padding: '32px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 800,
    color: '#111827',
  },
  ingestCard: {
    background: 'white',
    borderRadius: 16,
    padding: '20px 24px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ingestTitle: {
    fontSize: 15,
    fontWeight: 700,
    color: '#111827',
  },
  ingestSub: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 2,
  },
  ingestBtn: {
    background: 'linear-gradient(135deg, #00C896, #00A878)',
    color: 'white',
    border: 'none',
    borderRadius: 10,
    padding: '12px 24px',
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
  },
  successAlert: {
    background: '#ECFDF5',
    color: '#065F46',
    padding: '14px 18px',
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 500,
    border: '1px solid #A7F3D0',
  },
  errorAlert: {
    background: '#FEF2F2',
    color: '#DC2626',
    padding: '14px 18px',
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 500,
  },
  tabs: {
    display: 'flex',
    gap: 8,
  },
  tab: {
    background: 'white',
    border: '1.5px solid #E5E7EB',
    borderRadius: 10,
    padding: '10px 20px',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    color: '#6B7280',
  },
  tabActive: {
    background: '#00C896',
    borderColor: '#00C896',
    color: 'white',
  },
  table: {
    background: 'white',
    borderRadius: 16,
    overflow: 'hidden',
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
  },
  tableHeader: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr 1fr 1fr',
    padding: '14px 24px',
    background: '#F9FAFB',
    fontSize: 12,
    fontWeight: 700,
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  tableRow: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr 1fr 1fr',
    padding: '14px 24px',
    borderTop: '1px solid #F3F4F6',
    alignItems: 'center',
  },
  email: {
    fontSize: 14,
    color: '#111827',
    fontWeight: 500,
  },
  date: {
    fontSize: 13,
    color: '#6B7280',
  },
  roleSelect: {
    border: '1.5px solid #E5E7EB',
    borderRadius: 8,
    padding: '6px 10px',
    fontSize: 13,
    fontWeight: 600,
    color: '#374151',
    background: 'white',
    cursor: 'pointer',
    width: 'fit-content',
  },
  deleteBtn: {
    background: '#FEF2F2',
    color: '#DC2626',
    border: 'none',
    borderRadius: 8,
    padding: '7px 14px',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    width: 'fit-content',
  },
  loading: {
    textAlign: 'center',
    padding: 40,
    color: '#9CA3AF',
  },
  empty: {
    textAlign: 'center',
    padding: 32,
    color: '#9CA3AF',
    fontSize: 14,
  },
};

export default Admin;
