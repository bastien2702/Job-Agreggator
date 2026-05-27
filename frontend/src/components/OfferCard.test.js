import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router-dom'
import OfferCard from './OfferCard'

const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}))

const mockOffer = {
  id: 42,
  title: 'Dev Full Stack React/Node',
  company: 'Acme Corp',
  location: 'Paris',
  contract_type: 'CDI',
  salary: '45000€ - 55000€',
  ai_category: 'Web Engineering',
  relevance_score: 87,
}

const renderCard = (offer = mockOffer) =>
  render(
    <MemoryRouter>
      <OfferCard offer={offer} />
    </MemoryRouter>
  )

beforeEach(() => mockNavigate.mockClear())

describe('rendu', () => {
  it("affiche le titre de l'offre", () => {
    renderCard()
    expect(screen.getByText('Dev Full Stack React/Node')).toBeInTheDocument()
  })

  it('affiche le type de contrat', () => {
    renderCard()
    expect(screen.getByText('CDI')).toBeInTheDocument()
  })

  it('affiche le salaire', () => {
    renderCard()
    expect(screen.getByText('45000€ - 55000€')).toBeInTheDocument()
  })

  it('affiche "company • location"', () => {
    renderCard()
    expect(screen.getByText('Acme Corp • Paris')).toBeInTheDocument()
  })

  it("affiche la catégorie IA si présente", () => {
    renderCard()
    expect(screen.getByText('🏷️ Web Engineering')).toBeInTheDocument()
  })

  it("n'affiche pas le footer si ai_category est absent", () => {
    renderCard({ ...mockOffer, ai_category: undefined })
    expect(screen.queryByText(/🏷️/)).toBeNull()
  })

  it('affiche le score de pertinence si présent', () => {
    renderCard()
    expect(screen.getByText('87%')).toBeInTheDocument()
  })

  it("n'affiche pas le score si absent", () => {
    renderCard({ ...mockOffer, relevance_score: undefined })
    expect(screen.queryByText(/%/)).toBeNull()
  })
})

describe('navigation', () => {
  it('navigue vers /offres/:id au clic sur la carte', () => {
    renderCard()
    fireEvent.click(screen.getByText('Dev Full Stack React/Node'))
    expect(mockNavigate).toHaveBeenCalledWith('/offres/42')
  })

  it('navigue avec le bon id', () => {
    renderCard({ ...mockOffer, id: 99 })
    fireEvent.click(screen.getByText('Dev Full Stack React/Node'))
    expect(mockNavigate).toHaveBeenCalledWith('/offres/99')
  })

  it('appelle navigate une seule fois par clic', () => {
    renderCard()
    fireEvent.click(screen.getByText('Dev Full Stack React/Node'))
    expect(mockNavigate).toHaveBeenCalledTimes(1)
  })
})

describe('valeurs manquantes', () => {
  it('rend sans crash si salary est absent', () => {
    renderCard({ ...mockOffer, salary: undefined })
    expect(screen.getByText('Dev Full Stack React/Node')).toBeInTheDocument()
  })

  it('affiche N/A si contract_type est absent', () => {
    renderCard({ ...mockOffer, contract_type: undefined })
    expect(screen.getByText('N/A')).toBeInTheDocument()
  })

  it('rend sans crash si company est absent', () => {
    renderCard({ ...mockOffer, company: undefined })
    expect(screen.getByText(/• Paris/)).toBeInTheDocument()
  })
})