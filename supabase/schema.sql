-- Enable strictly necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Subjects Table
CREATE TABLE subjects (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own subjects" ON subjects
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own subjects" ON subjects
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own subjects" ON subjects
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own subjects" ON subjects
  FOR DELETE USING (auth.uid() = user_id);

-- 2. Lectures Table
CREATE TABLE lectures (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  subject_id INTEGER REFERENCES subjects(id) ON DELETE CASCADE NOT NULL,
  lecture_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status TEXT CHECK (status IN ('scheduled', 'attended', 'absent', 'postponed')) DEFAULT 'scheduled' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE lectures ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own lectures" ON lectures
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own lectures" ON lectures
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own lectures" ON lectures
  FOR UPDATE USING (auth.uid() = user_id);

-- 3. Lecture Notes Table
CREATE TABLE lecture_notes (
  id SERIAL PRIMARY KEY,
  lecture_id INTEGER REFERENCES lectures(id) ON DELETE CASCADE UNIQUE NOT NULL,
  what_happened TEXT DEFAULT '',
  what_to_do_later TEXT DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE lecture_notes ENABLE ROW LEVEL SECURITY;

-- Note: We need a way to link notes to user_id indirectly or add user_id to notes directly for RLS efficiency.
-- Adding user_id to lecture_notes is safer for RLS.
ALTER TABLE lecture_notes ADD COLUMN user_id UUID REFERENCES auth.users(id) NOT NULL;

CREATE POLICY "Users can view their own notes" ON lecture_notes
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own notes" ON lecture_notes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own notes" ON lecture_notes
  FOR UPDATE USING (auth.uid() = user_id);

-- 4. To-Dos Table
CREATE TABLE todos (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  title TEXT NOT NULL,
  source_type TEXT CHECK (source_type IN ('lecture', 'dsa')),
  source_id INTEGER, -- Weak reference, can be nullable
  status TEXT CHECK (status IN ('pending', 'completed')) DEFAULT 'pending' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE todos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own todos" ON todos
  FOR ALL USING (auth.uid() = user_id);

-- 5. DSA Programs
CREATE TABLE dsa_programs (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL, -- Added user_id to allow users to have custom programs
  name TEXT NOT NULL,
  duration_days INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE dsa_programs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own dsa programs" ON dsa_programs
  FOR ALL USING (auth.uid() = user_id);

-- 6. DSA Days
CREATE TABLE dsa_days (
  id SERIAL PRIMARY KEY,
  program_id INTEGER REFERENCES dsa_programs(id) ON DELETE CASCADE NOT NULL,
  day_number INTEGER NOT NULL,
  topic TEXT NOT NULL
);

ALTER TABLE dsa_days ENABLE ROW LEVEL SECURITY;

-- RLS: need to join with dsa_programs or add user_id. Adding user_id is standard Supabase practice for performance.
ALTER TABLE dsa_days ADD COLUMN user_id UUID REFERENCES auth.users(id) NOT NULL;

CREATE POLICY "Users can manage their own dsa days" ON dsa_days
  FOR ALL USING (auth.uid() = user_id);

-- 7. DSA Questions
CREATE TABLE dsa_questions (
  id SERIAL PRIMARY KEY,
  dsa_day_id INTEGER REFERENCES dsa_days(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')) NOT NULL,
  leetcode_url TEXT NOT NULL
);

ALTER TABLE dsa_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE dsa_questions ADD COLUMN user_id UUID REFERENCES auth.users(id) NOT NULL;

CREATE POLICY "Users can manage their own dsa questions" ON dsa_questions
  FOR ALL USING (auth.uid() = user_id);

-- 8. Question Status
CREATE TABLE question_status (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  question_id INTEGER REFERENCES dsa_questions(id) ON DELETE CASCADE NOT NULL,
  status TEXT CHECK (status IN ('not_started', 'solved', 'revisit')) DEFAULT 'not_started' NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, question_id)
);

ALTER TABLE question_status ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own question status" ON question_status
  FOR ALL USING (auth.uid() = user_id);

-- 9. GitHub Sync Cache
CREATE TABLE github_sync (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  issue_id TEXT,
  pr_id TEXT,
  title TEXT,
  repo_name TEXT,
  status TEXT,
  type TEXT CHECK (type IN ('issue', 'pr')),
  last_synced TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  url TEXT
);

ALTER TABLE github_sync ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own github sync data" ON github_sync
  FOR ALL USING (auth.uid() = user_id);

-- Triggers for updated_at (Optional but good practice)
