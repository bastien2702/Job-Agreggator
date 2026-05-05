import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const salaryData = [
  { range: '< 30k', count: 12 },
  { range: '30-40k', count: 28 },
  { range: '40-50k', count: 45 },
  { range: '50-60k', count: 32 },
  { range: '60-70k', count: 18 },
  { range: '> 70k', count: 8 },
];

const cityData = [
  { name: 'Paris', value: 45, color: '#00C896' },
  { name: 'Lyon', value: 18, color: '#6366F1' },
  { name: 'Marseille', value: 12, color: '#F97316' },
  { name: 'Toulouse', value: 10, color: '#EAB308' },
  { name: 'Nantes', value: 8, color: '#EC4899' },
  { name: 'Autres', value: 7, color: '#94A3B8' },
];

const contractData = [
  { type: 'CDI', count: 156 },
  { type: 'CDD', count: 42 },
  { type: 'Stage', count: 87 },
  { type: 'Alternance', count: 63 },
  { type: 'Freelance', count: 28 },
];

const Dashboard = ({ user }) => {
  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Dashboard</h1>
          <p style={styles.sub}>Bonjour {user?.email?.split('@')[0]} 👋</p>
        </div>
      </div>

      {/* Stats cards */}
      <div style={styles.statsGrid}>
        {[
          { label: 'Offres disponibles', value: '376', icon: '💼', color: '#E8FBF5', accent: '#00C896' },
          { label: 'Nouvelles aujourd\'hui', value: '24', icon: '✨', color: '#EEF2FF', accent: '#6366F1' },
          { label: 'Offres sauvegardées', value: '12', icon: '❤️', color: '#FFF1F2', accent: '#F43F5E' },
          { label: 'Candidatures', value: '5', icon: '📨', color: '#FFFBEB', accent: '#EAB308' },
        ].map((stat, i) => (
          <div key={i} style={{ ...styles.statCard, background: stat.color }}>
            <div style={{ ...styles.statIcon, background: stat.accent + '22' }}>
              <span style={{ fontSize: 20 }}>{stat.icon}</span>
            </div>
            <div>
              <p style={{ ...styles.statValue, color: stat.accent }}>{stat.value}</p>
              <p style={styles.statLabel}>{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div style={styles.chartsRow}>
        {/* Salary histogram */}
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Répartition des salaires</h3>
          <p style={styles.chartSub}>Nombre d'offres par tranche de salaire annuel</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={salaryData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="range" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.1)', fontSize: 13 }}
              />
              <Bar dataKey="count" fill="#00C896" radius={[6, 6, 0, 0]} name="Offres" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* City pie chart */}
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Répartition par ville</h3>
          <p style={styles.chartSub}>Distribution géographique des offres</p>
          <div style={styles.pieLayout}>
            <ResponsiveContainer width="50%" height={180}>
              <PieChart>
                <Pie
                  data={cityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {cityData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${v}%`} contentStyle={{ borderRadius: 10, border: 'none', fontSize: 13 }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={styles.legend}>
              {cityData.map((item, i) => (
                <div key={i} style={styles.legendItem}>
                  <div style={{ ...styles.legendDot, background: item.color }} />
                  <span style={styles.legendLabel}>{item.name}</span>
                  <span style={styles.legendValue}>{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Contract types chart */}
      <div style={styles.chartCardWide}>
        <h3 style={styles.chartTitle}>Offres par type de contrat</h3>
        <p style={styles.chartSub}>Comparaison du nombre d'offres selon le type de contrat</p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={contractData} layout="vertical" margin={{ top: 0, right: 20, left: 20, bottom: 0 }}>
            <XAxis type="number" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
            <YAxis dataKey="type" type="category" tick={{ fontSize: 12, fill: '#374151', fontWeight: 600 }} axisLine={false} tickLine={false} width={80} />
            <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.1)', fontSize: 13 }} />
            <Bar dataKey="count" radius={[0, 6, 6, 0]} name="Offres">
              {contractData.map((_, i) => (
                <Cell key={i} fill={['#00C896', '#6366F1', '#F97316', '#EAB308', '#EC4899'][i]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const styles = {
  page: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '32px 24px 60px',
    display: 'flex',
    flexDirection: 'column',
    gap: 24,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 28,
    fontWeight: 800,
    color: '#111827',
  },
  sub: {
    fontSize: 15,
    color: '#9CA3AF',
    marginTop: 4,
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 16,
  },
  statCard: {
    borderRadius: 16,
    padding: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: 14,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  statValue: {
    fontSize: 26,
    fontWeight: 800,
    lineHeight: 1,
  },
  statLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: 500,
    marginTop: 4,
  },
  chartsRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 16,
  },
  chartCard: {
    background: 'white',
    borderRadius: 16,
    padding: '24px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
  },
  chartCardWide: {
    background: 'white',
    borderRadius: 16,
    padding: '24px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: '#111827',
    marginBottom: 4,
  },
  chartSub: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 16,
  },
  pieLayout: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  legend: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: '50%',
    flexShrink: 0,
  },
  legendLabel: {
    fontSize: 13,
    color: '#374151',
    flex: 1,
    fontWeight: 500,
  },
  legendValue: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: 600,
  },
};

export default Dashboard;
