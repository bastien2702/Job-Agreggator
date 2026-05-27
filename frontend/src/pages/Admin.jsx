import React, { useState, useEffect } from 'react';
import axios from 'axios';

const CATEGORY_COLORS = {
  'Opérations Aéro':   '#00AADD',
  'Data Science / IA': '#8A4FFF',
  'UI/UX & Frontend':  '#00C896',
  'Web Engineering':   '#FFB800',
  'DevOps & Cloud':    '#FF6B6B',
};

const Admin = () => {
  const [tab, setTab] = useState('stats');
  const [users, setUsers]     = useState([]);
  const [offers, setOffers]   = useState([]);
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(false);
  const [ingesting, setIngesting]   = useState(false);
  const [ingestResult, setIngestResult] = useState(null);

  const token   = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (tab === 'users')  fetchUsers();
    if (tab === 'offers') fetchOffers();
    if (tab === 'stats')  fetchStats();
  }, [tab]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/admin/users', { headers });
      setUsers(res.data.users);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const fetchOffers = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/admin/offers', { headers });
      setOffers(res.data.offers);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/admin/stats', { headers });
      setStats(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Supprimer cet utilisateur ?')) return;
    await axios.delete(`/api/admin/users/${id}`, { headers });
    fetchUsers();
  };

  const deleteOffer = async (id) => {
    if (!window.confirm('Supprimer cette offre ?')) return;
    await axios.delete(`/api/admin/offers/${id}`, { headers });
    fetchOffers();
  };

  const changeRole = async (id, role) => {
    await axios.patch(`/api/admin/users/${id}/role`, { role }, { headers });
    fetchUsers();
  };

  const triggerIngestion = async () => {
    setIngesting(true);
    setIngestResult(null);
    try {
      const res = await axios.post('/api/ingestion/trigger', {}, { headers });
      setIngestResult(res.data);
    } catch {
      setIngestResult({ error: 'Erreur lors de l\'ingestion' });
    } finally {
      setIngesting(false);
    }
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Interface Admin</h1>

      {/* Ingestion */}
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
          {ingestResult.error
            ? ingestResult.error
            : `✅ ${ingestResult.inserted} offres ajoutées, ${ingestResult.skipped} doublons ignorés`}
        </div>
      )}

      {/* Tabs */}
      <div style={styles.tabs}>
        {[
          { id: 'stats',  label: '📊 Statistiques' },
          { id: 'users',  label: '👥 Utilisateurs' },
          { id: 'offers', label: '💼 Offres' },
        ].map(t => (
          <button
            key={t.id}
            style={{ ...styles.tab, ...(tab === t.id ? styles.tabActive : {}) }}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={styles.loading}>Chargement...</div>
      ) : tab === 'stats' ? (
        <StatsPanel stats={stats} />
      ) : tab === 'users' ? (
        <UsersTable users={users} onDelete={deleteUser} onRoleChange={changeRole} />
      ) : (
        <OffersTable offers={offers} onDelete={deleteOffer} />
      )}
    </div>
  );
};

const StatsPanel = ({ stats }) => {
  if (!stats) return <div style={styles.loading}>Aucune donnée</div>;

  const maxCat = Math.max(...(stats.categoryStats?.map(c => c.count) || [1]));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* KPIs */}
      <div style={styles.kpiGrid}>
        <div style={styles.kpiCard}>
          <span style={styles.kpiIcon}>👥</span>
          <div>
            <div style={styles.kpiValue}>{stats.totalUsers}</div>
            <div style={styles.kpiLabel}>Utilisateurs</div>
          </div>
        </div>
        <div style={styles.kpiCard}>
          <span style={styles.kpiIcon}>💼</span>
          <div>
            <div style={styles.kpiValue}>{stats.totalOffers}</div>
            <div style={styles.kpiLabel}>Offres totales</div>
          </div>
        </div>
        <div style={styles.kpiCard}>
          <span style={styles.kpiIcon}>🏷️</span>
          <div>
            <div style={styles.kpiValue}>{stats.categoryStats?.length || 0}</div>
            <div style={styles.kpiLabel}>Catégories</div>
          </div>
        </div>
        <div style={styles.kpiCard}>
          <span style={styles.kpiIcon}>📋</span>
          <div>
            <div style={styles.kpiValue}>{stats.contractStats?.length || 0}</div>
            <div style={styles.kpiLabel}>Types de contrat</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Par catégorie */}
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Offres par catégorie</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {stats.categoryStats?.map(cat => {
              const color = CATEGORY_COLORS[cat.name] || '#00AADD';
              const pct = Math.round((cat.count / maxCat) * 100);
              return (
                <div key={cat.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{cat.name}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color }}>{cat.count}</span>
                  </div>
                  <div style={{ background: '#F3F4F6', borderRadius: 999, height: 8, overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 999, transition: 'width 0.5s' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Par contrat */}
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Offres par type de contrat</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {stats.contractStats?.map((ct, i) => {
              const colors = ['#00C896', '#00AADD', '#FFB800', '#FF6B6B', '#8A4FFF'];
              const color  = colors[i % colors.length];
              const max    = stats.contractStats[0]?.count || 1;
              const pct    = Math.round((ct.count / max) * 100);
              return (
                <div key={ct.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{ct.name}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color }}>{ct.count}</span>
                  </div>
                  <div style={{ background: '#F3F4F6', borderRadius: 999, height: 8, overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 999, transition: 'width 0.5s' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

const UsersTable = ({ users, onDelete, onRoleChange }) => (
  <div style={styles.table}>
    <div style={{ ...styles.tableHeader, gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
      <span>Email</span><span>Rôle</span><span>Créé le</span><span>Actions</span>
    </div>
    {users.map(user => (
      <div key={user.id} style={{ ...styles.tableRow, gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
        <span style={styles.email}>{user.email}</span>
        <select
          style={styles.roleSelect}
          value={user.role}
          onChange={e => onRoleChange(user.id, e.target.value)}
        >
          <option value="user">user</option>
          <option value="admin">admin</option>
        </select>
        <span style={styles.date}>
          {user.created_at ? new Date(user.created_at).toLocaleDateString('fr-FR') : '—'}
        </span>
        <button style={styles.deleteBtn} onClick={() => onDelete(user.id)}>Supprimer</button>
      </div>
    ))}
    {users.length === 0 && <p style={styles.empty}>Aucun utilisateur</p>}
  </div>
);

const OffersTable = ({ offers, onDelete }) => (
  <div style={styles.table}>
    <div style={{ ...styles.tableHeader, gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }}>
      <span>Titre</span><span>Entreprise</span><span>Ville</span><span>Catégorie</span><span>Actions</span>
    </div>
    {offers.map(offer => (
      <div key={offer.id} style={{ ...styles.tableRow, gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }}>
        <span style={styles.email}>{offer.title}</span>
        <span style={styles.date}>{offer.company}</span>
        <span style={styles.date}>{offer.location}</span>
        <span style={{
          ...styles.date,
          color: CATEGORY_COLORS[offer.ai_category] || '#6B7280',
          fontWeight: 600,
        }}>
          {offer.ai_category || '—'}
        </span>
        <button style={styles.deleteBtn} onClick={() => onDelete(offer.id)}>Supprimer</button>
      </div>
    ))}
    {offers.length === 0 && <p style={styles.empty}>Aucune offre</p>}
  </div>
);

const styles = {
  page: { maxWidth: 1100, margin: '0 auto', padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: 20 },
  title: { fontSize: 26, fontWeight: 800, color: '#111827' },
  ingestCard: { background: 'white', borderRadius: 16, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  ingestTitle: { fontSize: 15, fontWeight: 700, color: '#111827' },
  ingestSub: { fontSize: 13, color: '#9CA3AF', marginTop: 2 },
  ingestBtn: { background: 'linear-gradient(135deg, #00C896, #00A878)', color: 'white', border: 'none', borderRadius: 10, padding: '12px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer' },
  successAlert: { background: '#ECFDF5', color: '#065F46', padding: '14px 18px', borderRadius: 12, fontSize: 14, fontWeight: 500, border: '1px solid #A7F3D0' },
  errorAlert: { background: '#FEF2F2', color: '#DC2626', padding: '14px 18px', borderRadius: 12, fontSize: 14, fontWeight: 500 },
  tabs: { display: 'flex', gap: 8 },
  tab: { background: 'white', border: '1.5px solid #E5E7EB', borderRadius: 10, padding: '10px 20px', fontSize: 14, fontWeight: 600, cursor: 'pointer', color: '#6B7280' },
  tabActive: { background: '#00C896', borderColor: '#00C896', color: 'white' },
  kpiGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 },
  kpiCard: { background: 'white', border: '1px solid rgba(0,0,0,0.05)', borderRadius: 16, padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.04)' },
  kpiIcon: { fontSize: 28, background: '#f0f7fa', padding: 10, borderRadius: 12 },
  kpiValue: { fontSize: 28, fontWeight: 800, color: '#1a5a7a' },
  kpiLabel: { fontSize: 13, fontWeight: 600, color: '#9CA3AF', marginTop: 2 },
  chartCard: { background: 'white', border: '1px solid rgba(0,0,0,0.05)', borderRadius: 16, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' },
  chartTitle: { fontSize: 15, fontWeight: 700, color: '#1a5a7a', marginTop: 0, marginBottom: 16 },
  table: { background: 'white', borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' },
  tableHeader: { display: 'grid', padding: '14px 24px', background: '#F9FAFB', fontSize: 12, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.05em' },
  tableRow: { display: 'grid', padding: '14px 24px', borderTop: '1px solid #F3F4F6', alignItems: 'center' },
  email: { fontSize: 14, color: '#111827', fontWeight: 500 },
  date: { fontSize: 13, color: '#6B7280' },
  roleSelect: { border: '1.5px solid #E5E7EB', borderRadius: 8, padding: '6px 10px', fontSize: 13, fontWeight: 600, color: '#374151', background: 'white', cursor: 'pointer', width: 'fit-content' },
  deleteBtn: { background: '#FEF2F2', color: '#DC2626', border: 'none', borderRadius: 8, padding: '7px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer', width: 'fit-content' },
  loading: { textAlign: 'center', padding: 40, color: '#9CA3AF' },
  empty: { textAlign: 'center', padding: 32, color: '#9CA3AF', fontSize: 14 },
};

export default Admin;
