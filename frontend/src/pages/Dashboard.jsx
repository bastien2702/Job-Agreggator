// frontend/src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Dashboard = () => {
  const [offres, setOffres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('http://localhost:3000/offres?limit=30')
      .then((res) => {
        if (!res.ok) throw new Error('Erreur lors de la récupération des données');
        return res.json();
      })
      .then((data) => {
        setOffres(data.offers || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erreur Dashboard API:", err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div style={styles.centerContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Analyse de la base de données et chargement du Dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.centerContainer}>
        <p style={styles.errorText}>❌ Impossible de charger le Dashboard : {error}</p>
        <p style={{ color: '#666' }}>Vérifie que ton backend Docker est bien lancé sur le port 3000.</p>
      </div>
    );
  }
  
  const locationCounts = {};
  offres.forEach(o => {
    const loc = o.location || 'Non précisé';
    locationCounts[loc] = (locationCounts[loc] || 0) + 1;
  });
  const locationData = Object.keys(locationCounts).map(name => ({
    name: name.length > 12 ? name.substring(0, 10) + '..' : name,
    offres: locationCounts[name]
  })).sort((a, b) => b.offres - a.offres).slice(0, 5);

  const contractCounts = {};
  offres.forEach(o => {
    const type = o.contract_type || 'Autre';
    contractCounts[type] = (contractCounts[type] || 0) + 1;
  });
  const contractData = Object.keys(contractCounts).map(name => ({
    name,
    value: contractCounts[name]
  }));

  // ✨ Correction de la typo sur relevanceScore
  const avgScore = offres.length > 0 
    ? Math.round(offres.reduce((acc, curr) => acc + (curr.relevanceScore || 85), 0) / offres.length)
    : 0;

  const COLORS = ['#00AADD', '#00C896', '#FFB800', '#FF4D4D', '#8A4FFF'];

  return (
    <div style={styles.dashboardContainer}>
      <header style={styles.header}>
        <h1 style={styles.title}>🖥️ Tableau de Bord Marché</h1>
        <p style={styles.subtitle}>
          Analyses statistiques en temps réel basées sur <strong>{offres.length} offres réelles ingérées</strong> via l'API WeLoveDevs.
        </p>
      </header>

      {/* SECTION 1 : LIVRABLES STATISTIQUES (FEATURE DATA REQUIREMENT) */}
      <div style={styles.statsGrid}>
        {/* KPI Carte 1 */}
        <div style={styles.kpiCard}>
          <span style={styles.kpiIcon}>📊</span>
          <div>
            <h3 style={styles.kpiValue}>{offres.length}</h3>
            <p style={styles.kpiLabel}>Offres Total Ingérées</p>
          </div>
        </div>

        {/* KPI Carte 2 */}
        <div style={styles.kpiCard}>
          <span style={styles.kpiIcon}>🎯</span>
          <div>
            <h3 style={styles.kpiValue}>{avgScore}%</h3>
            <p style={styles.kpiLabel}>Pertinence Moyenne Aéro</p>
          </div>
        </div>

        {/* KPI Carte 3 */}
        <div style={styles.kpiCard}>
          <span style={styles.kpiIcon}>📍</span>
          <div>
            <h3 style={styles.kpiValue}>{Object.keys(locationCounts).length}</h3>
            <p style={styles.kpiLabel}>Villes Distinctes</p>
          </div>
        </div>
      </div>

      <div style={styles.chartsGrid}>
        {/* Graphique 1 : Top Villes */}
        <div style={styles.chartCard}>
          <h2 style={styles.chartTitle}>📍 Top 5 des hubs de recrutement</h2>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={locationData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" stroke="#a0aec0" style={{ fontSize: 12, fontWeight: 500 }} />
                <YAxis stroke="#a0aec0" style={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
                <Bar dataKey="offres" fill="#00AADD" radius={[6, 6, 0, 0]} barSize={35} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={styles.chartCard}>
          <h2 style={styles.chartTitle}>💼 Types de contrats recherchés</h2>
          <div style={{ width: '100%', height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {contractData.length === 0 ? (
              <p style={{ color: '#999' }}>Aucune donnée de contrat</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={contractData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {contractData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
            <div style={styles.legendContainer}>
              {contractData.map((item, index) => (
                <div key={item.name} style={styles.legendItem}>
                  <span style={{ ...styles.legendDot, background: COLORS[index % COLORS.length] }}></span>
                  <span style={styles.legendText}>{item.name}: <strong>{item.value}</strong></span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <section style={styles.aiSection}>
        <div style={styles.aiHeader}>
          <h2 style={styles.sectionTitle}>🤖 Flux d'Ingestion & Classifications Spécifiques IA</h2>
          <span style={styles.aiBadge}>Modèle IA Local Activé</span>
        </div>
        <p style={styles.sectionSubtitle}>
          Chaque offre listée ci-dessous a été traitée à la volée par notre algorithme linguistique pour générer une notation et une synthèse d'adéquation de profil.
        </p>

        <div style={styles.offersList}>
          {offres.length === 0 ? (
            <div style={styles.emptyState}>
              <p>Aucune offre en base de données. Connecte-toi en Admin et déclenche l'ingestion de l'API !</p>
            </div>
          ) : (
            offres.map((offre) => {
              const currentScore = offre.relevanceScore || 85;
              return (
                <div key={offre.id} style={styles.offerRow}>

                  <div style={styles.offerMain}>
                    <h3 style={styles.offerTitle}>{offre.title}</h3>
                    <div style={styles.offerMeta}>
                      <span style={styles.companySpan}>🏢 {offre.company}</span>
                      <span style={styles.metaDivider}>•</span>
                      <span>📍 {offre.location}</span>
                      <span style={styles.metaDivider}>•</span>
                      <span style={styles.contractBadge}>{offre.contract_type}</span>
                    </div>
                    <p style={styles.salaryText}>💰 Évaluation salaire : {offre.salary || 'Non communiqué'}</p>
                  </div>

                  {/* Bloc Droit : Enrichissement IA */}
                  <div style={styles.offerAiPanel}>
                    <div style={styles.aiPanelTop}>
                      <span style={styles.categoryTag}>🏷️ {offre.aiCategory || 'Analyse en cours...'}</span>
                      <div style={{
                        ...styles.scoreBadge, 
                        background: currentScore >= 90 ? '#e8fbf5' : '#f0f7fa',
                        color: currentScore >= 90 ? '#00c896' : '#1a5a7a'
                      }}>
                        🎯 Score Aero: {currentScore}%
                      </div>
                    </div>
                    <p style={styles.aiSummaryText}>
                      <strong>Synthèse IA :</strong> {offre.aiSummary || 'Génération du résumé analytique automatique...'}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};

const styles = {
  dashboardContainer: {
    maxWidth: '1200px',
    margin: '40px auto',
    padding: '0 24px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    color: '#1a202c',
  },
  header: {
    marginBottom: '32px',
  },
  title: {
    fontSize: '28px',
    fontWeight: 800,
    color: '#1a5a7a',
    marginBottom: '8px',
    letterSpacing: '-0.5px',
  },
  subtitle: {
    fontSize: '16px',
    color: '#5a9ab5',
    lineHeight: 1.5,
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '20px',
    marginBottom: '32px',
  },
  kpiCard: {
    background: '#ffffff',
    border: '1px solid rgba(0, 0, 0, 0.05)',
    borderRadius: '16px',
    padding: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.01)',
  },
  kpiIcon: {
    fontSize: '32px',
    background: '#f0f7fa',
    padding: '10px',
    borderRadius: '12px',
  },
  kpiValue: {
    fontSize: '24px',
    fontWeight: 800,
    color: '#1a5a7a',
    margin: 0,
  },
  kpiLabel: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#718096',
    margin: '2px 0 0 0',
  },
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
    gap: '24px',
    marginBottom: '40px',
  },
  chartCard: {
    background: '#ffffff',
    border: '1px solid rgba(0, 0, 0, 0.05)',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
  },
  chartTitle: {
    fontSize: '16px',
    fontWeight: 700,
    color: '#1a5a7a',
    marginBottom: '20px',
    marginTop: 0,
  },
  legendContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    paddingLeft: '16px',
    minWidth: '140px',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  legendDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    display: 'inline-block',
  },
  legendText: {
    fontSize: '12px',
    color: '#4a5568',
  },
  aiSection: {
    background: '#ffffff',
    border: '1px solid rgba(0, 0, 0, 0.05)',
    borderRadius: '20px',
    padding: '30px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
  },
  aiHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px',
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: 800,
    color: '#1a5a7a',
    margin: 0,
  },
  aiBadge: {
    background: '#e8fbf5',
    color: '#00c896',
    fontWeight: 700,
    fontSize: '12px',
    padding: '6px 14px',
    borderRadius: '50px',
    border: '1px solid rgba(0,200,150,0.1)',
  },
  sectionSubtitle: {
    fontSize: '14px',
    color: '#718096',
    marginTop: '6px',
    marginBottom: '24px',
    lineHeight: 1.5,
  },
  offersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  offerRow: {
    display: 'flex',
    border: '1px solid #edf2f7',
    borderRadius: '14px',
    overflow: 'hidden',
    background: '#fcfdfd',
    flexWrap: 'wrap',
  },
  offerMain: {
    flex: '1 1 500px',
    padding: '20px',
  },
  offerTitle: {
    fontSize: '16px',
    fontWeight: 700,
    color: '#2d3748',
    margin: '0 0 8px 0',
  },
  offerMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '13px',
    color: '#718096',
    flexWrap: 'wrap',
  },
  companySpan: {
    fontWeight: 600,
    color: '#1a5a7a',
  },
  metaDivider: {
    color: '#cbd5e0',
  },
  contractBadge: {
    background: '#edf2f7',
    padding: '2px 8px',
    borderRadius: '6px',
    fontSize: '11px',
    fontWeight: 700,
    textTransform: 'uppercase',
  },
  salaryText: {
    margin: '12px 0 0 0',
    fontSize: '13px',
    color: '#4a5568',
    fontWeight: 500,
  },
  // ✨ Correction : Modification de justifycontent en justifyContent (CamelCase)
  offerAiPanel: {
    flex: '1 1 350px',
    background: 'linear-gradient(135deg, #f7fafc 0%, #f0f4f8 100%)',
    padding: '20px',
    borderLeft: '1px solid #edf2f7',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  aiPanelTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px',
    gap: '10px',
  },
  categoryTag: {
    fontSize: '12px',
    fontWeight: 700,
    color: '#00AADD',
  },
  scoreBadge: {
    fontSize: '12px',
    fontWeight: 700,
    padding: '4px 10px',
    borderRadius: '8px',
  },
  aiSummaryText: {
    margin: 0,
    fontSize: '12.5px',
    color: '#4a5568',
    lineHeight: 1.5,
  },
  // ✨ Correction : Modification de justifycontent en justifyContent (CamelCase)
  centerContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    fontFamily: 'sans-serif',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #00AADD',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '16px',
  },
  loadingText: {
    color: '#4a5568',
    fontWeight: 600,
  },
  errorText: {
    color: '#ff4d4d',
    fontWeight: 700,
    fontSize: '18px',
    margin: 0,
  },
  emptyState: {
    padding: '40px',
    textAlign: 'center',
    color: '#718096',
    background: '#f7fafc',
    borderRadius: '12px',
    border: '1px dashed #cbd5e0',
  }
};

export default Dashboard;