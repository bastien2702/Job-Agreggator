import React, { useState, useRef } from 'react';
import axios from 'axios';

const CATEGORY_COLORS = {
  'Opérations Aéro':  '#00AADD',
  'Data Science / IA': '#8A4FFF',
  'UI/UX & Frontend':  '#00C896',
  'Web Engineering':   '#FFB800',
  'DevOps & Cloud':    '#FF6B6B',
};

const HARD_SKILL_COLORS = ['#00AADD', '#8A4FFF', '#00C896', '#FFB800', '#FF6B6B', '#3498DB', '#E74C3C', '#1ABC9C'];
const SOFT_SKILL_COLORS = ['#F39C12', '#9B59B6', '#27AE60', '#E67E22', '#2ECC71', '#8E44AD', '#16A085', '#D35400'];

const CVBot = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();

  const handleFile = (selected) => {
    if (!selected) return;
    if (selected.type !== 'application/pdf' && !selected.name.endsWith('.pdf')) {
      setError('Seuls les fichiers PDF sont acceptés.');
      return;
    }
    setError('');
    setResult(null);
    setFile(selected);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    handleFile(dropped);
  };

  const analyze = async () => {
    if (!file) return;
    setError('');
    setLoading(true);
    setResult(null);
    try {
      const form = new FormData();
      form.append('cv', file);
      const res = await axios.post('/api/cv/analyze-pdf', form);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de l\'analyse. Vérifie que le backend est démarré.');
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = result
    ? result.score >= 80 ? '#00C896' : result.score >= 60 ? '#FFB800' : '#FF6B6B'
    : '#00AADD';

  return (
    <div style={styles.page}>
      <div style={styles.blob1} />
      <div style={styles.blob2} />

      <div style={styles.container}>
        <header style={styles.header}>
          <h1 style={styles.title}>Bot CV</h1>
          <p style={styles.subtitle}>
            Importe ton CV en PDF. L'IA analyse tes compétences, corrige les erreurs et te donne un score avec des conseils.
          </p>
        </header>

        {/* Zone d'upload PDF */}
        <div style={styles.inputCard}>
          <div
            style={{
              ...styles.dropZone,
              borderColor: dragging ? '#00AADD' : file ? '#00C896' : 'rgba(0,170,221,0.35)',
              background: dragging ? 'rgba(0,170,221,0.06)' : file ? 'rgba(0,200,150,0.04)' : 'rgba(255,255,255,0.5)',
            }}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current.click()}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,application/pdf"
              style={{ display: 'none' }}
              onChange={(e) => handleFile(e.target.files[0])}
            />
            {file ? (
              <>
                <div style={styles.dropIcon}>✅</div>
                <div style={styles.dropFilename}>{file.name}</div>
                <div style={styles.dropHint}>Cliquer pour changer de fichier</div>
              </>
            ) : (
              <>
                <div style={styles.dropIcon}>📄</div>
                <div style={styles.dropTitle}>Glisse ton CV PDF ici</div>
                <div style={styles.dropHint}>ou clique pour sélectionner un fichier .pdf</div>
              </>
            )}
          </div>

          {error && <div style={styles.errorBox}>{error}</div>}

          <div style={styles.inputFooter}>
            {file && !loading && (
              <button style={styles.clearBtn} onClick={() => { setFile(null); setResult(null); }}>
                ✕ Supprimer
              </button>
            )}
            <button
              style={{ ...styles.analyzeBtn, opacity: loading || !file ? 0.6 : 1, marginLeft: 'auto' }}
              onClick={analyze}
              disabled={loading || !file}
            >
              {loading ? '⏳ Analyse en cours...' : '🔍 Analyser mon CV'}
            </button>
          </div>
        </div>

        {/* Résultats */}
        {result && (
          <div style={styles.results}>
            {/* Score + Catégorie */}
            <div style={styles.scoreRow}>
              <div style={styles.scoreCard}>
                <div style={{ ...styles.scoreCircle, borderColor: scoreColor, color: scoreColor }}>
                  <span style={styles.scoreNum}>{result.score}</span>
                  <span style={styles.scorePct}>/ 100</span>
                </div>
                <div>
                  <p style={styles.scoreLabel}>Score CV</p>
                  <p style={{ ...styles.scoreSub, color: scoreColor }}>
                    {result.score >= 80 ? 'Excellent !' : result.score >= 60 ? 'Bien, peut être amélioré' : 'À renforcer'}
                  </p>
                </div>
              </div>

              <div style={styles.categoryCard}>
                <span style={{ ...styles.categoryBadge, background: `${CATEGORY_COLORS[result.category]}22`, color: CATEGORY_COLORS[result.category], borderColor: CATEGORY_COLORS[result.category] }}>
                  🏷️ {result.category}
                </span>
                <p style={styles.categoryLabel}>Profil détecté</p>
                <p style={styles.categorySub}>Basé sur tes hard skills identifiées</p>
              </div>
            </div>

            {/* Corrections */}
            {result.corrections.length > 0 && (
              <div style={styles.section}>
                <h2 style={styles.sectionTitle}>✏️ Corrections automatiques ({result.corrections.length})</h2>
                <div style={styles.correctionsList}>
                  {result.corrections.map((c, i) => (
                    <div key={i} style={styles.correctionItem}>
                      <span style={styles.wrongWord}>{c.wrong}</span>
                      <span style={styles.arrow}>→</span>
                      <span style={styles.rightWord}>{c.right}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {result.corrections.length === 0 && (
              <div style={styles.noCorrections}>
                ✅ Aucune faute d'orthographe technique détectée !
              </div>
            )}

            {/* Hard Skills */}
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>🛠️ Compétences techniques ({result.hardSkills.length})</h2>
              {result.hardSkills.length === 0 ? (
                <p style={styles.emptyMsg}>Aucune compétence technique détectée. Ajoute des langages, frameworks et outils.</p>
              ) : (
                <div style={styles.skillsGrid}>
                  {result.hardSkills.map((skill, i) => (
                    <div
                      key={skill}
                      style={{
                        ...styles.skillChip,
                        background: `${HARD_SKILL_COLORS[i % HARD_SKILL_COLORS.length]}18`,
                        color: HARD_SKILL_COLORS[i % HARD_SKILL_COLORS.length],
                        borderColor: `${HARD_SKILL_COLORS[i % HARD_SKILL_COLORS.length]}44`,
                      }}
                    >
                      {skill}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Soft Skills */}
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>🧠 Soft Skills ({result.softSkills.length})</h2>
              {result.softSkills.length === 0 ? (
                <p style={styles.emptyMsg}>Aucun soft skill détecté. Mentionne communication, autonomie, leadership...</p>
              ) : (
                <div style={styles.skillsGrid}>
                  {result.softSkills.map((skill, i) => (
                    <div
                      key={skill}
                      style={{
                        ...styles.skillChip,
                        background: `${SOFT_SKILL_COLORS[i % SOFT_SKILL_COLORS.length]}18`,
                        color: SOFT_SKILL_COLORS[i % SOFT_SKILL_COLORS.length],
                        borderColor: `${SOFT_SKILL_COLORS[i % SOFT_SKILL_COLORS.length]}44`,
                      }}
                    >
                      {skill}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Suggestions */}
            {result.suggestions.length > 0 && (
              <div style={styles.section}>
                <h2 style={styles.sectionTitle}>💡 Suggestions d'amélioration</h2>
                <div style={styles.suggestionsList}>
                  {result.suggestions.map((s, i) => (
                    <div key={i} style={styles.suggestionItem}>
                      <span style={styles.suggestionBullet}>→</span>
                      <span>{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  page: { minHeight: 'calc(100vh - 75px)', padding: '40px 24px 60px', position: 'relative', overflow: 'hidden' },
  blob1: { position: 'fixed', top: '5%', left: '5%', width: 350, height: 350, borderRadius: '50%', background: 'radial-gradient(circle, rgba(100,220,255,0.18), transparent 70%)', filter: 'blur(40px)', pointerEvents: 'none' },
  blob2: { position: 'fixed', bottom: '5%', right: '5%', width: 280, height: 280, borderRadius: '50%', background: 'radial-gradient(circle, rgba(138,79,255,0.15), transparent 70%)', filter: 'blur(35px)', pointerEvents: 'none' },
  container: { maxWidth: 860, margin: '0 auto', position: 'relative', zIndex: 1 },
  header: { marginBottom: 32 },
  title: { fontSize: 32, fontWeight: 900, color: '#1a5a7a', marginBottom: 10, fontFamily: 'Varela Round, sans-serif' },
  subtitle: { fontSize: 16, color: '#5a9ab5', lineHeight: 1.6 },
  inputCard: { background: 'rgba(255,255,255,0.82)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.9)', borderRadius: 24, padding: 28, boxShadow: '0 8px 32px rgba(0,150,220,0.08)', marginBottom: 28 },
  dropZone: {
    border: '2px dashed',
    borderRadius: 18,
    padding: '40px 24px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s',
    marginBottom: 18,
  },
  dropIcon: { fontSize: 42, marginBottom: 10 },
  dropTitle: { fontSize: 16, fontWeight: 800, color: '#1a3a4a', marginBottom: 6 },
  dropFilename: { fontSize: 15, fontWeight: 800, color: '#00C896', marginBottom: 4 },
  dropHint: { fontSize: 13, color: '#718096' },
  inputFooter: { display: 'flex', alignItems: 'center', marginTop: 4 },
  clearBtn: { background: 'rgba(255,100,100,0.1)', border: '1px solid rgba(255,100,100,0.3)', borderRadius: 10, padding: '7px 12px', fontSize: 13, fontWeight: 700, color: '#cc4444', cursor: 'pointer', fontFamily: 'Nunito, sans-serif' },
  analyzeBtn: { background: 'linear-gradient(135deg, #00AADD, #8A4FFF)', border: 'none', borderRadius: 14, padding: '12px 28px', fontSize: 15, fontWeight: 800, color: 'white', cursor: 'pointer', fontFamily: 'Nunito, sans-serif', boxShadow: '0 4px 16px rgba(0,150,220,0.25)' },
  errorBox: { marginTop: 12, background: 'rgba(255,100,100,0.1)', border: '1px solid rgba(255,100,100,0.3)', borderRadius: 12, padding: '10px 14px', fontSize: 13, color: '#cc4444', fontWeight: 700 },
  results: { display: 'flex', flexDirection: 'column', gap: 20 },
  scoreRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  scoreCard: { background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.9)', borderRadius: 20, padding: 24, display: 'flex', alignItems: 'center', gap: 20, boxShadow: '0 4px 16px rgba(0,0,0,0.04)' },
  scoreCircle: { width: 80, height: 80, borderRadius: '50%', border: '4px solid', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  scoreNum: { fontSize: 28, fontWeight: 900, lineHeight: 1 },
  scorePct: { fontSize: 12, fontWeight: 600 },
  scoreLabel: { fontSize: 14, fontWeight: 800, color: '#1a3a4a', margin: '0 0 4px' },
  scoreSub: { fontSize: 13, fontWeight: 700, margin: 0 },
  categoryCard: { background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.9)', borderRadius: 20, padding: 24, display: 'flex', flexDirection: 'column', gap: 6, boxShadow: '0 4px 16px rgba(0,0,0,0.04)' },
  categoryBadge: { display: 'inline-block', fontSize: 14, fontWeight: 800, padding: '8px 16px', borderRadius: 999, border: '2px solid', width: 'fit-content' },
  categoryLabel: { fontSize: 14, fontWeight: 800, color: '#1a3a4a', margin: 0 },
  categorySub: { fontSize: 12, color: '#718096', margin: 0 },
  section: { background: 'rgba(255,255,255,0.82)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.9)', borderRadius: 20, padding: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.03)' },
  sectionTitle: { fontSize: 16, fontWeight: 800, color: '#1a5a7a', marginBottom: 16, marginTop: 0 },
  correctionsList: { display: 'flex', flexDirection: 'column', gap: 8 },
  correctionItem: { display: 'flex', alignItems: 'center', gap: 10, padding: '8px 14px', background: 'rgba(255,240,200,0.4)', borderRadius: 10, border: '1px solid rgba(255,184,0,0.2)', fontSize: 14 },
  wrongWord: { color: '#cc4444', fontWeight: 700, textDecoration: 'line-through' },
  arrow: { color: '#718096', fontWeight: 700 },
  rightWord: { color: '#00C896', fontWeight: 800 },
  noCorrections: { background: 'rgba(0,200,150,0.08)', border: '1px solid rgba(0,200,150,0.25)', borderRadius: 14, padding: '12px 18px', fontSize: 14, fontWeight: 700, color: '#00C896' },
  skillsGrid: { display: 'flex', flexWrap: 'wrap', gap: 10 },
  skillChip: { display: 'inline-flex', alignItems: 'center', padding: '6px 16px', borderRadius: 999, fontSize: 13, fontWeight: 700, border: '1px solid', fontFamily: 'Nunito, sans-serif' },
  emptyMsg: { color: '#718096', fontSize: 14, fontStyle: 'italic', margin: 0 },
  suggestionsList: { display: 'flex', flexDirection: 'column', gap: 10 },
  suggestionItem: { display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 14, color: '#2d3748', lineHeight: 1.5 },
  suggestionBullet: { color: '#00AADD', fontWeight: 800, flexShrink: 0, marginTop: 1 },
};

export default CVBot;
