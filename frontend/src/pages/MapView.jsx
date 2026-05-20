import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import 'leaflet/dist/leaflet.css';

const CITY_COORDS = {
  // France
  'Paris': [48.8566, 2.3522],
  'Lyon': [45.7640, 4.8357],
  'Marseille': [43.2965, 5.3698],
  'Toulouse': [43.6047, 1.4442],
  'Bordeaux': [44.8378, -0.5792],
  'Nantes': [47.2184, -1.5536],
  'Strasbourg': [48.5734, 7.7521],
  'Lille': [50.6292, 3.0573],
  'Rennes': [48.1173, -1.6778],
  'Grenoble': [45.1885, 5.7245],
  'Montpellier': [43.6108, 3.8767],
  'Nice': [43.7102, 7.2620],
  'Toulon': [43.1242, 5.9280],
  'Angers': [47.4784, -0.5632],
  'Rouen': [49.4432, 1.0993],
  'Dijon': [47.3220, 5.0415],
  'Saint-Étienne': [45.4397, 4.3872],
  'Caen': [49.1829, -0.3707],
  'Metz': [49.1193, 6.1757],
  'Nancy': [48.6921, 6.1844],
  'Reims': [49.2583, 4.0317],
  'Orléans': [47.9029, 1.9039],
  'Tours': [47.3941, 0.6848],
  'Clermont-Ferrand': [45.7797, 3.0863],
  'Amiens': [49.8941, 2.2958],
  'Limoges': [45.8336, 1.2611],
  'Aix-en-Provence': [43.5297, 5.4474],
  'Besançon': [47.2378, 6.0241],
  'Pau': [43.2951, -0.3708],
  'Brest': [48.3905, -4.4860],
  'Perpignan': [42.6976, 2.8954],
  'Mulhouse': [47.7508, 7.3359],
  'Remote': [46.6034, 1.8883],
  'Télétravail': [46.6034, 1.8883],
  // Europe
  'Londres': [51.5074, -0.1278],
  'London': [51.5074, -0.1278],
  'Berlin': [52.5200, 13.4050],
  'Madrid': [40.4168, -3.7038],
  'Barcelone': [41.3851, 2.1734],
  'Barcelona': [41.3851, 2.1734],
  'Amsterdam': [52.3676, 4.9041],
  'Bruxelles': [50.8503, 4.3517],
  'Brussels': [50.8503, 4.3517],
  'Genève': [46.2044, 6.1432],
  'Geneva': [46.2044, 6.1432],
  'Zurich': [47.3769, 8.5417],
  'Lisbonne': [38.7169, -9.1399],
  'Lisbon': [38.7169, -9.1399],
  'Rome': [41.9028, 12.4964],
  'Milan': [45.4642, 9.1900],
  'Munich': [48.1351, 11.5820],
  'Hambourg': [53.5753, 10.0153],
  'Hamburg': [53.5753, 10.0153],
  'Vienne': [48.2082, 16.3738],
  'Vienna': [48.2082, 16.3738],
  'Stockholm': [59.3293, 18.0686],
  'Oslo': [59.9139, 10.7522],
  'Copenhague': [55.6761, 12.5683],
  'Copenhagen': [55.6761, 12.5683],
  'Dublin': [53.3498, -6.2603],
  'Luxembourg': [49.6116, 6.1319],
  'Lausanne': [46.5197, 6.6323],
  'Bâle': [47.5596, 7.5886],
  // Monde
  'New York': [40.7128, -74.0060],
  'San Francisco': [37.7749, -122.4194],
  'Montréal': [45.5017, -73.5673],
  'Montreal': [45.5017, -73.5673],
  'Toronto': [43.6532, -79.3832],
  'Dubai': [25.2048, 55.2708],
  'Singapour': [1.3521, 103.8198],
  'Singapore': [1.3521, 103.8198],
  'Tokyo': [35.6762, 139.6503],
};

const REGIONS = {
  // France
  'Île-de-France': ['Paris'],
  'Auvergne-Rhône-Alpes': ['Lyon', 'Grenoble', 'Saint-Étienne', 'Clermont-Ferrand'],
  'Provence-Alpes-Côte d\'Azur': ['Marseille', 'Nice', 'Toulon', 'Aix-en-Provence'],
  'Occitanie': ['Toulouse', 'Montpellier', 'Perpignan', 'Pau'],
  'Nouvelle-Aquitaine': ['Bordeaux', 'Limoges'],
  'Pays de la Loire': ['Nantes', 'Angers'],
  'Grand Est': ['Strasbourg', 'Metz', 'Nancy', 'Reims', 'Mulhouse'],
  'Hauts-de-France': ['Lille', 'Amiens'],
  'Bretagne': ['Rennes', 'Brest'],
  'Normandie': ['Rouen', 'Caen'],
  'Bourgogne-Franche-Comté': ['Dijon', 'Besançon'],
  'Centre-Val de Loire': ['Orléans', 'Tours'],
  // Europe
  'Royaume-Uni': ['Londres', 'London', 'Dublin'],
  'Allemagne': ['Berlin', 'Munich', 'Hambourg', 'Hamburg'],
  'Espagne': ['Madrid', 'Barcelone', 'Barcelona'],
  'Pays-Bas & Belgique': ['Amsterdam', 'Bruxelles', 'Brussels'],
  'Suisse': ['Genève', 'Geneva', 'Zurich', 'Lausanne', 'Bâle'],
  'Europe du Nord': ['Stockholm', 'Oslo', 'Copenhague', 'Copenhagen'],
  'Europe du Sud': ['Rome', 'Milan', 'Lisbonne', 'Lisbon'],
  'Autres Europe': ['Vienne', 'Vienna', 'Luxembourg'],
  // Monde
  'Amérique du Nord': ['New York', 'San Francisco', 'Montréal', 'Montreal', 'Toronto'],
  'Asie & Moyen-Orient': ['Dubai', 'Singapour', 'Singapore', 'Tokyo'],
  'Remote / Télétravail': ['Remote', 'Télétravail'],
};

const REGION_COLORS = [
  '#00AADD', '#00CC88', '#FF6B6B', '#FFB347', '#9B59B6',
  '#3498DB', '#E74C3C', '#2ECC71', '#F39C12', '#1ABC9C',
  '#E67E22', '#8E44AD', '#27AE60',
];

function FitBounds({ bounds }) {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.length > 0) {
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [bounds, map]);
  return null;
}

const CONTRACT_TYPES = ['Tous', 'CDI', 'CDD', 'Stage', 'Alternance', 'Freelance'];

const CONTRACT_COLORS = {
  'CDI': '#00C896',
  'CDD': '#6366F1',
  'Stage': '#F97316',
  'Alternance': '#EAB308',
  'Freelance': '#EC4899',
  'Tous': '#00AADD',
};

const MapView = () => {
  const navigate = useNavigate();
  const [offers, setOffers] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [selectedContract, setSelectedContract] = useState('Tous');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('http://localhost:3000/offres?limit=500')
      .then(res => setOffers(res.data.offers || []))
      .catch(() => setOffers([]))
      .finally(() => setLoading(false));
  }, []);

  const getCity = (offer) => {
    const loc = (offer.location || '').trim();
    return Object.keys(CITY_COORDS).find(c => loc.toLowerCase().includes(c.toLowerCase())) || null;
  };

  const offersByCity = {};
  for (const offer of offers) {
    const city = getCity(offer);
    if (city) {
      offersByCity[city] = (offersByCity[city] || []);
      offersByCity[city].push(offer);
    }
  }

  const contractFiltered = selectedContract === 'Tous'
    ? offers
    : offers.filter(o => (o.contract_type || '').toLowerCase() === selectedContract.toLowerCase());

  const activeCities = selectedRegion ? (REGIONS[selectedRegion] || []) : Object.keys(offersByCity);

  const filteredOffers = contractFiltered.filter(o =>
    !selectedRegion || activeCities.some(c => (o.location || '').toLowerCase().includes(c.toLowerCase()))
  );

  const markerBounds = activeCities
    .filter(c => CITY_COORDS[c] && offersByCity[c])
    .map(c => CITY_COORDS[c]);

  return (
    <div style={styles.page}>
      <div style={styles.bg} />
      <div style={styles.bgLayer} />

      <div style={styles.layout}>
        {/* Sidebar */}
        <div style={styles.sidebar}>
          <div style={styles.sidebarHeader}>
            <h2 style={styles.sidebarTitle}>🗺️ Carte des offres</h2>
            <p style={styles.sidebarSub}>
              {loading ? 'Chargement...' : `${filteredOffers.length} offre${filteredOffers.length > 1 ? 's' : ''} ${selectedRegion ? `en ${selectedRegion}` : 'partout en France'}`}
            </p>
          </div>

          {/* Filtre contrat */}
          <div style={styles.contractFilter}>
            {CONTRACT_TYPES.map(type => (
              <button
                key={type}
                onClick={() => setSelectedContract(type)}
                style={{
                  ...styles.contractBtn,
                  background: selectedContract === type ? CONTRACT_COLORS[type] : 'rgba(255,255,255,0.5)',
                  color: selectedContract === type ? 'white' : '#1a3a4a',
                  border: `1px solid ${selectedContract === type ? CONTRACT_COLORS[type] : 'rgba(255,255,255,0.7)'}`,
                }}
              >
                {type}
              </button>
            ))}
          </div>

          <div style={styles.regionList}>
            <button
              style={{ ...styles.regionBtn, ...(selectedRegion === null ? styles.regionBtnActive : {}) }}
              onClick={() => setSelectedRegion(null)}
            >
              🇫🇷 Toute la France
            </button>
            {Object.keys(REGIONS).map((region, i) => {
              const cities = REGIONS[region];
              const count = offers.filter(o => cities.some(c => (o.location || '').toLowerCase().includes(c.toLowerCase()))).length;
              return (
                <button
                  key={region}
                  style={{
                    ...styles.regionBtn,
                    ...(selectedRegion === region ? { ...styles.regionBtnActive, borderColor: REGION_COLORS[i % REGION_COLORS.length] } : {}),
                  }}
                  onClick={() => setSelectedRegion(region === selectedRegion ? null : region)}
                >
                  <span style={{ ...styles.regionDot, background: REGION_COLORS[i % REGION_COLORS.length] }} />
                  {region}
                  {count > 0 && <span style={styles.regionCount}>{count}</span>}
                </button>
              );
            })}
          </div>

          {/* Offer list */}
          <div style={styles.offerList}>
            {filteredOffers.slice(0, 30).map(o => (
              <div
                key={o.id}
                style={styles.offerItem}
                onClick={() => navigate(`/offres/${o.id}`)}
              >
                <div style={styles.offerTitle}>{o.title}</div>
                <div style={styles.offerMeta}>{o.company} • {o.location}</div>
                <span style={styles.offerBadge}>{o.contract_type}</span>
              </div>
            ))}
            {filteredOffers.length > 30 && (
              <p style={{ textAlign: 'center', color: '#5a9ab5', fontSize: 12, padding: '8px 0' }}>
                +{filteredOffers.length - 30} offres — <span style={{ cursor: 'pointer', textDecoration: 'underline' }} onClick={() => navigate('/offres')}>voir tout</span>
              </p>
            )}
          </div>
        </div>

        {/* Map */}
        <div style={styles.mapWrapper}>
          <MapContainer
            center={[48.0, 10.0]}
            zoom={4}
            style={{ width: '100%', height: '100%', borderRadius: '0 24px 24px 0' }}
            zoomControl={true}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />

            {markerBounds.length > 0 && <FitBounds bounds={markerBounds} />}

            {Object.entries(offersByCity).map(([city, cityOffers], i) => {
              const coords = CITY_COORDS[city];
              if (!coords) return null;
              const cityFilteredOffers = contractFiltered.filter(o =>
                (o.location || '').toLowerCase().includes(city.toLowerCase())
              );
              if (cityFilteredOffers.length === 0) return null;
              const isActive = !selectedRegion || activeCities.includes(city);
              const color = selectedContract !== 'Tous'
                ? CONTRACT_COLORS[selectedContract]
                : REGION_COLORS[Object.keys(REGIONS).findIndex(r => REGIONS[r].includes(city)) % REGION_COLORS.length] || '#00AADD';

              return (
                <CircleMarker
                  key={city}
                  center={coords}
                  radius={Math.min(8 + cityFilteredOffers.length * 2, 28)}
                  fillColor={isActive ? color : '#ccc'}
                  color={isActive ? color : '#aaa'}
                  fillOpacity={isActive ? 0.85 : 0.3}
                  weight={2}
                >
                  <Popup>
                    <div style={{ minWidth: 180 }}>
                      <strong style={{ fontSize: 14 }}>{city}</strong>
                      <p style={{ color: '#5a9ab5', margin: '4px 0 8px', fontSize: 12 }}>{cityOffers.length} offre{cityOffers.length > 1 ? 's' : ''}</p>
                      {cityOffers.slice(0, 4).map(o => (
                        <div
                          key={o.id}
                          style={{ cursor: 'pointer', padding: '4px 0', borderTop: '1px solid #eee', fontSize: 12 }}
                          onClick={() => navigate(`/offres/${o.id}`)}
                        >
                          <strong>{o.title}</strong>
                          <br /><span style={{ color: '#888' }}>{o.company}</span>
                        </div>
                      ))}
                      {cityOffers.length > 4 && (
                        <div
                          style={{ cursor: 'pointer', color: '#00AADD', fontSize: 11, marginTop: 4 }}
                          onClick={() => navigate(`/offres?location=${city}`)}
                        >
                          +{cityOffers.length - 4} autres offres →
                        </div>
                      )}
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: {
    height: 'calc(100vh - 70px)',
    position: 'relative',
    overflow: 'hidden',
  },
  bg: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(135deg, #a8edea 0%, #c2e9fb 100%)',
    zIndex: -2,
  },
  bgLayer: {
    position: 'absolute',
    inset: 0,
    background: 'radial-gradient(ellipse 120% 80% at 20% 10%, rgba(255,255,255,0.5) 0%, transparent 60%)',
    zIndex: -1,
  },
  layout: {
    display: 'flex',
    height: '100%',
    padding: 16,
    boxSizing: 'border-box',
    gap: 12,
    alignItems: 'stretch',
    minHeight: 0,
  },
  sidebar: {
    width: 320,
    flexShrink: 0,
    display: 'flex',
    flexDirection: 'column',
    background: 'linear-gradient(160deg, rgba(255,255,255,0.82), rgba(220,248,255,0.7))',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.9)',
    borderRadius: 24,
    boxShadow: '0 8px 32px rgba(0,150,220,0.12)',
    overflow: 'hidden',
  },
  sidebarHeader: {
    padding: '18px 18px 12px',
    borderBottom: '1px solid rgba(255,255,255,0.6)',
    flexShrink: 0,
  },
  sidebarTitle: {
    fontSize: 16,
    fontWeight: 800,
    color: '#0d3a52',
    margin: 0,
    fontFamily: 'Varela Round, sans-serif',
  },
  sidebarSub: {
    fontSize: 12,
    color: '#5a9ab5',
    margin: '4px 0 0',
    fontWeight: 600,
  },
  contractFilter: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 6,
    padding: '10px 12px',
    borderBottom: '1px solid rgba(255,255,255,0.6)',
    flexShrink: 0,
  },
  contractBtn: {
    borderRadius: 999,
    padding: '4px 12px',
    fontSize: 11,
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.15s',
    fontFamily: 'Nunito, sans-serif',
  },
  regionList: {
    padding: '10px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    flexShrink: 0,
    maxHeight: 280,
    overflowY: 'auto',
  },
  regionBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    background: 'rgba(255,255,255,0.5)',
    border: '1px solid rgba(255,255,255,0.7)',
    borderRadius: 10,
    padding: '7px 12px',
    fontSize: 12,
    fontWeight: 600,
    color: '#1a3a4a',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'all 0.15s',
  },
  regionBtnActive: {
    background: 'rgba(0,170,220,0.12)',
    border: '1px solid #00AADD',
    color: '#006a9a',
  },
  regionDot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    flexShrink: 0,
  },
  regionCount: {
    marginLeft: 'auto',
    background: 'rgba(0,150,220,0.12)',
    color: '#0099CC',
    borderRadius: 999,
    padding: '1px 7px',
    fontSize: 11,
    fontWeight: 700,
  },
  offerList: {
    flex: 1,
    overflowY: 'auto',
    padding: '8px 12px 12px',
    borderTop: '1px solid rgba(255,255,255,0.6)',
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  offerItem: {
    background: 'rgba(255,255,255,0.65)',
    border: '1px solid rgba(255,255,255,0.8)',
    borderRadius: 12,
    padding: '10px 12px',
    cursor: 'pointer',
    transition: 'transform 0.15s',
  },
  offerTitle: {
    fontSize: 12,
    fontWeight: 800,
    color: '#0d3a52',
    marginBottom: 2,
  },
  offerMeta: {
    fontSize: 11,
    color: '#5a9ab5',
    marginBottom: 4,
  },
  offerBadge: {
    background: '#E8FBF5',
    color: '#00C896',
    padding: '2px 8px',
    borderRadius: 999,
    fontSize: 10,
    fontWeight: 700,
  },
  mapWrapper: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    height: '100%',
    borderRadius: 24,
    overflow: 'hidden',
    boxShadow: '0 8px 32px rgba(0,150,220,0.15)',
    border: '1px solid rgba(255,255,255,0.9)',
  },
};

export default MapView;
