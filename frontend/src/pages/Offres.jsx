import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import OfferCard from '../components/OfferCard';
import axios from 'axios';

const CONTRACT_TYPES = ['Tous types', 'CDI', 'CDD', 'Stage', 'Alternance', 'Freelance'];

const CATEGORIES = [
  { name: 'Toutes',            color: '#1a5a7a', emoji: '🌐' },
  { name: 'Opérations Aéro',  color: '#00C896', emoji: '✈️' },  // vert
  { name: 'Data Science / IA', color: '#0099CC', emoji: '🤖' }, // bleu
  { name: 'UI/UX & Frontend',  color: '#F7C948', emoji: '🎨' }, // jaune
  { name: 'Web Engineering',   color: '#FF9800', emoji: '⚙️' }, // orange
  { name: 'DevOps & Cloud',    color: '#FF4D4D', emoji: '☁️' }, // rouge
];

const COLOR_ORDER = [
  { name: 'DevOps & Cloud',    color: '#FF4D4D', emoji: '☁️',  dot: '🔴' },
  { name: 'Web Engineering',   color: '#FF9800', emoji: '⚙️',  dot: '🟠' },
  { name: 'UI/UX & Frontend',  color: '#F7C948', emoji: '🎨',  dot: '🟡' },
  { name: 'Opérations Aéro',  color: '#00C896', emoji: '✈️',  dot: '🟢' },
  { name: 'Data Science / IA', color: '#0099CC', emoji: '🤖',  dot: '🔵' },
];

const PERSONALITY_TO_CATEGORY = {
  rouge:  'DevOps & Cloud',
  orange: 'Web Engineering',
  jaune:  'UI/UX & Frontend',
  vert:   'Opérations Aéro',
  bleu:   'Data Science / IA',
  violet: 'Opérations Aéro',
};

const PERSONALITY_COLORS = {
  rouge:  '#FF4D4D',
  orange: '#FF9800',
  jaune:  '#F7C948',
  vert:   '#00C896',
  bleu:   '#0099CC',
  violet: '#9B59B6',
};

const Offres = () => {
  const { search: queryString } = useLocation();
  const navigate = useNavigate();

  const getParams = () => new URLSearchParams(queryString);

  const [searchVal, setSearchVal]     = useState(getParams().get('search') || '');
  const [locationVal, setLocationVal] = useState(getParams().get('location') || '');
  const [contractType, setContractType] = useState(getParams().get('contract_type') || 'Tous types');
  const [activeCategory, setActiveCategory] = useState(getParams().get('category') || 'Toutes');
  const [sortBy, setSortBy] = useState(getParams().get('sort_by') || 'color');
  const [offers, setOffers]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [total, setTotal]       = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(Number(getParams().get('page')) || 1);

  const userPersonality  = localStorage.getItem('personality');
  const userCategory     = PERSONALITY_TO_CATEGORY[userPersonality] || null;
  const personalityColor = PERSONALITY_COLORS[userPersonality] || '#00AADD';

  useEffect(() => {
    const p = getParams();
    setSearchVal(p.get('search') || '');
    setLocationVal(p.get('location') || '');
    setContractType(p.get('contract_type') || 'Tous types');
    setActiveCategory(p.get('category') || 'Toutes');
    setSortBy(p.get('sort_by') || 'color');
    setCurrentPage(Number(p.get('page')) || 1);
  }, [queryString]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams(queryString);
    // Toujours 89 offres par page, peu importe le mode de tri
    if (!params.get('limit')) params.set('limit', '89');
    if (!params.get('page')) params.set('page', '1');
    axios.get(`/api/offres?${params.toString()}`)
      .then(res => {
        setOffers(res.data.offers || []);
        setTotal(res.data.pagination?.total || 0);
        setTotalPages(res.data.pagination?.totalPages || 1);
      })
      .catch(() => setOffers([]))
      .finally(() => setLoading(false));
  }, [queryString]);

  const handleFilter = (overrides = {}) => {
    const p = new URLSearchParams();
    const s   = overrides.search   !== undefined ? overrides.search   : searchVal;
    const l   = overrides.location !== undefined ? overrides.location : locationVal;
    const c   = overrides.contract !== undefined ? overrides.contract : contractType;
    const cat = overrides.category !== undefined ? overrides.category : activeCategory;
    const sb  = overrides.sort_by  !== undefined ? overrides.sort_by  : sortBy;
    if (s) p.set('search', s);
    if (l) p.set('location', l);
    if (c !== 'Tous types') p.set('contract_type', c);
    if (cat && cat !== 'Toutes') p.set('category', cat);
    p.set('sort_by', sb || 'color');
    p.set('page', '1');
    navigate(`/offres?${p.toString()}`);
  };

  const handlePage = (newPage) => {
    const p = getParams();
    p.set('page', String(newPage));
    if (!p.get('sort_by')) p.set('sort_by', 'color');
    navigate(`/offres?${p.toString()}`);
  };

  const handleReset = () => {
    setSearchVal('');
    setLocationVal('');
    setContractType('Tous types');
    setActiveCategory('Toutes');
    setSortBy('color');
    navigate('/offres?sort_by=color');
  };

  const handleCategoryClick = (catName) => {
    const next = catName === activeCategory ? 'Toutes' : catName;
    setActiveCategory(next);
    handleFilter({ category: next });
  };

  const activeSearch   = getParams().get('search');
  const activeContract = getParams().get('contract_type');
  const activeCat      = getParams().get('category');

  const pageTitle = activeSearch
    ? `Résultats pour "${activeSearch}"`
    : activeCat
    ? `Offres — ${activeCat}`
    : 'Toutes les offres';

  return (
    <div style={styles.page}>

      {/* Barre de filtres textuels */}
      <div style={styles.filterBar}>
        <input
          style={styles.input}
          placeholder="🔍 Poste, mots-clés..."
          value={searchVal}
          onChange={e => setSearchVal(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleFilter()}
        />
        <input
          style={styles.input}
          placeholder="📍 Ville, région..."
          value={locationVal}
          onChange={e => setLocationVal(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleFilter()}
        />
        <select
          style={styles.select}
          value={contractType}
          onChange={e => setContractType(e.target.value)}
        >
          {CONTRACT_TYPES.map(t => <option key={t}>{t}</option>)}
        </select>
        <select
          style={styles.select}
          value={sortBy}
          onChange={e => {
            setSortBy(e.target.value);
            handleFilter({ sort_by: e.target.value });
          }}
        >
          <option value="color">🎨 Trier par couleur</option>
          <option value="date">📅 Trier par date</option>
        </select>
        <button style={styles.btnPrimary} onClick={() => handleFilter()}>Filtrer</button>
        {(activeSearch || activeContract || activeCat) && (
          <button style={styles.btnReset} onClick={handleReset}>✕ Tout réinitialiser</button>
        )}
      </div>

      {/* Filtres couleur / catégorie */}
      <div style={styles.colorFilters}>
        {/* Bouton profil utilisateur si connecté */}
        {userCategory && (
          <button
            style={{
              ...styles.colorBtn,
              borderColor: personalityColor,
              background: activeCategory === userCategory
                ? personalityColor
                : `${personalityColor}18`,
              color: activeCategory === userCategory ? 'white' : personalityColor,
            }}
            onClick={() => handleCategoryClick(userCategory)}
          >
            🎯 Mon profil
          </button>
        )}

        {/* Tous les filtres catégorie */}
        {CATEGORIES.map(cat => (
          <button
            key={cat.name}
            style={{
              ...styles.colorBtn,
              borderColor: cat.color,
              background: activeCategory === cat.name
                ? cat.color
                : `${cat.color}18`,
              color: activeCategory === cat.name ? 'white' : cat.color,
            }}
            onClick={() => handleCategoryClick(cat.name)}
          >
            {cat.emoji} {cat.name}
          </button>
        ))}
      </div>

      {/* En-tête résultats */}
      <div style={styles.header}>
        <h1 style={styles.title}>{pageTitle}</h1>
        {!loading && <span style={styles.count}>{total} offre{total > 1 ? 's' : ''}</span>}
      </div>

      {(activeSearch || activeContract) && (
        <div style={styles.activeTags}>
          {activeSearch   && <span style={styles.tag}>🔍 {activeSearch}</span>}
          {activeContract && <span style={styles.tag}>💼 {activeContract}</span>}
        </div>
      )}

      {/* Grille d'offres */}
      {loading ? (
        <p style={styles.msg}>Chargement des offres...</p>
      ) : offers.length === 0 ? (
        <p style={styles.msg}>Aucune offre trouvée. Essaie d'autres filtres.</p>
      ) : sortBy === 'color' ? (
        (() => {
          const groups = COLOR_ORDER.map(cat => ({
            ...cat,
            items: offers.filter(o => o.ai_category === cat.name),
          })).filter(g => g.items.length > 0);
          const other = offers.filter(o => !COLOR_ORDER.find(c => c.name === o.ai_category));
          if (other.length > 0) groups.push({ name: 'Autres', color: '#9CA3AF', emoji: '📋', dot: '⚪', items: other });
          return groups.map(group => (
            <div key={group.name} style={styles.colorSection}>
              <div style={{ ...styles.sectionHeader, borderLeft: `4px solid ${group.color}` }}>
                <span style={styles.sectionEmoji}>{group.dot}</span>
                <span style={{ ...styles.sectionName, color: group.color }}>{group.emoji} {group.name}</span>
                <span style={{ ...styles.sectionCount, background: `${group.color}18`, color: group.color }}>
                  {group.items.length} offre{group.items.length > 1 ? 's' : ''}
                </span>
              </div>
              <div style={styles.grid}>
                {group.items.map(o => <OfferCard key={o.id} offer={o} />)}
              </div>
            </div>
          ));
        })()
      ) : (
        <div style={styles.grid}>
          {offers.map(o => <OfferCard key={o.id} offer={o} />)}
        </div>
      )}

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div style={styles.pagination}>
          <button
            style={{ ...styles.pageBtn, opacity: currentPage <= 1 ? 0.4 : 1 }}
            onClick={() => currentPage > 1 && handlePage(currentPage - 1)}
            disabled={currentPage <= 1}
          >
            ← Précédent
          </button>

          <div style={styles.pageNumbers}>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
              let page;
              if (totalPages <= 7) {
                page = i + 1;
              } else if (currentPage <= 4) {
                page = i + 1;
              } else if (currentPage >= totalPages - 3) {
                page = totalPages - 6 + i;
              } else {
                page = currentPage - 3 + i;
              }
              return (
                <button
                  key={page}
                  style={{
                    ...styles.pageNum,
                    background: page === currentPage ? '#00AADD' : 'rgba(255,255,255,0.7)',
                    color: page === currentPage ? 'white' : '#1a3a4a',
                    fontWeight: page === currentPage ? 800 : 600,
                  }}
                  onClick={() => handlePage(page)}
                >
                  {page}
                </button>
              );
            })}
          </div>

          <button
            style={{ ...styles.pageBtn, opacity: currentPage >= totalPages ? 0.4 : 1 }}
            onClick={() => currentPage < totalPages && handlePage(currentPage + 1)}
            disabled={currentPage >= totalPages}
          >
            Suivant →
          </button>

          <span style={styles.pageInfo}>
            Page {currentPage} / {totalPages} · {total} offre{total > 1 ? 's' : ''}
          </span>
        </div>
      )}
    </div>
  );
};

const styles = {
  page: { maxWidth: 1200, margin: '40px auto', padding: '0 24px 60px' },
  colorFilters: {
    display: 'flex',
    gap: 8,
    marginBottom: 18,
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  colorBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    border: '2px solid',
    borderRadius: 999,
    padding: '7px 16px',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    fontFamily: 'Nunito, sans-serif',
    whiteSpace: 'nowrap',
  },
  filterBar: {
    display: 'flex',
    gap: 10,
    marginBottom: 16,
    background: 'rgba(255,255,255,0.75)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    border: '1px solid rgba(255,255,255,0.9)',
    borderRadius: 18,
    padding: '14px 18px',
    boxShadow: '0 4px 20px rgba(0,150,220,0.08)',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  input: { flex: 1, minWidth: 140, border: '1px solid rgba(180,220,240,0.5)', borderRadius: 10, padding: '10px 14px', fontSize: 14, color: '#1a3a4a', background: 'rgba(255,255,255,0.7)', outline: 'none', fontFamily: 'Nunito, sans-serif', fontWeight: 600 },
  select: { border: '1px solid rgba(180,220,240,0.5)', borderRadius: 10, padding: '10px 14px', fontSize: 14, color: '#1a3a4a', background: 'rgba(255,255,255,0.7)', outline: 'none', cursor: 'pointer', fontFamily: 'Nunito, sans-serif', fontWeight: 600 },
  btnPrimary: { background: 'linear-gradient(135deg, #00AADD, #00CC88)', border: 'none', borderRadius: 10, padding: '10px 24px', fontSize: 14, fontWeight: 800, color: 'white', cursor: 'pointer', fontFamily: 'Nunito, sans-serif', whiteSpace: 'nowrap' },
  btnReset: { background: 'rgba(255,100,100,0.1)', border: '1px solid rgba(255,100,100,0.3)', borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 700, color: '#cc4444', cursor: 'pointer', fontFamily: 'Nunito, sans-serif', whiteSpace: 'nowrap' },
  header: { display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 16 },
  title: { fontSize: 26, fontWeight: 900, color: '#1a3a4a', fontFamily: 'Varela Round, sans-serif' },
  count: { fontSize: 14, color: '#5a9ab5', fontWeight: 600 },
  activeTags: { display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' },
  tag: { background: 'rgba(0,170,221,0.1)', border: '1px solid rgba(0,170,221,0.3)', borderRadius: 8, padding: '6px 12px', fontSize: 13, fontWeight: 700, color: '#0088aa' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 },
  msg: { color: '#4a8aaa', textAlign: 'center', padding: '60px 0', fontSize: 16 },
  colorSection: { marginBottom: 36 },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '12px 16px',
    marginBottom: 16,
    background: 'rgba(255,255,255,0.7)',
    backdropFilter: 'blur(12px)',
    borderRadius: 14,
    boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
  },
  sectionEmoji: { fontSize: 18 },
  sectionName: { fontSize: 16, fontWeight: 800, fontFamily: 'Varela Round, sans-serif', flex: 1 },
  sectionCount: { fontSize: 12, fontWeight: 700, padding: '4px 12px', borderRadius: 999, fontFamily: 'Nunito, sans-serif' },
  pagination: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 36,
    flexWrap: 'wrap',
  },
  pageBtn: {
    background: 'rgba(255,255,255,0.8)',
    border: '1.5px solid rgba(0,170,221,0.3)',
    borderRadius: 10,
    padding: '10px 20px',
    fontSize: 14,
    fontWeight: 700,
    color: '#0088aa',
    cursor: 'pointer',
    fontFamily: 'Nunito, sans-serif',
    transition: 'all 0.15s',
  },
  pageNumbers: {
    display: 'flex',
    gap: 6,
  },
  pageNum: {
    width: 38,
    height: 38,
    borderRadius: 10,
    border: '1.5px solid rgba(0,170,221,0.2)',
    fontSize: 14,
    cursor: 'pointer',
    transition: 'all 0.15s',
    fontFamily: 'Nunito, sans-serif',
  },
  pageInfo: {
    fontSize: 13,
    color: '#5a9ab5',
    fontWeight: 600,
    fontFamily: 'Nunito, sans-serif',
    marginLeft: 8,
  },
};

export default Offres;