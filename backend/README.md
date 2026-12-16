# UniVents Spring Boot Backend

Spring Boot 3 + PostgreSQL + JWT REST API for UniVents.

## Prerequisites
- Java 21 (JDK 21)
- Maven 3.9+
- PostgreSQL (create database `univents`)

## Database Setup
Create the PostgreSQL database:
```sql
CREATE DATABASE univents;
```
Hibernate (`ddl-auto: update`) creates/updates tables automatically on startup, and [`src/main/resources/db/schema.sql`](src/main/resources/db/schema.sql) documents the full schema.

## Configuration
Environment variables (with defaults in [`src/main/resources/application.yml`](src/main/resources/application.yml)):
- `DB_URL` (default: `jdbc:postgresql://localhost:5432/univents`)
- `DB_USERNAME` (default: `postgres`)
- `DB_PASSWORD` (default: `postgres`)
- `JWT_SECRET` (default dev secret; override in production)
- `ADMIN_EMAIL` (default: `admin@univents.com`)
- `ADMIN_PASSWORD` (default: `Admin@123`)

## Run
```bash
mvn spring-boot:run
```
Server runs on `http://localhost:8080`.

