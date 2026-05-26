import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Polyline, useMap } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import 'leaflet/dist/leaflet.css';

const CITY_COORDS = {
  'Paris': [48.8566, 2.3522], 'Lyon': [45.7640, 4.8357], 'Marseille': [43.2965, 5.3698],
  'Toulouse': [43.6047, 1.4442], 'Bordeaux': [44.8378, -0.5792], 'Nantes': [47.2184, -1.5536],
  'Strasbourg': [48.5734, 7.7521], 'Lille': [50.6292, 3.0573], 'Rennes': [48.1173, -1.6778],
  'Grenoble': [45.1885, 5.7245], 'Montpellier': [43.6108, 3.8767], 'Nice': [43.7102, 7.2620],
  'Toulon': [43.1242, 5.9280], 'Angers': [47.4784, -0.5632], 'Rouen': [49.4432, 1.0993],
  'Dijon': [47.3220, 5.0415], 'Saint-Étienne': [45.4397, 4.3872], 'Caen': [49.1829, -0.3707],
  'Metz': [49.1193, 6.1757], 'Nancy': [48.6921, 6.1844], 'Reims': [49.2583, 4.0317],
  'Orléans': [47.9029, 1.9039], 'Tours': [47.3941, 0.6848], 'Clermont-Ferrand': [45.7797, 3.0863],
  'Amiens': [49.8941, 2.2958], 'Limoges': [45.8336, 1.2611], 'Aix-en-Provence': [43.5297, 5.4474],
  'Besançon': [47.2378, 6.0241], 'Pau': [43.2951, -0.3708], 'Brest': [48.3905, -4.4860],
  'Perpignan': [42.6976, 2.8954], 'Mulhouse': [47.7508, 7.3359],
  'Remote': [46.6034, 1.8883], 'Télétravail': [46.6034, 1.8883],
  'Londres': [51.5074, -0.1278], 'London': [51.5074, -0.1278], 'Berlin': [52.5200, 13.4050],
  'Madrid': [40.4168, -3.7038], 'Barcelone': [41.3851, 2.1734], 'Barcelona': [41.3851, 2.1734],
  'Amsterdam': [52.3676, 4.9041], 'Bruxelles': [50.8503, 4.3517], 'Brussels': [50.8503, 4.3517],
  'Genève': [46.2044, 6.1432], 'Geneva': [46.2044, 6.1432], 'Zurich': [47.3769, 8.5417],
  'Lisbonne': [38.7169, -9.1399], 'Lisbon': [38.7169, -9.1399], 'Rome': [41.9028, 12.4964],
  'Milan': [45.4642, 9.1900], 'Munich': [48.1351, 11.5820], 'Hambourg': [53.5753, 10.0153],
  'Hamburg': [53.5753, 10.0153], 'Vienne': [48.2082, 16.3738], 'Vienna': [48.2082, 16.3738],
  'Stockholm': [59.3293, 18.0686], 'Oslo': [59.9139, 10.7522], 'Copenhague': [55.6761, 12.5683],
  'Copenhagen': [55.6761, 12.5683], 'Dublin': [53.3498, -6.2603], 'Luxembourg': [49.6116, 6.1319],
  'Lausanne': [46.5197, 6.6323], 'Bâle': [47.5596, 7.5886],
  'New York': [40.7128, -74.0060], 'San Francisco': [37.7749, -122.4194],
  'Montréal': [45.5017, -73.5673], 'Montreal': [45.5017, -73.5673],
  'Toronto': [43.6532, -79.3832], 'Dubai': [25.2048, 55.2708],
  'Singapour': [1.3521, 103.8198], 'Singapore': [1.3521, 103.8198], 'Tokyo': [35.6762, 139.6503],
};

const REGIONS = {
  'Île-de-France': ['Paris'],
  'Auvergne-Rhône-Alpes': ['Lyon', 'Grenoble', 'Saint-Étienne', 'Clermont-Ferrand'],
  "Provence-Alpes-Côte d'Azur": ['Marseille', 'Nice', 'Toulon', 'Aix-en-Provence'],
  'Occitanie': ['Toulouse', 'Montpellier', 'Perpignan', 'Pau'],
  'Nouvelle-Aquitaine': ['Bordeaux', 'Limoges'],
  'Pays de la Loire': ['Nantes', 'Angers'],
  'Grand Est': ['Strasbourg', 'Metz', 'Nancy', 'Reims', 'Mulhouse'],
  'Hauts-de-France': ['Lille', 'Amiens'],
  'Bretagne': ['Rennes', 'Brest'],
  'Normandie': ['Rouen', 'Caen'],
  'Bourgogne-Franche-Comté': ['Dijon', 'Besançon'],
  'Centre-Val de Loire': ['Orléans', 'Tours'],
  'Royaume-Uni': ['Londres', 'London', 'Dublin'],
  'Allemagne': ['Berlin', 'Munich', 'Hambourg', 'Hamburg'],
  'Espagne': ['Madrid', 'Barcelone', 'Barcelona'],
  'Pays-Bas & Belgique': ['Amsterdam', 'Bruxelles', 'Brussels'],
  'Suisse': ['Genève', 'Geneva', 'Zurich', 'Lausanne', 'Bâle'],
  'Europe du Nord': ['Stockholm', 'Oslo', 'Copenhague', 'Copenhagen'],
  'Europe du Sud': ['Rome', 'Milan', 'Lisbonne', 'Lisbon'],
  'Autres Europe': ['Vienne', 'Vienna', 'Luxembourg'],
  'Amérique du Nord': ['New York', 'San Francisco', 'Montréal', 'Montreal', 'Toronto'],
  'Asie & Moyen-Orient': ['Dubai', 'Singapour', 'Singapore', 'Tokyo'],
  'Remote / Télétravail': ['Remote', 'Télétravail'],
};

const REGION_COLORS = [
  '#00AADD', '#00CC88', '#FF6B6B', '#FFB347', '#9B59B6',
  '#3498DB', '#E74C3C', '#2ECC71', '#F39C12', '#1ABC9C',
  '#E67E22', '#8E44AD', '#27AE60',
];

const CONTRACT_TYPES = ['Tous', 'CDI', 'CDD', 'Stage', 'Alternance', 'Freelance'];
const CONTRACT_COLORS = {
  'CDI': '#00C896', 'CDD': '#6366F1', 'Stage': '#F97316',
  'Alternance': '#EAB308', 'Freelance': '#EC4899', 'Tous': '#00AADD',
};

const FUEL_PRICE = 1.85;
const CONSUMPTION_L_PER_100 = 7;

function haversineKm([lat1, lon1], [lat2, lon2]) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function FitBounds({ bounds }) {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.length > 0) map.fitBounds(bounds, { padding: [40, 40] });
  }, [bounds, map]);
  return null;
}

const MapView = () => {
  const navigate = useNavigate();
  const [offers, setOffers] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [selectedContract, setSelectedContract] = useState('Tous');
  const [loading, setLoading] = useState(true);

  // Itinéraire
  const [userAddress, setUserAddress] = useState(localStorage.getItem('userAddress') || '');
  const [userCoords, setUserCoords] = useState(null);
  const [geocoding, setGeocoding] = useState(false);
  const [routeInfo, setRouteInfo] = useState(null);
  const [routeLine, setRouteLine] = useState(null);
  const [geoError, setGeoError] = useState('');

  useEffect(() => {
    axios.get('/api/offres?limit=0')
      .then(res => setOffers(res.data.offers || []))
      .catch(() => setOffers([]))
      .finally(() => setLoading(false));
  }, []);

  const geocodeAddress = async () => {
    if (!userAddress.trim()) return;
    setGeocoding(true);
    setGeoError('');
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(userAddress)}&limit=1`;
      const res = await fetch(url, { headers: { 'Accept-Language': 'fr' } });
      const data = await res.json();
      if (data.length === 0) {
        setGeoError('Adresse introuvable. Essaie une ville ou un code postal.');
        setUserCoords(null);
      } else {
        const coords = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
        setUserCoords(coords);
        localStorage.setItem('userAddress', userAddress);
        setRouteInfo(null);
        setRouteLine(null);
      }
    } catch {
      setGeoError('Erreur de géocodage, réessaie.');
    } finally {
      setGeocoding(false);
    }
  };

  const showRoute = (city) => {
    const destCoords = CITY_COORDS[city];
    if (!userCoords || !destCoords) return;
    const dist = Math.round(haversineKm(userCoords, destCoords));
    const fuel = ((dist / 100) * CONSUMPTION_L_PER_100 * FUEL_PRICE).toFixed(2);
    const timeH = Math.round(dist / 110 * 10) / 10;
    setRouteLine([userCoords, destCoords]);
    setRouteInfo({ city, dist, fuel, timeH });
  };

  const getCity = (offer) => {
    const loc = (offer.location || '').trim();
    return Object.keys(CITY_COORDS).find(c => loc.toLowerCase().includes(c.toLowerCase())) || null;
  };

  const offersByCity = {};
  for (const offer of offers) {
    const city = getCity(offer);
    if (city) {
      if (!offersByCity[city]) offersByCity[city] = [];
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
  const markerBounds = activeCities.filter(c => CITY_COORDS[c] && offersByCity[c]).map(c => CITY_COORDS[c]);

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
              {loading ? 'Chargement...' : `${filteredOffers.length} offre${filteredOffers.length > 1 ? 's' : ''}`}
            </p>
          </div>

          {/* Adresse utilisateur */}
          <div style={styles.addressSection}>
            <p style={styles.addressLabel}>📍 Mon adresse de départ</p>
            <div style={styles.addressRow}>
              <input
                style={styles.addressInput}
                placeholder="Ex: Paris, Lyon, 75001..."
                value={userAddress}
                onChange={e => setUserAddress(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && geocodeAddress()}
              />
              <button
                style={styles.addressBtn}
                onClick={geocodeAddress}
                disabled={geocoding}
              >
                {geocoding ? '...' : '✓'}
              </button>
            </div>
            {geoError && <p style={styles.geoError}>{geoError}</p>}
            {userCoords && !geoError && (
              <p style={styles.geoSuccess}>Position enregistrée — clique sur une ville pour l'itinéraire</p>
            )}
          </div>

          {/* Infos itinéraire */}
          {routeInfo && (
            <div style={styles.routeCard}>
              <div style={styles.routeTitle}>🚗 Itinéraire vers {routeInfo.city}</div>
              <div style={styles.routeGrid}>
                <div style={styles.routeStat}>
                  <span style={styles.routeVal}>{routeInfo.dist} km</span>
                  <span style={styles.routeKey}>Distance</span>
                </div>
                <div style={styles.routeStat}>
                  <span style={styles.routeVal}>≈{routeInfo.timeH}h</span>
                  <span style={styles.routeKey}>Durée route</span>
                </div>
                <div style={styles.routeStat}>
                  <span style={styles.routeVal}>{routeInfo.fuel}€</span>
                  <span style={styles.routeKey}>Carburant</span>
                </div>
              </div>
              <p style={styles.routeNote}>
                Estimation aller-simple — {CONSUMPTION_L_PER_100}L/100km à {FUEL_PRICE}€/L
              </p>
              <button style={styles.routeClose} onClick={() => { setRouteInfo(null); setRouteLine(null); }}>
                ✕ Fermer
              </button>
            </div>
          )}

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

          {/* Régions */}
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

          {/* Liste offres */}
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
                +{filteredOffers.length - 30} offres —{' '}
                <span style={{ cursor: 'pointer', textDecoration: 'underline' }} onClick={() => navigate('/offres')}>
                  voir tout
                </span>
              </p>
            )}
          </div>
        </div>

        {/* Carte */}
        <div style={styles.mapWrapper}>
          <MapContainer
            center={[47.0, 4.0]}
            zoom={5}
            style={{ width: '100%', height: '100%', borderRadius: '0 24px 24px 0' }}
            zoomControl
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />

            {markerBounds.length > 0 && <FitBounds bounds={markerBounds} />}

            {/* Ligne de trajet */}
            {routeLine && (
              <Polyline positions={routeLine} color="#00AADD" weight={3} dashArray="8 4" />
            )}

            {/* Marqueur position utilisateur */}
            {userCoords && (
              <CircleMarker center={userCoords} radius={10} fillColor="#FF6B6B" color="#c00" fillOpacity={1} weight={2}>
                <Popup><strong>Votre position</strong></Popup>
              </CircleMarker>
            )}

            {/* Marqueurs villes */}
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
                  eventHandlers={{
                    click: () => {
                      if (userCoords) showRoute(city);
                    }
                  }}
                >
                  <Popup>
                    <div style={{ minWidth: 200 }}>
                      <strong style={{ fontSize: 14 }}>{city}</strong>
                      <p style={{ color: '#5a9ab5', margin: '4px 0 8px', fontSize: 12 }}>
                        {cityOffers.length} offre{cityOffers.length > 1 ? 's' : ''}
                      </p>
                      {userCoords && (
                        <div
                          style={{ background: '#e8f7ff', borderRadius: 8, padding: '6px 10px', marginBottom: 8, cursor: 'pointer', fontSize: 12, fontWeight: 700, color: '#00AADD' }}
                          onClick={() => showRoute(city)}
                        >
                          🚗 Calculer le trajet depuis mon adresse
                        </div>
                      )}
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
                          +{cityOffers.length - 4} autres →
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
  page: { height: 'calc(100vh - 70px)', position: 'relative', overflow: 'hidden' },
  bg: { position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #a8edea 0%, #c2e9fb 100%)', zIndex: -2 },
  bgLayer: { position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 120% 80% at 20% 10%, rgba(255,255,255,0.5) 0%, transparent 60%)', zIndex: -1 },
  layout: { display: 'flex', height: '100%', padding: 16, boxSizing: 'border-box', gap: 12, alignItems: 'stretch', minHeight: 0 },
  sidebar: { width: 320, flexShrink: 0, display: 'flex', flexDirection: 'column', background: 'linear-gradient(160deg, rgba(255,255,255,0.82), rgba(220,248,255,0.7))', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.9)', borderRadius: 24, boxShadow: '0 8px 32px rgba(0,150,220,0.12)', overflow: 'hidden' },
  sidebarHeader: { padding: '14px 16px 10px', borderBottom: '1px solid rgba(255,255,255,0.6)', flexShrink: 0 },
  sidebarTitle: { fontSize: 15, fontWeight: 800, color: '#0d3a52', margin: 0, fontFamily: 'Varela Round, sans-serif' },
  sidebarSub: { fontSize: 11, color: '#5a9ab5', margin: '3px 0 0', fontWeight: 600 },
  addressSection: { padding: '10px 12px', borderBottom: '1px solid rgba(255,255,255,0.6)', flexShrink: 0 },
  addressLabel: { fontSize: 11, fontWeight: 700, color: '#0d3a52', margin: '0 0 6px' },
  addressRow: { display: 'flex', gap: 6 },
  addressInput: { flex: 1, border: '1px solid rgba(180,220,240,0.6)', borderRadius: 10, padding: '7px 10px', fontSize: 12, color: '#1a3a4a', background: 'rgba(255,255,255,0.8)', outline: 'none', fontFamily: 'Nunito, sans-serif', fontWeight: 600 },
  addressBtn: { background: '#00AADD', color: 'white', border: 'none', borderRadius: 10, padding: '7px 12px', fontSize: 13, fontWeight: 700, cursor: 'pointer' },
  geoError: { margin: '4px 0 0', fontSize: 11, color: '#e07b00', fontWeight: 600 },
  geoSuccess: { margin: '4px 0 0', fontSize: 11, color: '#00C896', fontWeight: 600 },
  routeCard: { margin: '0 12px 8px', background: 'linear-gradient(135deg, rgba(0,170,221,0.08), rgba(0,200,150,0.06))', border: '1px solid rgba(0,170,221,0.2)', borderRadius: 14, padding: '12px', flexShrink: 0, position: 'relative' },
  routeTitle: { fontSize: 12, fontWeight: 800, color: '#0d3a52', marginBottom: 8 },
  routeGrid: { display: 'flex', gap: 6, marginBottom: 6 },
  routeStat: { flex: 1, background: 'white', borderRadius: 10, padding: '7px 6px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 2 },
  routeVal: { fontSize: 14, fontWeight: 800, color: '#00AADD' },
  routeKey: { fontSize: 10, color: '#718096', fontWeight: 600 },
  routeNote: { fontSize: 10, color: '#718096', margin: 0 },
  routeClose: { position: 'absolute', top: 8, right: 8, background: 'none', border: 'none', cursor: 'pointer', color: '#aaa', fontSize: 12, fontWeight: 700 },
  contractFilter: { display: 'flex', flexWrap: 'wrap', gap: 5, padding: '8px 10px', borderBottom: '1px solid rgba(255,255,255,0.6)', flexShrink: 0 },
  contractBtn: { borderRadius: 999, padding: '4px 10px', fontSize: 11, fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'Nunito, sans-serif' },
  regionList: { padding: '8px 10px', display: 'flex', flexDirection: 'column', gap: 3, flexShrink: 0, maxHeight: 200, overflowY: 'auto' },
  regionBtn: { display: 'flex', alignItems: 'center', gap: 7, background: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.7)', borderRadius: 9, padding: '6px 10px', fontSize: 11, fontWeight: 600, color: '#1a3a4a', cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s' },
  regionBtnActive: { background: 'rgba(0,170,220,0.12)', border: '1px solid #00AADD', color: '#006a9a' },
  regionDot: { width: 7, height: 7, borderRadius: '50%', flexShrink: 0 },
  regionCount: { marginLeft: 'auto', background: 'rgba(0,150,220,0.12)', color: '#0099CC', borderRadius: 999, padding: '1px 6px', fontSize: 10, fontWeight: 700 },
  offerList: { flex: 1, overflowY: 'auto', padding: '6px 10px 10px', borderTop: '1px solid rgba(255,255,255,0.6)', display: 'flex', flexDirection: 'column', gap: 5 },
  offerItem: { background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.8)', borderRadius: 11, padding: '9px 11px', cursor: 'pointer', transition: 'transform 0.15s' },
  offerTitle: { fontSize: 11, fontWeight: 800, color: '#0d3a52', marginBottom: 2 },
  offerMeta: { fontSize: 10, color: '#5a9ab5', marginBottom: 3 },
  offerBadge: { background: '#E8FBF5', color: '#00C896', padding: '2px 7px', borderRadius: 999, fontSize: 9, fontWeight: 700 },
  mapWrapper: { flex: 1, minWidth: 0, minHeight: 0, height: '100%', borderRadius: 24, overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,150,220,0.15)', border: '1px solid rgba(255,255,255,0.9)' },
};

export default MapView;
