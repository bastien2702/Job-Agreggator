import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useNavigate } from 'react-router-dom';

const CATEGORY_COLORS = {
  'Opérations Aéro':   '#00C896',  // vert
  'Data Science / IA': '#0099CC',  // bleu
  'UI/UX & Frontend':  '#F7C948',  // jaune
  'Web Engineering':   '#FF9800',  // orange
  'DevOps & Cloud':    '#FF4D4D',  // rouge
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [offres, setOffres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState(null);

  useEffect(() => {
    fetch('/api/offres?limit=0')
      .then(res => {
        if (!res.ok) throw new Error('Erreur API');
        return res.json();
      })
      .then(data => {
        setOffres(data.offers || []);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div style={styles.centerContainer}>
        <div style={styles.spinner} />
        <p style={styles.loadingText}>Analyse de la base de données...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.centerContainer}>
        <p style={styles.errorText}>Impossible de charger le Dashboard : {error}</p>
        <p style={{ color: '#666' }}>Vérifie que ton backend Docker est bien lancé sur le port 3000.</p>
      </div>
    );
  }

  // Stats par localisation
  const locationCounts = {};
  offres.forEach(o => {
    const loc = o.location || 'Non précisé';
    locationCounts[loc] = (locationCounts[loc] || 0) + 1;
  });
  const locationData = Object.entries(locationCounts)
    .map(([name, offres]) => ({ name: name.length > 12 ? name.substring(0, 10) + '..' : name, offres }))
    .sort((a, b) => b.offres - a.offres)
    .slice(0, 6);

  // Stats par contrat
  const contractCounts = {};
  offres.forEach(o => {
    const type = o.contract_type || 'Autre';
    contractCounts[type] = (contractCounts[type] || 0) + 1;
  });
  const contractData = Object.entries(contractCounts).map(([name, value]) => ({ name, value }));

  // Stats par catégorie IA
  const categoryCounts = {};
  offres.forEach(o => {
    const cat = o.ai_category || 'Opérations Aéro';
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });
  const categoryData = Object.entries(categoryCounts)
    .map(([name, value]) => ({ name, value, color: CATEGORY_COLORS[name] || '#00AADD' }))
    .sort((a, b) => b.value - a.value);

  const avgScore = offres.length > 0
    ? Math.round(offres.reduce((acc, o) => acc + (o.relevance_score || 70), 0) / offres.length)
    : 0;

  const filteredOffres = activeCategory
    ? offres.filter(o => (o.ai_category || 'Opérations Aéro') === activeCategory)
    : offres;

  const COLORS = ['#00AADD', '#00C896', '#FFB800', '#FF4D4D', '#8A4FFF'];

  return (
    <div style={styles.dashboardContainer}>
      <header style={styles.header}>
        <h1 style={styles.title}>Tableau de Bord Marché</h1>
        <p style={styles.subtitle}>
          Analyses en temps réel —{' '}
          <strong>{offres.length} offres</strong> ingérées via WeLoveDevs
        </p>
      </header>

      {/* KPIs */}
      <div style={styles.statsGrid}>
        <div style={styles.kpiCard}>
          <span style={styles.kpiIcon}>📊</span>
          <div>
            <h3 style={styles.kpiValue}>{offres.length}</h3>
            <p style={styles.kpiLabel}>Offres totales</p>
          </div>
        </div>
        <div style={styles.kpiCard}>
          <span style={styles.kpiIcon}>🎯</span>
          <div>
            <h3 style={styles.kpiValue}>{avgScore}%</h3>
            <p style={styles.kpiLabel}>Score moyen IA</p>
          </div>
        </div>
        <div style={styles.kpiCard}>
          <span style={styles.kpiIcon}>📍</span>
          <div>
            <h3 style={styles.kpiValue}>{Object.keys(locationCounts).length}</h3>
            <p style={styles.kpiLabel}>Villes distinctes</p>
          </div>
        </div>
        <div style={styles.kpiCard}>
          <span style={styles.kpiIcon}>🏷️</span>
          <div>
            <h3 style={styles.kpiValue}>{categoryData.length}</h3>
            <p style={styles.kpiLabel}>Catégories métier</p>
          </div>
        </div>
      </div>

      {/* Filtres catégories */}
      <div style={styles.categoryFilters}>
        <button
          style={{ ...styles.catBtn, ...(activeCategory === null ? styles.catBtnActive : {}) }}
          onClick={() => setActiveCategory(null)}
        >
          Toutes
        </button>
        {categoryData.map(cat => (
          <button
            key={cat.name}
            style={{
              ...styles.catBtn,
              ...(activeCategory === cat.name ? { background: cat.color, color: 'white', borderColor: cat.color } : {}),
            }}
            onClick={() => setActiveCategory(activeCategory === cat.name ? null : cat.name)}
          >
            <span style={{ ...styles.catDot, background: cat.color }} />
            {cat.name}
            <span style={styles.catCount}>{cat.value}</span>
          </button>
        ))}
      </div>

      {/* Graphiques */}
      <div style={styles.chartsGrid}>
        <div style={styles.chartCard}>
          <h2 style={styles.chartTitle}>Top villes de recrutement</h2>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={locationData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" stroke="#a0aec0" style={{ fontSize: 12 }} />
                <YAxis stroke="#a0aec0" style={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="offres" fill="#00AADD" radius={[6, 6, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={styles.chartCard}>
          <h2 style={styles.chartTitle}>Répartition par catégorie</h2>
          <div style={{ width: '100%', height: 240, display: 'flex', alignItems: 'center' }}>
            <ResponsiveContainer width="60%" height="100%">
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                  {categoryData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div style={styles.legendContainer}>
              {categoryData.map(item => (
                <div key={item.name} style={styles.legendItem}>
                  <span style={{ ...styles.legendDot, background: item.color }} />
                  <span style={styles.legendText}>{item.name}: <strong>{item.value}</strong></span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={styles.chartCard}>
          <h2 style={styles.chartTitle}>Types de contrats</h2>
          <div style={{ width: '100%', height: 240, display: 'flex', alignItems: 'center' }}>
            <ResponsiveContainer width="60%" height="100%">
              <PieChart>
                <Pie data={contractData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                  {contractData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div style={styles.legendContainer}>
              {contractData.map((item, i) => (
                <div key={item.name} style={styles.legendItem}>
                  <span style={{ ...styles.legendDot, background: COLORS[i % COLORS.length] }} />
                  <span style={styles.legendText}>{item.name}: <strong>{item.value}</strong></span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Liste offres filtrées */}
      <section style={styles.aiSection}>
        <div style={styles.aiHeader}>
          <h2 style={styles.sectionTitle}>
            Offres{activeCategory ? ` — ${activeCategory}` : ''} ({filteredOffres.length})
          </h2>
          {activeCategory && (
            <span
              style={{ ...styles.aiBadge, background: '#fff3e0', color: '#e07b00', cursor: 'pointer' }}
              onClick={() => setActiveCategory(null)}
            >
              ✕ Réinitialiser filtre
            </span>
          )}
        </div>

        <div style={styles.offersList}>
          {filteredOffres.length === 0 ? (
            <div style={styles.emptyState}>
              <p>Aucune offre en base. Lance l'ingestion depuis l'Admin.</p>
            </div>
          ) : (
            filteredOffres.slice(0, 50).map(offre => {
              const score = offre.relevance_score || 70;
              const cat = offre.ai_category || 'Opérations Aéro';
              const color = CATEGORY_COLORS[cat] || '#00AADD';
              return (
                <div
                  key={offre.id}
                  style={{ ...styles.offerRow, cursor: 'pointer' }}
                  onClick={() => navigate(`/offres/${offre.id}`)}
                >
                  <div style={{ ...styles.catStripe, background: color }} />
                  <div style={styles.offerMain}>
                    <h3 style={styles.offerTitle}>{offre.title}</h3>
                    <div style={styles.offerMeta}>
                      <span style={styles.companySpan}>{offre.company}</span>
                      <span style={styles.metaDivider}>•</span>
                      <span>{offre.location}</span>
                      <span style={styles.metaDivider}>•</span>
                      <span style={styles.contractBadge}>{offre.contract_type}</span>
                    </div>
                    <p style={styles.salaryText}>{offre.salary || 'Salaire non précisé'}</p>
                  </div>
                  <div style={styles.offerAiPanel}>
                    <div style={styles.aiPanelTop}>
                      <span style={{ ...styles.categoryTag, color }}>🏷️ {cat}</span>
                      <div style={{ ...styles.scoreBadge, background: score >= 90 ? '#e8fbf5' : '#f0f7fa', color: score >= 90 ? '#00c896' : '#1a5a7a' }}>
                        🎯 {score}%
                      </div>
                    </div>
                    <p style={styles.aiSummaryText}>{offre.ai_summary || 'Analyse IA en attente...'}</p>
                  </div>
                </div>
              );
            })
          )}
          {filteredOffres.length > 50 && (
            <p style={{ textAlign: 'center', color: '#5a9ab5', padding: '16px 0' }}>
              +{filteredOffres.length - 50} offres —{' '}
              <span
                style={{ cursor: 'pointer', color: '#00AADD', fontWeight: 700 }}
                onClick={() => navigate(activeCategory ? `/offres?category=${encodeURIComponent(activeCategory)}` : '/offres')}
              >
                Voir tout →
              </span>
            </p>
          )}
        </div>
      </section>
    </div>
  );
};

const styles = {
  dashboardContainer: { maxWidth: 1200, margin: '40px auto', padding: '0 24px', fontFamily: 'system-ui, sans-serif', color: '#1a202c' },
  header: { marginBottom: 32 },
  title: { fontSize: 28, fontWeight: 800, color: '#1a5a7a', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#5a9ab5', lineHeight: 1.5 },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 },
  kpiCard: { background: '#fff', border: '1px solid rgba(0,0,0,0.05)', borderRadius: 16, padding: 20, display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.02)' },
  kpiIcon: { fontSize: 28, background: '#f0f7fa', padding: 10, borderRadius: 12 },
  kpiValue: { fontSize: 24, fontWeight: 800, color: '#1a5a7a', margin: 0 },
  kpiLabel: { fontSize: 13, fontWeight: 600, color: '#718096', margin: '2px 0 0 0' },
  categoryFilters: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28 },
  catBtn: { display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.75)', border: '1px solid rgba(200,220,240,0.6)', borderRadius: 999, padding: '7px 14px', fontSize: 13, fontWeight: 700, cursor: 'pointer', color: '#1a3a4a', transition: 'all 0.15s' },
  catBtnActive: { background: '#1a5a7a', color: 'white', borderColor: '#1a5a7a' },
  catDot: { width: 8, height: 8, borderRadius: '50%', flexShrink: 0 },
  catCount: { marginLeft: 4, background: 'rgba(0,0,0,0.06)', borderRadius: 999, padding: '0 6px', fontSize: 11 },
  chartsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 20, marginBottom: 36 },
  chartCard: { background: '#fff', border: '1px solid rgba(0,0,0,0.05)', borderRadius: 16, padding: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.02)' },
  chartTitle: { fontSize: 15, fontWeight: 700, color: '#1a5a7a', marginBottom: 16, marginTop: 0 },
  legendContainer: { display: 'flex', flexDirection: 'column', gap: 6, paddingLeft: 12, minWidth: 130 },
  legendItem: { display: 'flex', alignItems: 'center', gap: 7 },
  legendDot: { width: 9, height: 9, borderRadius: '50%', flexShrink: 0 },
  legendText: { fontSize: 11, color: '#4a5568' },
  aiSection: { background: '#fff', border: '1px solid rgba(0,0,0,0.05)', borderRadius: 20, padding: 28, boxShadow: '0 4px 16px rgba(0,0,0,0.02)' },
  aiHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 800, color: '#1a5a7a', margin: 0 },
  aiBadge: { fontWeight: 700, fontSize: 12, padding: '5px 12px', borderRadius: 50, border: '1px solid rgba(0,200,150,0.1)' },
  offersList: { display: 'flex', flexDirection: 'column', gap: 12 },
  offerRow: { display: 'flex', border: '1px solid #edf2f7', borderRadius: 14, overflow: 'hidden', background: '#fcfdfd', flexWrap: 'wrap' },
  catStripe: { width: 4, flexShrink: 0 },
  offerMain: { flex: '1 1 400px', padding: 18 },
  offerTitle: { fontSize: 15, fontWeight: 700, color: '#2d3748', margin: '0 0 6px 0' },
  offerMeta: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#718096', flexWrap: 'wrap' },
  companySpan: { fontWeight: 600, color: '#1a5a7a' },
  metaDivider: { color: '#cbd5e0' },
  contractBadge: { background: '#edf2f7', padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700, textTransform: 'uppercase' },
  salaryText: { margin: '8px 0 0', fontSize: 12, color: '#4a5568', fontWeight: 500 },
  offerAiPanel: { flex: '1 1 280px', background: 'linear-gradient(135deg, #f7fafc, #f0f4f8)', padding: 18, borderLeft: '1px solid #edf2f7', display: 'flex', flexDirection: 'column', justifyContent: 'center' },
  aiPanelTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 8 },
  categoryTag: { fontSize: 12, fontWeight: 700 },
  scoreBadge: { fontSize: 12, fontWeight: 700, padding: '3px 9px', borderRadius: 8 },
  aiSummaryText: { margin: 0, fontSize: 12, color: '#4a5568', lineHeight: 1.5 },
  centerContainer: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' },
  spinner: { width: 36, height: 36, border: '4px solid #f3f3f3', borderTop: '4px solid #00AADD', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: 14 },
  loadingText: { color: '#4a5568', fontWeight: 600 },
  errorText: { color: '#ff4d4d', fontWeight: 700, fontSize: 16, margin: 0, marginBottom: 8 },
  emptyState: { padding: 40, textAlign: 'center', color: '#718096', background: '#f7fafc', borderRadius: 12, border: '1px dashed #cbd5e0' },
};

export default Dashboard;
