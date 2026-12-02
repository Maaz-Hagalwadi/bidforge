package com.bidforge.app.config;

import com.bidforge.app.job.Job;
import com.bidforge.app.job.JobRepository;
import com.bidforge.app.job.enums.*;
import com.bidforge.app.user.Role;
import com.bidforge.app.user.User;
import com.bidforge.app.user.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class SeedDataService implements CommandLineRunner {

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed-data:false}")
    private boolean seedEnabled;

    @Override
    public void run(String... args) {
        if (!seedEnabled) return;
        log.info("APP_SEED_DATA=true — seeding demo data");
        seedUsers();
        seedJobs();
        log.info("Demo data seeded successfully");
    }

    private void seedUsers() {
        List.of(
            User.builder().name("Acme Corp").email("client1@demo.bidforge.io")
                .password(passwordEncoder.encode("Demo1234!")).role(Role.CLIENT)
                .title("Tech Startup").bio("Building the next big thing in fintech.")
                .location("San Francisco, CA").emailVerified(true).build(),
            User.builder().name("TripGo Labs").email("client2@demo.bidforge.io")
                .password(passwordEncoder.encode("Demo1234!")).role(Role.CLIENT)
                .title("Travel Tech").bio("Making travel smarter with AI.")
                .location("New York, NY").emailVerified(true).build(),
            User.builder().name("Alex Rivera").email("freelancer1@demo.bidforge.io")
                .password(passwordEncoder.encode("Demo1234!")).role(Role.FREELANCER)
                .title("Full-Stack Engineer").bio("5 years React + Spring Boot experience.")
                .location("Austin, TX").skills("React,TypeScript,Java,Spring Boot,PostgreSQL")
                .hourlyRate(85.0).rating(4.9).emailVerified(true).build(),
            User.builder().name("Priya Sharma").email("freelancer2@demo.bidforge.io")
                .password(passwordEncoder.encode("Demo1234!")).role(Role.FREELANCER)
                .title("UI/UX Designer").bio("Crafting beautiful, conversion-focused interfaces.")
                .location("Remote").skills("Figma,Adobe XD,Tailwind CSS,User Research")
                .hourlyRate(70.0).rating(4.8).emailVerified(true).build(),
            User.builder().name("Marcus Lee").email("freelancer3@demo.bidforge.io")
                .password(passwordEncoder.encode("Demo1234!")).role(Role.FREELANCER)
                .title("Data Engineer").bio("Python and ML specialist with 7 years experience.")
                .location("Chicago, IL").skills("Python,TensorFlow,PyTorch,SQL,AWS")
                .hourlyRate(95.0).rating(4.7).emailVerified(true).build()
        ).forEach(u -> {
            if (userRepository.findByEmail(u.getEmail()).isEmpty()) {
                userRepository.save(u);
            }
        });
    }

    private void seedJobs() {
        User client1 = userRepository.findByEmail("client1@demo.bidforge.io").orElse(null);
        User client2 = userRepository.findByEmail("client2@demo.bidforge.io").orElse(null);
        if (client1 == null || client2 == null) return;

        long existingCount = jobRepository.count();
        if (existingCount >= 10) return;

        List<Job> jobs = List.of(
            Job.builder().title("Senior React Developer for Fintech Dashboard")
                .category("Software Development")
                .description("We are looking for an experienced React developer to build a real-time trading dashboard. Must have strong TypeScript skills and experience with charting libraries. The dashboard will display live market data, portfolio analytics, and transaction history. Integration with our Spring Boot backend via WebSocket and REST APIs.")
                .requiredSkills("React,TypeScript,WebSocket,Chart.js,TailwindCSS")
                .budgetType(BudgetType.FIXED).budgetMin(3000.0).budgetMax(6000.0)
                .experienceLevel(ExperienceLevel.EXPERT).urgencyLevel(UrgencyLevel.HIGH)
                .status(JobStatus.OPEN).visibility(Visibility.PUBLIC)
                .deadline(LocalDateTime.now().plusDays(14)).client(client1).build(),

            Job.builder().title("Logo & Brand Identity for TripGo Mobile App")
                .category("UI/UX Design")
                .description("TripGo is a travel planning app targeting Gen Z. We need a full brand identity: logo, color palette, typography system, and icon set. The brand should feel modern, playful but trustworthy. Deliverables: vector source files (Figma/AI), PNG exports at multiple resolutions, brand guidelines PDF.")
                .requiredSkills("Logo Design,Branding,Figma,Adobe Illustrator,Typography")
                .budgetType(BudgetType.FIXED).budgetMin(500.0).budgetMax(1500.0)
                .experienceLevel(ExperienceLevel.INTERMEDIATE).urgencyLevel(UrgencyLevel.NORMAL)
                .status(JobStatus.OPEN).visibility(Visibility.PUBLIC)
                .deadline(LocalDateTime.now().plusDays(21)).client(client2).build(),

            Job.builder().title("Spring Boot Microservices Architecture — API Gateway")
                .category("Software Development")
                .description("Extend our existing Spring Boot monolith into a microservices architecture. Need to implement API Gateway using Spring Cloud Gateway, service discovery with Eureka, and circuit breakers with Resilience4j. Must handle JWT auth propagation and rate limiting at the gateway level.")
                .requiredSkills("Java,Spring Boot,Spring Cloud,Docker,Kubernetes")
                .budgetType(BudgetType.FIXED).budgetMin(5000.0).budgetMax(10000.0)
                .experienceLevel(ExperienceLevel.EXPERT).urgencyLevel(UrgencyLevel.HIGH)
                .status(JobStatus.OPEN).visibility(Visibility.PUBLIC)
                .deadline(LocalDateTime.now().plusDays(30)).client(client1).build(),

            Job.builder().title("Mobile App UI Design — iOS & Android (Figma)")
                .category("UI/UX Design")
                .description("Design a complete mobile UI for our travel app in Figma. Deliverables include: onboarding flow (5 screens), home feed, search & filter, booking flow, profile, and settings. Must follow Material You and Apple HIG. Light and dark mode variants required. Auto-layout components in Figma.")
                .requiredSkills("Figma,Mobile Design,Material Design,iOS Design,Prototyping")
                .budgetType(BudgetType.FIXED).budgetMin(2000.0).budgetMax(4000.0)
                .experienceLevel(ExperienceLevel.INTERMEDIATE).urgencyLevel(UrgencyLevel.NORMAL)
                .status(JobStatus.OPEN).visibility(Visibility.PUBLIC)
                .deadline(LocalDateTime.now().plusDays(28)).client(client2).build(),

            Job.builder().title("Python Data Pipeline — Real-time Analytics with Kafka")
                .category("Data Science & Analytics")
                .description("Build a real-time data ingestion pipeline using Apache Kafka and Python. The pipeline will process user events from our web app, aggregate metrics, and write to PostgreSQL and ClickHouse. Must handle 50k events/min at peak. Include monitoring dashboards and alerting.")
                .requiredSkills("Python,Apache Kafka,PostgreSQL,ClickHouse,Docker")
                .budgetType(BudgetType.FIXED).budgetMin(4000.0).budgetMax(8000.0)
                .experienceLevel(ExperienceLevel.EXPERT).urgencyLevel(UrgencyLevel.NORMAL)
                .status(JobStatus.OPEN).visibility(Visibility.PUBLIC)
                .deadline(LocalDateTime.now().plusDays(45)).client(client1).build(),

            Job.builder().title("DevOps Engineer — CI/CD Pipeline on AWS")
                .category("DevOps & Cloud")
                .description("Set up a complete CI/CD pipeline for our Spring Boot + React application. Use GitHub Actions for CI, deploy to ECS Fargate, configure RDS with read replicas, ElastiCache Redis, and CloudFront CDN. Infrastructure as code using Terraform. Must include staging and production environments with blue/green deployment.")
                .requiredSkills("AWS,Terraform,Docker,GitHub Actions,ECS,RDS")
                .budgetType(BudgetType.FIXED).budgetMin(3500.0).budgetMax(7000.0)
                .experienceLevel(ExperienceLevel.EXPERT).urgencyLevel(UrgencyLevel.NORMAL)
                .status(JobStatus.OPEN).visibility(Visibility.PUBLIC)
                .deadline(LocalDateTime.now().plusDays(21)).client(client1).build(),

            Job.builder().title("Content Writer — SaaS Blog (Technical + Marketing)")
                .category("Writing & Translation")
                .description("Write 8 long-form blog posts per month for our developer-focused SaaS product. Topics: API design, cloud architecture, dev productivity. Each post: 1500-2500 words, SEO optimised, includes code examples. Experience writing for a technical audience required. Payment per article.")
                .requiredSkills("Technical Writing,SEO,Content Marketing,API Knowledge")
                .budgetType(BudgetType.HOURLY).budgetMin(40.0).budgetMax(80.0)
                .experienceLevel(ExperienceLevel.INTERMEDIATE).urgencyLevel(UrgencyLevel.LOW)
                .status(JobStatus.OPEN).visibility(Visibility.PUBLIC)
                .deadline(LocalDateTime.now().plusDays(60)).client(client2).build(),

            Job.builder().title("Next.js E-Commerce Frontend — Stripe + Inventory")
                .category("Web Development")
                .description("Build a full e-commerce frontend using Next.js 14 (App Router) + TypeScript. Features: product listing with filters, PDP, cart, checkout with Stripe, order history, admin panel. Connect to our existing REST API. Must achieve 95+ Lighthouse score. Dark mode support. Tailwind CSS.")
                .requiredSkills("Next.js,TypeScript,Stripe,React,TailwindCSS")
                .budgetType(BudgetType.FIXED).budgetMin(6000.0).budgetMax(12000.0)
                .experienceLevel(ExperienceLevel.EXPERT).urgencyLevel(UrgencyLevel.HIGH)
                .status(JobStatus.OPEN).visibility(Visibility.PUBLIC)
                .deadline(LocalDateTime.now().plusDays(35)).client(client1).build(),

            Job.builder().title("React Native Developer — Cross-Platform Travel App")
                .category("Mobile Development")
                .description("Build the MVP of TripGo using React Native with Expo. Core features: trip planner with maps (Google Maps SDK), flight/hotel search (Amadeus API), itinerary builder, offline mode with SQLite, push notifications. Must support iOS 16+ and Android 11+. TypeScript throughout.")
                .requiredSkills("React Native,Expo,TypeScript,Google Maps,SQLite")
                .budgetType(BudgetType.FIXED).budgetMin(8000.0).budgetMax(18000.0)
                .experienceLevel(ExperienceLevel.EXPERT).urgencyLevel(UrgencyLevel.HIGH)
                .status(JobStatus.OPEN).visibility(Visibility.PUBLIC)
                .deadline(LocalDateTime.now().plusDays(60)).client(client2).build(),

            Job.builder().title("Machine Learning Engineer — Recommendation Engine")
                .category("Data Science & Analytics")
                .description("Design and train a collaborative filtering recommendation model for our marketplace. Use Python + PyTorch or TensorFlow. Pipeline: data preprocessing from PostgreSQL, model training, evaluation, and REST API serving with FastAPI. A/B testing framework included. Expected CTR improvement: 15%.")
                .requiredSkills("Python,PyTorch,FastAPI,Recommendation Systems,PostgreSQL")
                .budgetType(BudgetType.FIXED).budgetMin(7000.0).budgetMax(15000.0)
                .experienceLevel(ExperienceLevel.EXPERT).urgencyLevel(UrgencyLevel.NORMAL)
                .status(JobStatus.OPEN).visibility(Visibility.PUBLIC)
                .deadline(LocalDateTime.now().plusDays(50)).client(client1).build(),

            Job.builder().title("Video Editor — Product Demo & Social Media Reels")
                .category("Video & Animation")
                .description("Edit 3 product demo videos (2-3 min each) and 10 short-form reels for Instagram/TikTok. Source material: screen recordings + stock footage. Style: clean, modern, tech-focused. Must include motion graphics, captions, and branded intro/outro. Deliver in H.264 and ProRes formats.")
                .requiredSkills("Adobe Premiere,After Effects,Motion Graphics,Color Grading")
                .budgetType(BudgetType.FIXED).budgetMin(1200.0).budgetMax(2500.0)
                .experienceLevel(ExperienceLevel.INTERMEDIATE).urgencyLevel(UrgencyLevel.NORMAL)
                .status(JobStatus.OPEN).visibility(Visibility.PUBLIC)
                .deadline(LocalDateTime.now().plusDays(14)).client(client2).build(),

            Job.builder().title("SEO Specialist — Technical Audit & Link Building")
                .category("Marketing")
                .description("Conduct a full technical SEO audit of our SaaS website and implement fixes. Deliverables: keyword research report, on-page optimisation for 50 pages, Core Web Vitals improvements, structured data markup, backlink outreach campaign (20 DA40+ links). Monthly reporting dashboard in Looker Studio.")
                .requiredSkills("SEO,Google Analytics,Ahrefs,Technical SEO,Link Building")
                .budgetType(BudgetType.HOURLY).budgetMin(50.0).budgetMax(100.0)
                .experienceLevel(ExperienceLevel.INTERMEDIATE).urgencyLevel(UrgencyLevel.LOW)
                .status(JobStatus.OPEN).visibility(Visibility.PUBLIC)
                .deadline(LocalDateTime.now().plusDays(90)).client(client1).build(),

            Job.builder().title("PostgreSQL DBA — Query Optimisation & Partitioning")
                .category("Software Development")
                .description("Optimise our PostgreSQL 16 database performance. Tasks: identify slow queries via pg_stat_statements, add missing indexes, implement table partitioning for time-series data (50M+ rows), configure connection pooling with PgBouncer, set up replication, and tune autovacuum. Write runbooks for each change.")
                .requiredSkills("PostgreSQL,SQL,Database Tuning,PgBouncer,Indexing")
                .budgetType(BudgetType.FIXED).budgetMin(2500.0).budgetMax(5000.0)
                .experienceLevel(ExperienceLevel.EXPERT).urgencyLevel(UrgencyLevel.NORMAL)
                .status(JobStatus.OPEN).visibility(Visibility.PUBLIC)
                .deadline(LocalDateTime.now().plusDays(21)).client(client1).build(),

            Job.builder().title("Illustrator — Custom Icons & Illustration Pack (120 assets)")
                .category("Design & Creative")
                .description("Create a cohesive set of 120 custom icons and 15 spot illustrations for our travel app. Style: outlined with accent fills, friendly and approachable. Deliverables: SVG (optimised for web), PNG at 1x/2x/3x, Figma component library. All assets must be original work — no stock libraries.")
                .requiredSkills("Adobe Illustrator,Icon Design,Figma,SVG Optimisation")
                .budgetType(BudgetType.FIXED).budgetMin(1500.0).budgetMax(3000.0)
                .experienceLevel(ExperienceLevel.INTERMEDIATE).urgencyLevel(UrgencyLevel.LOW)
                .status(JobStatus.OPEN).visibility(Visibility.PUBLIC)
                .deadline(LocalDateTime.now().plusDays(28)).client(client2).build(),

            Job.builder().title("Go Backend Engineer — High-Performance WebSocket Server")
                .category("Software Development")
                .description("Build a low-latency WebSocket server in Go for our real-time trading platform. Requirements: handle 100k concurrent connections, pub/sub with Redis, horizontal scaling with shared state, JWT authentication, Prometheus metrics. Existing Java monolith endpoints to replicate: documented in Confluence. Deliver with load tests proving SLA.")
                .requiredSkills("Go,WebSocket,Redis,Docker,Prometheus,Load Testing")
                .budgetType(BudgetType.FIXED).budgetMin(8000.0).budgetMax(20000.0)
                .experienceLevel(ExperienceLevel.EXPERT).urgencyLevel(UrgencyLevel.HIGH)
                .status(JobStatus.OPEN).visibility(Visibility.PUBLIC)
                .deadline(LocalDateTime.now().plusDays(45)).client(client1).build()
        );

        jobs.forEach(jobRepository::save);
        log.info("Inserted {} seed jobs", jobs.size());
    }
}
