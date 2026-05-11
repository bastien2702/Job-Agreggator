import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import OfferCard from '../components/OfferCard';
import axios from 'axios';

const Offres = () => {
  const [offers, setOffers] = useState([]);
  const { search } = useLocation();

  useEffect(() => {
    // Ici, on simule ou on appelle l'API avec les query params
    const fetchFilteredOffers = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/offres${search}`);
        setOffers(res.data.offers);
      } catch {
        // Fallback mock data si API hors ligne
        setOffers([
          { id: 1, title: 'Développeur React', company: 'AeroSoft', location: 'Paris', contract_type: 'CDI', salary: '45k', tags: ['React', 'CSS'] },
          { id: 2, title: 'UX Designer', company: 'SkyDesign', location: 'Lyon', contract_type: 'Freelance', salary: '500€/j', tags: ['Figma'] }
        ]);
      }
    };
    fetchFilteredOffers();
  }, [search]);

  return (
    <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 24px' }}>
      <h1 style={{ marginBottom: '24px', color: '#1a3a4a' }}>Toutes les offres</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {offers.map(o => <OfferCard key={o.id} offer={o} />)}
      </div>
    </div>
  );
};

export default Offres;