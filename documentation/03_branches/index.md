# Historique des Branches — JobAero

Ce dossier documente ce qui a été réalisé dans chaque branche du dépôt GitHub.

---

## Vue d'ensemble des branches

| Branche | Rôle | Fichier de détail |
|---------|------|-------------------|
| `backend` | API REST Node.js, BDD MySQL, Docker | [backend.md](./backend.md) |
| `frontend` | Interface React + Vite, Nginx | [frontend.md](./frontend.md) |
| `ia/data` | Pipeline Python, extraction IA, analytics | [ia_data.md](./ia_data.md) |
| `cybersecurity` | Audit sécurité, middlewares de protection | [cybersecurity.md](./cybersecurity.md) |
| `devops` / `CI-backend` / `CI/workflows` | GitHub Actions, CI/CD | [devops_ci.md](./devops_ci.md) |
| `v1` | Première intégration complète | [v1.md](./v1.md) |
| `V2` / `V2.1` | Nouvelles fonctionnalités (navbar, PDF, offres) | [v2_v2_1.md](./v2_v2_1.md) |
| `documentation` | Docs business, technique, éthique, UX | [documentation.md](./documentation.md) |
| `main` | Branche de production (résultat des merges) | — |

---

## Ordre chronologique des merges

```
backend ──────┐
frontend ─────┤
              ├──► v1 ──► Cyber-V1 ──► V2 ──► V2.1 ──► main
ia/data ──────┤
devops ───────┘
```

Le `main` représente l'état de production final après tous les merges validés via Pull Request.
