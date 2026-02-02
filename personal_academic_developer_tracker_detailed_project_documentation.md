# Personal Academic & Developer Tracker (Supabase + Vercel Architecture)

## 1. Project Overview
This project is a **personal academic and developer tracking system** built to manage college lectures, attendance, notes, follow-up tasks, a structured 30-day DSA program, and GitHub issue/PR tracking in a single unified dashboard.

The system is:
- Built for **single-user usage initially**
- Uses **authentication from day one**
- Deployed as a **mobile-responsive Progressive Web App (PWA)**
- Designed to scale to **multi-user support later without schema changes**

---

## 2. Core Goals
- Never miss a lecture, task, or coding commitment
- Track attendance accurately using real academic rules
- Convert missed understanding into actionable to-dos automatically
- Separate college tracking from structured DSA preparation
- Centralize academic + developer data into one daily view

---

## 3. System Architecture (High Level)

```
Frontend (React + PWA)
  └─ Deployed on Vercel / Netlify
        ↓
Serverless Functions (API)
  └─ Vercel Functions / Netlify Functions
        ↓
Supabase
  ├─ PostgreSQL Database
  └─ Supabase Auth (JWT)
        ↓
External APIs
  └─ GitHub REST API
```

---

## 4. Functional Modules

### 4.1 Timetable-Driven Lecture System
- Timetable is **manually inserted via SQL queries**
- Timetable remains **fixed for the entire semester**
- One timetable per user
- Lectures are **auto-generated per day** based on timetable data
- Multiple lectures of the same subject can occur on the same day

Lectures are **immutable records** representing real calendar events.

---

### 4.2 Lecture Attendance Tracking

Each lecture has exactly one status:
- `scheduled` (default)
- `attended`
- `absent`
- `postponed`

**Rules (Locked):**
- Postponed lectures are **excluded from total lecture count**
- Attendance is calculated **subject-wise**
- Minimum required attendance threshold: **60%**
- Lectures cannot be edited or deleted
- Only lecture status and notes are mutable

---

### 4.3 Lecture Notes
For each lecture:
- Plain-text notes only
- Two fixed sections:
  - **What happened in the lecture**
  - **What to do later**

Notes are designed to be short, actionable, and memory-oriented.

---

### 4.4 Auto To-Do System

To-Dos are created in two ways:
1. Automatically from the **"What to do later"** section of lecture notes
2. Manually by the user

To-Do behavior:
- Editable at all times
- Persist independently of lectures
- Automatically roll over to the next day if incomplete
- Can be marked completed manually

---

### 4.5 30-Day DSA Program Module

- DSA programs are inserted manually via SQL
- Each program consists of fixed days (e.g., Day 1 → Day 30)
- Each day contains:
  - Topic name
  - Predefined LeetCode questions
  - Difficulty levels: Easy / Medium / Hard

User behavior:
- User manually selects a day
- Tracks question status:
  - `not_started`
  - `solved`
  - `revisit`
- No time tracking
- No automatic rollover

---

### 4.6 GitHub Issue & PR Tracking

**Integration:**
- GitHub REST API (Free Tier)
- Authenticated using Personal Access Token

**Sync Strategy (Explicit):**
- GitHub data is refreshed when:
  - Dashboard/page is refreshed
  - User clicks "Refresh GitHub" button
  - Background job runs every **1 hour**

**Tracked Data:**
- Open issues
- Assigned issues
- Open pull requests
- PR review status

All GitHub data is cached in the database and overwritten on each sync.

---

## 5. Technology Stack

### 5.1 Frontend
- React.js
- Tailwind CSS
- Fully mobile-responsive UI
- Progressive Web App (PWA):
  - Installable on mobile
  - Fullscreen app experience
  - Offline UI shell

---

### 5.2 Backend
- Serverless Functions
  - Vercel Functions or Netlify Functions
- Used for:
  - GitHub API sync
  - Protected operations

---

### 5.3 Database & Auth
- **Supabase (PostgreSQL)**
- Supabase Authentication (Email + Password)
- JWT-based access control
- Row Level Security (RLS)

---

## 6. Database Design

### 6.1 Entity Relationship Overview

User
 ├── Subjects
 ├── Lectures
 │    └── Lecture Notes
 │         └── To-Dos
 ├── DSA Programs
 │    └── DSA Days
 │         └── DSA Questions
 │              └── Question Status
 └── GitHub Sync Cache

---

## 7. Database Schemas (Supabase PostgreSQL)

### 7.1 Users (Supabase Auth)
- Managed by Supabase Auth
- Referenced via `auth.users.id`

---

### 7.2 Subjects
```sql
CREATE TABLE subjects (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  name TEXT NOT NULL
);
```

---

### 7.3 Lectures
```sql
CREATE TABLE lectures (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  subject_id INTEGER REFERENCES subjects(id),
  lecture_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status TEXT CHECK (status IN ('scheduled','attended','absent','postponed')) DEFAULT 'scheduled'
);
```

---

### 7.4 Lecture Notes
```sql
CREATE TABLE lecture_notes (
  id SERIAL PRIMARY KEY,
  lecture_id INTEGER UNIQUE REFERENCES lectures(id),
  what_happened TEXT,
  what_to_do_later TEXT,
  created_at TIMESTAMP DEFAULT now()
);
```

---

### 7.5 To-Dos
```sql
CREATE TABLE todos (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  title TEXT NOT NULL,
  source_type TEXT CHECK (source_type IN ('lecture','dsa')),
  source_id INTEGER,
  status TEXT CHECK (status IN ('pending','completed')) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT now()
);
```

---

### 7.6 DSA Programs
```sql
CREATE TABLE dsa_programs (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  duration_days INTEGER NOT NULL
);
```

---

### 7.7 DSA Days
```sql
CREATE TABLE dsa_days (
  id SERIAL PRIMARY KEY,
  program_id INTEGER REFERENCES dsa_programs(id),
  day_number INTEGER NOT NULL,
  topic TEXT NOT NULL
);
```

---

### 7.8 DSA Questions
```sql
CREATE TABLE dsa_questions (
  id SERIAL PRIMARY KEY,
  dsa_day_id INTEGER REFERENCES dsa_days(id),
  title TEXT NOT NULL,
  difficulty TEXT CHECK (difficulty IN ('easy','medium','hard')),
  leetcode_url TEXT NOT NULL
);
```

---

### 7.9 Question Status
```sql
CREATE TABLE question_status (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  question_id INTEGER REFERENCES dsa_questions(id),
  status TEXT CHECK (status IN ('not_started','solved','revisit'))
);
```

---

### 7.10 GitHub Sync Cache
```sql
CREATE TABLE github_sync (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  issue_id TEXT,
  pr_id TEXT,
  status TEXT,
  last_synced TIMESTAMP
);
```

---

## 8. Attendance Calculation Logic

```
Attendance % = Attended / (Total Lectures - Postponed Lectures) × 100
```

---

## 9. Security Model
- Supabase Auth handles passwords & JWTs
- Row Level Security ensures user data isolation
- Serverless functions validate JWT before execution
- GitHub tokens stored securely as environment variables

---

## 10. Deployment Strategy
- Frontend deployed on **Vercel or Netlify**
- Backend via **Serverless Functions**
- Database & Auth via **Supabase**
- Background jobs via:
  - Vercel Cron Jobs OR
  - Netlify Scheduled Functions

---

## 11. Future Enhancements
- Multi-user UI support
- PDF note attachments
- Advanced analytics dashboards
- Export / backup functionality
- Optional notifications

---

## 12. Conclusion
This system is intentionally designed to mirror real academic workflows while integrating structured coding practice and developer productivity. It prioritizes correctness, simplicity, and long-term extensibility over feature overload.

