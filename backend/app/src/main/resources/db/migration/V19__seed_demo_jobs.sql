-- Demo seed jobs. Skips if 10 or more jobs already exist.
-- Uses the first CLIENT account found in the DB as the poster.

DO $$
DECLARE
    client_id BIGINT;
    now_ts    TIMESTAMP := NOW();
BEGIN
    SELECT id INTO client_id FROM users WHERE role = 'CLIENT' LIMIT 1;
    IF client_id IS NULL THEN RETURN; END IF;
    IF (SELECT COUNT(*) FROM job) >= 10 THEN RETURN; END IF;

    INSERT INTO job (id, title, category, description, required_skills, budget_type, budget_min, budget_max, experience_level, urgency_level, status, visibility, deadline, client_id, created_at, updated_at) VALUES

    (gen_random_uuid(), 'Senior React Developer for Fintech Dashboard',
     'Software Development',
     'We need an experienced React developer to build a real-time trading dashboard. The UI must display live market data, portfolio analytics, and transaction history via WebSocket and REST. TypeScript throughout. Charting via Recharts or similar. Must handle concurrent data streams without layout jank.',
     'React,TypeScript,WebSocket,Chart.js,TailwindCSS',
     'FIXED', 3000, 6000, 'EXPERT', 'HIGH', 'OPEN', 'PUBLIC',
     now_ts + INTERVAL '14 days', client_id, now_ts - INTERVAL '1 hour', now_ts),

    (gen_random_uuid(), 'Logo & Brand Identity for TripGo Mobile App',
     'UI/UX Design',
     'TripGo is a travel planning app targeting Gen Z. We need a full brand identity: logo, color palette, typography system, and icon set. The brand should feel modern, playful but trustworthy. Deliverables: vector source files (Figma/AI), PNG at multiple resolutions, brand guidelines PDF.',
     'Logo Design,Branding,Figma,Adobe Illustrator,Typography',
     'FIXED', 500, 1500, 'INTERMEDIATE', 'NORMAL', 'OPEN', 'PUBLIC',
     now_ts + INTERVAL '21 days', client_id, now_ts - INTERVAL '2 hours', now_ts),

    (gen_random_uuid(), 'Spring Boot Microservices — API Gateway & Service Mesh',
     'Software Development',
     'Extend our Spring Boot monolith into a microservices architecture. Implement API Gateway using Spring Cloud Gateway, service discovery with Eureka, and circuit breakers with Resilience4j. Must handle JWT auth propagation and rate limiting at the gateway level. Docker Compose for local dev.',
     'Java,Spring Boot,Spring Cloud,Docker,Kubernetes',
     'FIXED', 5000, 10000, 'EXPERT', 'HIGH', 'OPEN', 'PUBLIC',
     now_ts + INTERVAL '30 days', client_id, now_ts - INTERVAL '3 hours', now_ts),

    (gen_random_uuid(), 'Mobile App UI Design — iOS & Android (Figma)',
     'UI/UX Design',
     'Design a complete mobile UI for our travel app in Figma. Deliverables: onboarding flow (5 screens), home feed, search & filter, booking flow, profile, and settings. Must follow Material You and Apple HIG. Light and dark mode variants required. Auto-layout components.',
     'Figma,Mobile Design,Material Design,iOS Design,Prototyping',
     'FIXED', 2000, 4000, 'INTERMEDIATE', 'NORMAL', 'OPEN', 'PUBLIC',
     now_ts + INTERVAL '28 days', client_id, now_ts - INTERVAL '4 hours', now_ts),

    (gen_random_uuid(), 'Python Data Pipeline — Real-time Analytics with Kafka',
     'Data Science & Analytics',
     'Build a real-time data ingestion pipeline using Apache Kafka and Python. The pipeline will process user events, aggregate metrics, and write to PostgreSQL and ClickHouse. Must handle 50k events/min at peak. Include monitoring dashboards and alerting. Full test coverage required.',
     'Python,Apache Kafka,PostgreSQL,ClickHouse,Docker',
     'FIXED', 4000, 8000, 'EXPERT', 'NORMAL', 'OPEN', 'PUBLIC',
     now_ts + INTERVAL '45 days', client_id, now_ts - INTERVAL '5 hours', now_ts),

    (gen_random_uuid(), 'DevOps Engineer — CI/CD Pipeline on AWS (ECS + Terraform)',
     'DevOps & Cloud',
     'Set up a complete CI/CD pipeline for our Spring Boot + React app. GitHub Actions for CI, deploy to ECS Fargate, configure RDS with read replicas, ElastiCache Redis, and CloudFront CDN. Infrastructure as code with Terraform. Staging and production environments with blue/green deployment.',
     'AWS,Terraform,Docker,GitHub Actions,ECS,RDS',
     'FIXED', 3500, 7000, 'EXPERT', 'NORMAL', 'OPEN', 'PUBLIC',
     now_ts + INTERVAL '21 days', client_id, now_ts - INTERVAL '6 hours', now_ts),

    (gen_random_uuid(), 'Technical Content Writer — SaaS Developer Blog',
     'Writing & Translation',
     'Write 8 long-form blog posts per month for our developer-focused SaaS. Topics: API design, cloud architecture, dev productivity. Each post: 1500-2500 words, SEO optimised, includes code examples. Experience writing for a technical audience required.',
     'Technical Writing,SEO,Content Marketing,API Knowledge',
     'HOURLY', 40, 80, 'INTERMEDIATE', 'LOW', 'OPEN', 'PUBLIC',
     now_ts + INTERVAL '60 days', client_id, now_ts - INTERVAL '7 hours', now_ts),

    (gen_random_uuid(), 'Next.js E-Commerce Frontend — Stripe + Inventory',
     'Web Development',
     'Build a full e-commerce frontend using Next.js 14 (App Router) + TypeScript. Features: product listing with filters, PDP, cart, Stripe checkout, order history, admin panel. Connect to our existing REST API. Must achieve 95+ Lighthouse score. Tailwind CSS, dark mode support.',
     'Next.js,TypeScript,Stripe,React,TailwindCSS',
     'FIXED', 6000, 12000, 'EXPERT', 'HIGH', 'OPEN', 'PUBLIC',
     now_ts + INTERVAL '35 days', client_id, now_ts - INTERVAL '8 hours', now_ts),

    (gen_random_uuid(), 'React Native Developer — Cross-Platform Travel App',
     'Mobile Development',
     'Build the MVP of TripGo using React Native with Expo. Core features: trip planner with Google Maps, flight/hotel search via Amadeus API, itinerary builder, offline mode with SQLite, push notifications. iOS 16+ and Android 11+. TypeScript throughout.',
     'React Native,Expo,TypeScript,Google Maps,SQLite',
     'FIXED', 8000, 18000, 'EXPERT', 'HIGH', 'OPEN', 'PUBLIC',
     now_ts + INTERVAL '60 days', client_id, now_ts - INTERVAL '9 hours', now_ts),

    (gen_random_uuid(), 'ML Engineer — Recommendation Engine for Marketplace',
     'Data Science & Analytics',
     'Design and train a collaborative filtering recommendation model. Use Python + PyTorch. Pipeline: data preprocessing from PostgreSQL, model training, evaluation, and REST API serving with FastAPI. A/B testing framework included. Expected CTR improvement: 15%.',
     'Python,PyTorch,FastAPI,Recommendation Systems,PostgreSQL',
     'FIXED', 7000, 15000, 'EXPERT', 'NORMAL', 'OPEN', 'PUBLIC',
     now_ts + INTERVAL '50 days', client_id, now_ts - INTERVAL '10 hours', now_ts),

    (gen_random_uuid(), 'Video Editor — Product Demo & Social Media Reels',
     'Video & Animation',
     'Edit 3 product demo videos (2-3 min each) and 10 short-form reels for Instagram/TikTok. Source material: screen recordings + stock footage. Style: clean, modern, tech-focused. Motion graphics, captions, branded intro/outro. Deliver in H.264 and ProRes.',
     'Adobe Premiere,After Effects,Motion Graphics,Color Grading',
     'FIXED', 1200, 2500, 'INTERMEDIATE', 'NORMAL', 'OPEN', 'PUBLIC',
     now_ts + INTERVAL '14 days', client_id, now_ts - INTERVAL '11 hours', now_ts),

    (gen_random_uuid(), 'SEO Specialist — Technical Audit & Link Building',
     'Marketing',
     'Full technical SEO audit and implementation. Deliverables: keyword research report, on-page optimisation for 50 pages, Core Web Vitals improvements, structured data markup, backlink outreach campaign (20 DA40+ links). Monthly reporting dashboard in Looker Studio.',
     'SEO,Google Analytics,Ahrefs,Technical SEO,Link Building',
     'HOURLY', 50, 100, 'INTERMEDIATE', 'LOW', 'OPEN', 'PUBLIC',
     now_ts + INTERVAL '90 days', client_id, now_ts - INTERVAL '12 hours', now_ts),

    (gen_random_uuid(), 'PostgreSQL DBA — Query Optimisation & Partitioning',
     'Software Development',
     'Optimise our PostgreSQL 16 database performance. Tasks: identify slow queries via pg_stat_statements, add missing indexes, table partitioning for time-series data (50M+ rows), configure PgBouncer connection pooling, set up streaming replication, tune autovacuum. Write runbooks for each change.',
     'PostgreSQL,SQL,Database Tuning,PgBouncer,Indexing',
     'FIXED', 2500, 5000, 'EXPERT', 'NORMAL', 'OPEN', 'PUBLIC',
     now_ts + INTERVAL '21 days', client_id, now_ts - INTERVAL '13 hours', now_ts),

    (gen_random_uuid(), 'Custom Icon Set & Illustration Pack (120 assets)',
     'Design & Creative',
     'Create a cohesive set of 120 custom icons and 15 spot illustrations for our travel app. Style: outlined with accent fills, friendly and approachable. Deliverables: SVG (optimised for web), PNG at 1x/2x/3x, Figma component library. All original work — no stock libraries.',
     'Adobe Illustrator,Icon Design,Figma,SVG Optimisation',
     'FIXED', 1500, 3000, 'INTERMEDIATE', 'LOW', 'OPEN', 'PUBLIC',
     now_ts + INTERVAL '28 days', client_id, now_ts - INTERVAL '14 hours', now_ts),

    (gen_random_uuid(), 'Go Backend Engineer — High-Performance WebSocket Server',
     'Software Development',
     'Build a low-latency WebSocket server in Go for our real-time platform. Requirements: 100k concurrent connections, pub/sub with Redis, horizontal scaling, JWT authentication, Prometheus metrics. Deliver with load tests proving SLA (p99 < 50ms). Full documentation and Docker image.',
     'Go,WebSocket,Redis,Docker,Prometheus,Load Testing',
     'FIXED', 8000, 20000, 'EXPERT', 'HIGH', 'OPEN', 'PUBLIC',
     now_ts + INTERVAL '45 days', client_id, now_ts - INTERVAL '15 hours', now_ts);

END $$;
