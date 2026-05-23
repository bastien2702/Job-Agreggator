import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router-dom'
import OfferCard from './OfferCard'

// ── Mock useNavigate ──────────────────────────────────────────────────────────
const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}))

// ── Données de test ───────────────────────────────────────────────────────────
const mockOffer = {
  id: 42,
  title: 'Dev Full Stack React/Node',
  company: 'Acme Corp',
  location: 'Paris',
  contract_type: 'CDI',
  salary: '45000€ - 55000€',
  tags: ['React', 'Node.js', 'PostgreSQL', 'Docker', 'AWS'],
}

const renderCard = (offer = mockOffer) =>
  render(
    <MemoryRouter>
      <OfferCard offer={offer} />
    </MemoryRouter>
  )

// ─────────────────────────────────────────────────────────────────────────────
beforeEach(() => mockNavigate.mockClear())

// ── Rendu ─────────────────────────────────────────────────────────────────────
describe('rendu', () => {
  it('affiche le titre de l\'offre', () => {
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
})

// ── Tags ──────────────────────────────────────────────────────────────────────
describe('tags', () => {
  it('affiche au maximum 3 tags même si l\'offre en a plus', () => {
    renderCard() // mockOffer a 5 tags, slice(0,3) → React, Node.js, PostgreSQL
    // On cherche uniquement dans les spans de tags (pas le titre h3)
    const tags = screen.getAllByText(/React|Node\.js|PostgreSQL|Docker|AWS/).filter(
      el => el.tagName === 'SPAN'
    )
    expect(tags).toHaveLength(3)
    expect(screen.queryByText('Docker')).toBeNull()
    expect(screen.queryByText('AWS')).toBeNull()
  })

  it('affiche tous les tags si l\'offre en a moins de 3', () => {
    renderCard({ ...mockOffer, tags: ['React', 'Node.js'] })
    expect(screen.getByText('React')).toBeInTheDocument()
    expect(screen.getByText('Node.js')).toBeInTheDocument()
  })

  it('n\'affiche aucun tag si tags est undefined', () => {
    renderCard({ ...mockOffer, tags: undefined })
    // La div tags doit être vide : aucun span de tag rendu
    const tagSpans = document.querySelectorAll('span[style*="border-radius: 6px"]')
    expect(tagSpans).toHaveLength(0)
  })

  it('n\'affiche aucun tag si tags est un tableau vide', () => {
    renderCard({ ...mockOffer, tags: [] })
    const tagSpans = document.querySelectorAll('span[style*="border-radius: 6px"]')
    expect(tagSpans).toHaveLength(0)
  })
})

// ── Navigation ────────────────────────────────────────────────────────────────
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

// ── Valeurs manquantes ────────────────────────────────────────────────────────
describe('valeurs manquantes', () => {
  it('rend sans crash si salary est absent', () => {
    renderCard({ ...mockOffer, salary: undefined })
    expect(screen.getByText('Dev Full Stack React/Node')).toBeInTheDocument()
  })

  it('rend sans crash si contract_type est absent', () => {
    renderCard({ ...mockOffer, contract_type: undefined })
    expect(screen.getByText('Dev Full Stack React/Node')).toBeInTheDocument()
  })

  it('rend sans crash si company est absent', () => {
    renderCard({ ...mockOffer, company: undefined })
    expect(screen.getByText(/• Paris/)).toBeInTheDocument()
  })
})