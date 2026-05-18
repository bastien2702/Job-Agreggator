# Liste des skills techniques connus
# Utilisée par le PhraseMatcher de spaCy pour l'extraction

SKILLS = [
    # Langages
    "Python", "R", "Java", "Kotlin", "C++", "C#", "Go", "Rust", "Swift",
    "JavaScript", "TypeScript", "PHP", "Scala", "Bash",

    # Frontend
    "HTML", "CSS", "Sass", "Tailwind", "React", "Vue", "Angular", "Svelte",
    "Next.js", "Nuxt", "Astro", "Vite", "Webpack", "esbuild",

    # Backend
    "FastAPI", "Django", "Flask", "Express", "NestJS", "Spring Boot",
    "REST", "GraphQL", "gRPC", "WebSockets",
    "JWT", "OAuth2", "SSO",

    # Bases de données
    "PostgreSQL", "MySQL", "SQLite", "MongoDB", "Redis",
    "Cassandra", "Elasticsearch", "SQLAlchemy", "Prisma", "Hibernate",

    # DevOps & Infrastructure
    "Docker", "Kubernetes", "GitHub Actions", "GitLab CI", "Jenkins",
    "AWS", "GCP", "Azure", "Terraform", "Ansible",
    "Nginx", "Prometheus", "Grafana", "ELK Stack",

    # Versioning
    "Git", "GitHub", "GitLab", "Bitbucket", "Gitflow",

    # Sécurité
    "OWASP", "TLS", "HTTPS", "CORS", "CSP", "Vault", "Pentest", "CTF",

    # Data science & IA / ML
    "pandas", "numpy", "matplotlib", "seaborn", "scikit-learn",
    "XGBoost", "LightGBM", "PyTorch", "TensorFlow", "Keras",
    "spaCy", "HuggingFace", "MLflow", "Airflow", "DVC",
    "Spark", "Hadoop", "Kafka",

    # Systèmes & OS
    "Linux", "Shell", "Bash scripting", "TCP/IP", "DNS", "SSH",

    # Méthodes & pratiques
    "SOLID", "DRY", "KISS", "YAGNI", "TDD", "BDD",
    "Scrum", "Kanban", "Clean Code", "Design Patterns",
    "Swagger", "OpenAPI",

    # Architecture
    "Microservices", "Serverless", "DDD", "CQRS", "Event Sourcing",
    "RabbitMQ", "SQS", "API Gateway",

    # Outils
    "VS Code", "JetBrains", "Vim", "Neovim", "tmux", "Jira", "Notion", "Linear",
]

SKILLS_SET = set(s.lower() for s in SKILLS)