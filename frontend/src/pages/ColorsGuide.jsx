import React from 'react';
import { useNavigate } from 'react-router-dom';

const COLORS_DATA = [
  {
    id: 'rouge',
    color: '#FF4D4D',
    gradient: 'linear-gradient(135deg, #FF4D4D, #CC2020)',
    emoji: '🔴',
    label: 'Rouge',
    tagline: 'Sortir de sa zone de confort',
    description:
      "Tu aimes les défis, tu postules même sans remplir tous les critères. Tu cherches à te dépasser et à évoluer rapidement dans des environnements exigeants.",
    category: 'DevOps & Cloud',
    traits: ['Resilient', 'Courageux', 'Ambitieux', 'Adaptable'],
    jobs: ['DevOps Engineer', 'SRE', 'Cloud Architect', 'Security Engineer'],
  },
  {
    id: 'orange',
    color: '#FF9800',
    gradient: 'linear-gradient(135deg, #FF9800, #CC6600)',
    emoji: '🟠',
    label: 'Orange',
    tagline: 'Ambitieux & Créatif',
    description:
      "Tu veux un poste où tu peux innover, proposer tes idées et construire quelque chose de nouveau. Tu combines créativité technique et vision produit.",
    category: 'Web Engineering',
    traits: ['Créatif', 'Innovant', 'Builder', 'Autonome'],
    jobs: ['Full Stack Developer', 'Backend Engineer', 'Tech Lead', 'Software Architect'],
  },
  {
    id: 'jaune',
    color: '#F7C948',
    gradient: 'linear-gradient(135deg, #F7C948, #C89A00)',
    emoji: '🟡',
    label: 'Jaune',
    tagline: 'Épanoui & Collaboratif',
    description:
      "Tu cherches un environnement bienveillant, une équipe soudée et un bon équilibre vie pro / perso. Tu aimes créer des interfaces qui parlent aux utilisateurs.",
    category: 'UI/UX & Frontend',
    traits: ['Empathique', 'Collaboratif', 'Créatif', 'User-first'],
    jobs: ['Frontend Developer', 'UX Designer', 'Product Designer', 'UI Developer'],
  },
  {
    id: 'vert',
    color: '#00C896',
    gradient: 'linear-gradient(135deg, #00C896, #009060)',
    emoji: '🟢',
    label: 'Vert',
    tagline: 'Stable & Engagé',
    description:
      "Tu privilégies la sécurité, l'impact concret et les missions qui ont du sens sur le long terme. Tu es fiable et tu préfères construire en profondeur.",
    category: 'Opérations Aéro',
    traits: ['Fiable', 'Rigoureux', 'Engagé', 'Méthodique'],
    jobs: ['Operations Engineer', 'Systems Analyst', 'Project Manager', 'IT Manager'],
  },
  {
    id: 'bleu',
    color: '#0099CC',
    gradient: 'linear-gradient(135deg, #0099CC, #005588)',
    emoji: '🔵',
    label: 'Bleu',
    tagline: 'Analytique & Expert',
    description:
      "Tu vises l'excellence technique, tu préfères les rôles où ton expertise est reconnue et approfondie. Tu aimes creuser les données pour en extraire du sens.",
    category: 'Data Science / IA',
    traits: ['Analytique', 'Précis', 'Expert', 'Curieux'],
    jobs: ['Data Scientist', 'ML Engineer', 'Data Analyst', 'AI Researcher'],
  },
  {
    id: 'violet',
    color: '#9B59B6',
    gradient: 'linear-gradient(135deg, #9B59B6, #6C2D8A)',
    emoji: '🟣',
    label: 'Violet',
    tagline: 'Visionnaire & Leader',
    description:
      "Tu cherches à avoir de l'impact, à évoluer vers des postes de responsabilité et à influencer la stratégie. Tu combines vision technique et leadership.",
    category: 'Opérations Aéro',
    traits: ['Leader', 'Stratège', 'Visionnaire', 'Influent'],
    jobs: ['CTO', 'Engineering Manager', 'Tech Director', 'Product Owner'],
  },
];

const ColorsGuide = () => {
  const navigate = useNavigate();

  return (
    <div style={styles.page}>
      <div style={styles.blob1} />
      <div style={styles.blob2} />

      <div style={styles.hero}>
        <h1 style={styles.heroTitle}>Le système de couleurs JobAero 🎨</h1>
        <p style={styles.heroSub}>
          Chaque couleur correspond à un profil de recherche d'emploi et à une catégorie d'offres.
          Choisis ta couleur dans ton profil pour filtrer automatiquement les offres qui te correspondent.
        </p>
        <div style={styles.heroBtns}>
          <button style={styles.btnPrimary} onClick={() => navigate('/quiz')}>
            🎨 Faire le quiz couleur
          </button>
          <button style={styles.btnSecondary} onClick={() => navigate('/profil')}>
            ⚙️ Modifier mon profil
          </button>
        </div>
      </div>

      <div style={styles.grid}>
        {COLORS_DATA.map(c => (
          <div key={c.id} style={{ ...styles.card, borderTop: `4px solid ${c.color}` }}>
            <div style={styles.cardTop}>
              <div style={{ ...styles.dot, background: c.gradient }}>
                <span style={styles.dotEmoji}>{c.emoji}</span>
              </div>
              <div>
                <h2 style={{ ...styles.colorName, color: c.color }}>{c.label}</h2>
                <p style={styles.tagline}>{c.tagline}</p>
              </div>
            </div>

            <p style={styles.description}>{c.description}</p>

            <div style={{ ...styles.categoryBadge, background: c.color + '18', color: c.color }}>
              🏷️ Catégorie : <strong>{c.category}</strong>
            </div>

            <div style={styles.traitsRow}>
              {c.traits.map(t => (
                <span key={t} style={{ ...styles.trait, borderColor: c.color + '55', color: c.color }}>
                  {t}
                </span>
              ))}
            </div>

            <div style={styles.jobsSection}>
              <p style={styles.jobsTitle}>Postes typiques :</p>
              <ul style={styles.jobsList}>
                {c.jobs.map(j => (
                  <li key={j} style={styles.jobItem}>→ {j}</li>
                ))}
              </ul>
            </div>

            <button
              style={{ ...styles.filterBtn, background: c.color }}
              onClick={() => navigate(`/offres?category=${encodeURIComponent(c.category)}`)}
            >
              Voir les offres {c.label.toLowerCase()}s →
            </button>
          </div>
        ))}
      </div>

      {/* Comment ça marche */}
      <div style={styles.howSection}>
        <h2 style={styles.howTitle}>Comment ça marche ?</h2>
        <div style={styles.howSteps}>
          {[
            { num: '1', title: 'Choisis ta couleur', desc: 'Via le quiz ou dans ton profil, sélectionne la couleur qui correspond à ta façon de chercher un emploi.' },
            { num: '2', title: 'Offres personnalisées', desc: 'Sur la page des offres, un bouton "🎯 Mon profil" apparaît pour filtrer instantanément les offres de ta catégorie.' },
            { num: '3', title: 'Explore & postule', desc: 'Parcours les offres filtrées et postule aux postes qui correspondent à ton profil et tes ambitions.' },
          ].map(step => (
            <div key={step.num} style={styles.step}>
              <div style={styles.stepNum}>{step.num}</div>
              <div>
                <h3 style={styles.stepTitle}>{step.title}</h3>
                <p style={styles.stepDesc}>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '48px 24px 80px',
    position: 'relative',
  },
  blob1: {
    position: 'fixed', top: '5%', right: '5%',
    width: 400, height: 400, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(0,170,221,0.08), transparent 70%)',
    filter: 'blur(50px)', pointerEvents: 'none', zIndex: 0,
  },
  blob2: {
    position: 'fixed', bottom: '5%', left: '5%',
    width: 350, height: 350, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(0,200,150,0.06), transparent 70%)',
    filter: 'blur(50px)', pointerEvents: 'none', zIndex: 0,
  },
  hero: {
    textAlign: 'center',
    marginBottom: 56,
    position: 'relative', zIndex: 1,
  },
  heroTitle: {
    fontSize: 40,
    fontWeight: 900,
    color: '#1a3a4a',
    fontFamily: 'Varela Round, sans-serif',
    marginBottom: 16,
  },
  heroSub: {
    fontSize: 16,
    color: '#5a9ab5',
    fontWeight: 500,
    maxWidth: 640,
    margin: '0 auto 28px',
    lineHeight: 1.7,
  },
  heroBtns: {
    display: 'flex',
    gap: 12,
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  btnPrimary: {
    background: 'linear-gradient(135deg, #00AADD, #00CC88)',
    color: 'white',
    border: 'none',
    borderRadius: 14,
    padding: '14px 28px',
    fontSize: 15,
    fontWeight: 800,
    cursor: 'pointer',
    fontFamily: 'Nunito, sans-serif',
    boxShadow: '0 4px 16px rgba(0,170,221,0.3)',
  },
  btnSecondary: {
    background: 'rgba(255,255,255,0.8)',
    color: '#1a5a7a',
    border: '2px solid rgba(0,170,221,0.3)',
    borderRadius: 14,
    padding: '12px 24px',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'Nunito, sans-serif',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: 24,
    position: 'relative',
    zIndex: 1,
    marginBottom: 56,
  },
  card: {
    background: 'rgba(255,255,255,0.88)',
    backdropFilter: 'blur(16px)',
    border: '1px solid rgba(255,255,255,0.9)',
    borderRadius: 20,
    padding: 28,
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
  },
  cardTop: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
  },
  dot: {
    width: 56,
    height: 56,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
  },
  dotEmoji: {
    fontSize: 26,
  },
  colorName: {
    fontSize: 22,
    fontWeight: 900,
    fontFamily: 'Varela Round, sans-serif',
    margin: 0,
  },
  tagline: {
    fontSize: 13,
    color: '#5a9ab5',
    fontWeight: 600,
    margin: '2px 0 0',
  },
  description: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 1.7,
    margin: 0,
  },
  categoryBadge: {
    borderRadius: 10,
    padding: '10px 14px',
    fontSize: 13,
    fontWeight: 600,
  },
  traitsRow: {
    display: 'flex',
    gap: 6,
    flexWrap: 'wrap',
  },
  trait: {
    border: '1.5px solid',
    borderRadius: 999,
    padding: '4px 12px',
    fontSize: 12,
    fontWeight: 700,
    fontFamily: 'Nunito, sans-serif',
  },
  jobsSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  jobsTitle: {
    fontSize: 13,
    fontWeight: 700,
    color: '#9CA3AF',
    margin: 0,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  jobsList: {
    margin: 0,
    padding: 0,
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
  },
  jobItem: {
    fontSize: 13,
    color: '#374151',
    fontWeight: 500,
  },
  filterBtn: {
    color: 'white',
    border: 'none',
    borderRadius: 12,
    padding: '12px',
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'Nunito, sans-serif',
    marginTop: 4,
    transition: 'opacity 0.15s',
  },
  howSection: {
    background: 'rgba(255,255,255,0.88)',
    backdropFilter: 'blur(16px)',
    border: '1px solid rgba(255,255,255,0.9)',
    borderRadius: 24,
    padding: '36px 40px',
    position: 'relative',
    zIndex: 1,
  },
  howTitle: {
    fontSize: 24,
    fontWeight: 900,
    color: '#1a3a4a',
    fontFamily: 'Varela Round, sans-serif',
    marginTop: 0,
    marginBottom: 28,
  },
  howSteps: {
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  step: {
    display: 'flex',
    gap: 18,
    alignItems: 'flex-start',
  },
  stepNum: {
    width: 40,
    height: 40,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #00AADD, #00CC88)',
    color: 'white',
    fontSize: 18,
    fontWeight: 900,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: 800,
    color: '#1a3a4a',
    margin: '0 0 4px',
    fontFamily: 'Varela Round, sans-serif',
  },
  stepDesc: {
    fontSize: 14,
    color: '#5a9ab5',
    fontWeight: 500,
    margin: 0,
    lineHeight: 1.6,
  },
};

export default ColorsGuide;
