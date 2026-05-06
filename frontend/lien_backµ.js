import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000', // Adresse du Backend
});

export const getOffers = () => api.get('/offres'); // Appelle la route du backend