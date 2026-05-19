import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import OfferCard from '../components/OfferCard';
import axios from 'axios';

const Offres = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { search } = useLocation();

  useEffect(() => {
    const fetchFilteredOffers = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`http://localhost:3000/offres${search}`);
        setOffers(res.data.offers || []);
      } catch {
        setOffers([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFilteredOffers();
  }, [search]);

  return (
    <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 24px' }}>
      <h1 style={{ marginBottom: '24px', color: '#1a3a4a' }}>Toutes les offres</h1>
      {loading ? (
        <p style={{ color: '#4a8aaa', textAlign: 'center', padding: '40px 0' }}>Chargement des offres...</p>
      ) : offers.length === 0 ? (
        <p style={{ color: '#4a8aaa', textAlign: 'center', padding: '40px 0' }}>Aucune offre trouvée.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {offers.map(o => <OfferCard key={o.id} offer={o} />)}
        </div>
      )}
    </div>
  );
};

export default Offres;