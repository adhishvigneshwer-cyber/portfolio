# Adhish Vigneshwer — Full-Stack Personal Portfolio

A modern, dark-themed full-stack personal portfolio website for **Adhish Vigneshwer** (B.E. Computer Science and Engineering, Sathyabama Institute of Science and Technology).

## Tech Stack

- **Frontend:** Semantic HTML5, CSS3 (responsive layout, selective glassmorphism, print-ready ATS resume styles), Vanilla ES6+ JavaScript
- **Backend:** Node.js, Express.js (`helmet`, `cors`, `express-rate-limit`)
- **Database:** PostgreSQL (`pg` with `db/schema.sql` and `db/seed.sql`, plus automatic fallback to `data/portfolio.json` for local preview before connecting a database)
- **Deployment Ready:** Vercel (`vercel.json` + `api/index.js`), Heroku (`Procfile` + `server.js`), or Render/Railway

## Features

- **Hero & Developer Profile Card:** Interactive `profile.json` / `engineering.ts` toggle, GitHub link, resume download action
- **About Me & Technical Skills:** Categorized skills across Programming Languages, Web Development, Databases, Core CS, Emerging Technologies, and Tools
- **Database-Backed Featured Projects:** Category filters and detail modals for **NoiseGuard Dashboard** and **FurnishingAR**
- **Internship Experience:** Full Stack Development Intern at **Thiranex EduTech LLP** (`December 2026 – January 2027`) with a completion certificate slot
- **Certifications:** Database-driven credential cards with PDF/image preview modal and verification links
- **Education & ATS Resume:** Academic timeline (`2028`, `7.59 CGPA`) and printable/downloadable ATS resume preview
- **Validated Contact Form:** Client + server validation, honeypot field, submission timing check, IP rate limiting, and persistence to `contact_messages`

## Project Structure

```text
├── api/index.js                 # Express app & serverless export (Vercel)
├── server.js                    # Local / Heroku / Render server entry point
├── db/
│   ├── database.js              # PostgreSQL pool + local JSON fallback
│   ├── init.js                  # Schema & seed runner (`npm run db:init`)
│   ├── schema.sql               # PostgreSQL tables (projects, internships, certifications, contact_messages)
│   └── seed.sql                 # Initial projects & internship seed data
├── data/portfolio.json          # Structured fallback & local seed
├── public/
│   ├── index.html
│   ├── css/styles.css
│   ├── js/main.js
│   └── assets/
│       ├── images/              # Project showcase SVGs
│       ├── resume/              # Drop Adhish_Vigneshwer_Resume.pdf here
│       └── certificates/        # Drop certificate PDFs/images here
├── vercel.json
├── Procfile
└── package.json
```

## Local Setup

1. **Install Node.js (v18+)** and **Git** if not already installed.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables (optional for local JSON preview, required for PostgreSQL):
   ```bash
   cp .env.example .env
   ```
   Update `DATABASE_URL` in `.env` with your PostgreSQL connection string (local PostgreSQL, Neon, or Supabase).
4. Initialize PostgreSQL tables and seed data:
   ```bash
   npm run db:init
   ```
5. Start the server:
   ```bash
   npm start
   ```
   Open `http://localhost:3000`.

## Updating Your Resume, Certificates & Contact Placeholders

- **Resume PDF:** Place your PDF at `public/assets/resume/Adhish_Vigneshwer_Resume.pdf`.
- **Contact Placeholders:** Update your email, phone number, and LinkedIn URL in `public/index.html` and `data/portfolio.json`.
- **Certifications:** Add certificate files to `public/assets/certificates/`, then insert records into PostgreSQL (`certifications` table) or send a `POST /api/certifications` request with `x-admin-token` matching `ADMIN_TOKEN`.

## API Endpoints

- `GET /api/health` — Server and database status
- `GET /api/portfolio` — Full portfolio payload (`projects`, `internships`, `certifications`)
- `GET /api/projects` — List projects (supports `?category=...`)
- `POST /api/projects` — Add a project (requires `x-admin-token`)
- `GET /api/certifications` — List certifications
- `POST /api/certifications` — Add a certification (requires `x-admin-token`)
- `POST /api/contact` — Submit a contact message (validated + rate-limited)

## Deploying ("Posting") to GitHub & Hosting

1. **Push to GitHub (`adhishvigneshwer-cyber`):**
   ```bash
   git init
   git add .
   git commit -m "Build full-stack personal portfolio"
   git branch -M main
   git remote add origin https://github.com/adhishvigneshwer-cyber/portfolio.git
   git push -u origin main
   ```
2. **Deploy to Vercel (Recommended):**
   - Import your GitHub repository in Vercel.
   - Add `DATABASE_URL` (e.g., Neon or Supabase PostgreSQL) and `ADMIN_TOKEN` in Vercel Environment Variables.
   - Deploy (`vercel.json` automatically routes `/api/*` to `api/index.js`).
3. **Or Deploy to Heroku / Render:**
   - Connect your GitHub repository, attach a PostgreSQL add-on (`DATABASE_URL`), and deploy using `Procfile` (`web: node server.js`).
