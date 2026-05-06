import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000', // Le port du backend
});

export const fetchOffers = () => api.get('/api/offres');