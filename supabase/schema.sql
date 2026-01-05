-- ============================================
-- MOORE UNIVERSE BIBLE DATABASE SCHEMA
-- ============================================
-- Run this in your Supabase SQL Editor
-- (Dashboard > SQL Editor > New Query)
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- ENUMS (Dropdown Options)
-- ============================================

CREATE TYPE work_type AS ENUM (
  'novel',
  'short_story',
  'poem',
  'song_lyrics',
  'journalism',
  'essay_blog',
  'dm_worldbuilding',
  'dnd_session',
  'other'
);

CREATE TYPE work_status AS ENUM (
  'idea',
  'outline',
  'first_draft',
  'revision',
  'editing',
  'final_draft',
  'published',
  'archived'
);

CREATE TYPE pov_style AS ENUM (
  'first_person',
  'second_person',
  'third_person_limited',
  'third_person_omniscient',
  'alternating_pov',
  'multiple_first_person',
  'epistolary',
  'stream_of_consciousness',
  'unreliable_narrator',
  'frame_narrative',
  'other'
);

CREATE TYPE character_role AS ENUM (
  'protagonist',
  'antagonist',
  'deuteragonist',
  'supporting',
  'minor',
  'mentioned_only',
  'narrator'
);

CREATE TYPE relationship_type AS ENUM (
  'family',
  'romantic',
  'friendship',
  'rivalry',
  'mentor_student',
  'employer_employee',
  'allies',
  'enemies',
  'acquaintance',
  'other'
);

CREATE TYPE location_type AS ENUM (
  'planet',
  'continent',
  'country',
  'region',
  'city',
  'town',
  'village',
  'neighborhood',
  'building',
  'room',
  'natural_landmark',
  'fictional_realm',
  'vehicle',
  'other'
);

CREATE TYPE work_relationship AS ENUM (
  'prequel',
  'sequel',
  'same_universe',
  'same_series',
  'spinoff',
  'companion',
  'alternate_version',
  'inspired_by',
  'references'
);

-- ============================================
-- CORE TABLES
-- ============================================

-- PROFILES (extends Supabase auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT,
  role TEXT DEFAULT 'viewer' CHECK (role IN ('admin', 'editor', 'coauthor', 'sensitivity_reader', 'agent', 'viewer')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- WORKS (the central table)
CREATE TABLE works (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  subtitle TEXT,
  work_type work_type NOT NULL,
  status work_status DEFAULT 'idea',
  
  -- Metadata
  logline TEXT, -- One-sentence summary
  synopsis TEXT, -- Longer summary
  word_count INTEGER,
  page_count INTEGER,
  
  -- Style & Voice
  pov_style pov_style,
  tense TEXT, -- 'past', 'present', 'future', 'mixed'
  voice_notes TEXT, -- Freeform notes about voice/style
  
  -- Classification
  genres TEXT[], -- Array of genres
  themes TEXT[], -- Array of themes
  moods TEXT[], -- Array of mood descriptors
  content_warnings TEXT[], -- Array of content warnings
  
  -- Writing metadata
  started_date DATE,
  completed_date DATE,
  target_word_count INTEGER,
  
  -- File storage
  original_file_url TEXT,
  original_file_name TEXT,
  original_file_type TEXT,
  
  -- AI Processing
  ai_extracted_data JSONB, -- Raw Gemini extraction
  ai_processed_at TIMESTAMPTZ,
  extraction_reviewed BOOLEAN DEFAULT FALSE,
  
  -- Ownership
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- CHARACTERS (D&D Character Sheet level)
CREATE TABLE characters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Basic Info
  name TEXT NOT NULL,
  aliases TEXT[], -- Other names, nicknames
  
  -- Physical (the "appearance" section of a character sheet)
  age TEXT, -- Can be "immortal", "unknown", "mid-30s", etc.
  apparent_age TEXT,
  gender TEXT,
  pronouns TEXT,
  species TEXT DEFAULT 'human',
  physical_description TEXT,
  height TEXT,
  build TEXT,
  hair TEXT,
  eyes TEXT,
  distinguishing_features TEXT,
  typical_clothing TEXT,
  
  -- Personality (alignment, traits, etc.)
  personality_summary TEXT,
  personality_traits TEXT[],
  ideals TEXT[],
  bonds TEXT[],
  flaws TEXT[],
  fears TEXT[],
  motivations TEXT[],
  secrets TEXT[],
  
  -- Background
  backstory TEXT,
  birthplace TEXT,
  occupation TEXT,
  social_class TEXT,
  education TEXT,
  
  -- Abilities & Skills (for fantasy/DnD works)
  abilities JSONB, -- Flexible: could be stats, powers, skills
  skills TEXT[],
  languages TEXT[],
  
  -- Voice & Mannerisms
  speech_patterns TEXT,
  verbal_tics TEXT,
  mannerisms TEXT[],
  catchphrases TEXT[],
  
  -- Arc & Development
  character_arc TEXT,
  internal_conflict TEXT,
  external_conflict TEXT,
  growth_notes TEXT,
  
  -- Meta
  inspiration_notes TEXT,
  author_notes TEXT,
  
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- CHARACTER_WORK_APPEARANCES (which characters appear in which works)
CREATE TABLE character_work_appearances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  character_id UUID REFERENCES characters(id) ON DELETE CASCADE,
  work_id UUID REFERENCES works(id) ON DELETE CASCADE,
  role character_role NOT NULL,
  first_appearance_chapter TEXT,
  description_in_work TEXT, -- How they're described in THIS work
  arc_in_work TEXT, -- Their arc in THIS specific work
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(character_id, work_id)
);

-- CHARACTER_RELATIONSHIPS
CREATE TABLE character_relationships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  character_a_id UUID REFERENCES characters(id) ON DELETE CASCADE,
  character_b_id UUID REFERENCES characters(id) ON DELETE CASCADE,
  relationship_type relationship_type NOT NULL,
  relationship_details TEXT, -- "mother", "ex-husband", "arch-nemesis", etc.
  description TEXT,
  dynamics TEXT, -- How they interact
  history TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(character_a_id, character_b_id)
);

-- LOCATIONS (DM Guide level)
CREATE TABLE locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Basic Info
  name TEXT NOT NULL,
  aliases TEXT[],
  location_type location_type NOT NULL,
  parent_location_id UUID REFERENCES locations(id), -- For nesting (city within country, etc.)
  
  -- Description
  description TEXT,
  atmosphere TEXT, -- Mood, vibe
  sensory_details JSONB, -- { sights: [], sounds: [], smells: [], textures: [] }
  
  -- Physical Details
  geography TEXT,
  climate TEXT,
  size_scale TEXT,
  notable_landmarks TEXT[],
  
  -- Cultural/Social (for inhabited places)
  population TEXT,
  demographics TEXT,
  government TEXT,
  economy TEXT,
  culture_notes TEXT,
  languages_spoken TEXT[],
  religions TEXT[],
  
  -- History
  history TEXT,
  significant_events TEXT[],
  
  -- Practical (for DM use)
  points_of_interest JSONB, -- Array of { name, description, significance }
  dangers TEXT[],
  resources TEXT[],
  secrets TEXT[],
  
  -- Meta
  inspiration_notes TEXT,
  author_notes TEXT,
  map_url TEXT,
  
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- LOCATION_WORK_APPEARANCES
CREATE TABLE location_work_appearances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  location_id UUID REFERENCES locations(id) ON DELETE CASCADE,
  work_id UUID REFERENCES works(id) ON DELETE CASCADE,
  significance TEXT, -- 'primary_setting', 'secondary', 'mentioned'
  chapters_featured TEXT[],
  description_in_work TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(location_id, work_id)
);

-- TIMELINE_EVENTS
CREATE TABLE timeline_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Basic Info
  title TEXT NOT NULL,
  description TEXT,
  
  -- Timing
  event_date TEXT, -- Flexible: "Year 1042", "Three days before the war", "Chapter 5"
  event_date_sortable TIMESTAMPTZ, -- For sorting when applicable
  duration TEXT,
  
  -- Connections
  location_id UUID REFERENCES locations(id),
  
  -- Details
  significance TEXT,
  consequences TEXT[],
  participants TEXT[], -- Character names (flexible, not FK)
  
  -- Meta
  author_notes TEXT,
  
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- TIMELINE_EVENT_WORK_APPEARANCES
CREATE TABLE timeline_event_work_appearances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES timeline_events(id) ON DELETE CASCADE,
  work_id UUID REFERENCES works(id) ON DELETE CASCADE,
  is_depicted BOOLEAN DEFAULT TRUE, -- vs just referenced
  chapter_reference TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, work_id)
);

-- TIMELINE_EVENT_CHARACTERS (which characters are involved in which events)
CREATE TABLE timeline_event_characters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES timeline_events(id) ON DELETE CASCADE,
  character_id UUID REFERENCES characters(id) ON DELETE CASCADE,
  role_in_event TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, character_id)
);

-- WORK_RELATIONSHIPS (prequels, sequels, same universe, etc.)
CREATE TABLE work_relationships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  work_a_id UUID REFERENCES works(id) ON DELETE CASCADE,
  work_b_id UUID REFERENCES works(id) ON DELETE CASCADE,
  relationship work_relationship NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(work_a_id, work_b_id, relationship)
);

-- TAGS (flexible tagging system)
CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  category TEXT, -- 'genre', 'theme', 'mood', 'trope', 'custom'
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- WORK_TAGS
CREATE TABLE work_tags (
  work_id UUID REFERENCES works(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (work_id, tag_id)
);

-- COMMENTS (for collaborator feedback)
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- What is being commented on (polymorphic)
  entity_type TEXT NOT NULL, -- 'work', 'character', 'location', 'event'
  entity_id UUID NOT NULL,
  
  -- Comment content
  content TEXT NOT NULL,
  
  -- Threading
  parent_comment_id UUID REFERENCES comments(id),
  
  -- Metadata
  author_id UUID REFERENCES profiles(id),
  resolved BOOLEAN DEFAULT FALSE,
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES profiles(id),
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- WORK_ACCESS (granular permissions)
CREATE TABLE work_access (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  work_id UUID REFERENCES works(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  access_level TEXT DEFAULT 'view' CHECK (access_level IN ('view', 'comment', 'edit')),
  granted_by UUID REFERENCES profiles(id),
  granted_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  notes TEXT,
  UNIQUE(work_id, user_id)
);

-- FILE_UPLOADS (track all uploads)
CREATE TABLE file_uploads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  work_id UUID REFERENCES works(id) ON DELETE SET NULL,
  
  -- File info
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER,
  storage_path TEXT NOT NULL,
  public_url TEXT,
  
  -- Processing status
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  processing_started_at TIMESTAMPTZ,
  processing_completed_at TIMESTAMPTZ,
  error_message TEXT,
  
  -- AI extraction results
  raw_extraction JSONB,
  
  uploaded_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INDEXES (for performance)
-- ============================================

CREATE INDEX idx_works_created_by ON works(created_by);
CREATE INDEX idx_works_work_type ON works(work_type);
CREATE INDEX idx_works_status ON works(status);
CREATE INDEX idx_characters_name ON characters(name);
CREATE INDEX idx_locations_name ON locations(name);
CREATE INDEX idx_locations_parent ON locations(parent_location_id);
CREATE INDEX idx_timeline_events_sortable ON timeline_events(event_date_sortable);
CREATE INDEX idx_comments_entity ON comments(entity_type, entity_id);
CREATE INDEX idx_work_access_user ON work_access(user_id);
CREATE INDEX idx_work_access_work ON work_access(work_id);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE works ENABLE ROW LEVEL SECURITY;
ALTER TABLE characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE character_work_appearances ENABLE ROW LEVEL SECURITY;
ALTER TABLE character_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE location_work_appearances ENABLE ROW LEVEL SECURITY;
ALTER TABLE timeline_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE timeline_event_work_appearances ENABLE ROW LEVEL SECURITY;
ALTER TABLE timeline_event_characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE file_uploads ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES
-- ============================================

-- Helper function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = user_id AND role = 'admin'
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- Helper function to check work access
CREATE OR REPLACE FUNCTION has_work_access(check_work_id UUID, check_user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM works WHERE id = check_work_id AND created_by = check_user_id
  ) OR EXISTS (
    SELECT 1 FROM work_access WHERE work_id = check_work_id AND user_id = check_user_id
  ) OR is_admin(check_user_id);
$$ LANGUAGE SQL SECURITY DEFINER;

-- PROFILES policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);
  
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON profiles
  FOR SELECT USING (is_admin(auth.uid()));

-- WORKS policies
CREATE POLICY "Admins have full access to works" ON works
  FOR ALL USING (is_admin(auth.uid()));

CREATE POLICY "Users can view works they have access to" ON works
  FOR SELECT USING (has_work_access(id, auth.uid()));

CREATE POLICY "Users can create works" ON works
  FOR INSERT WITH CHECK (auth.uid() = created_by);

-- CHARACTERS policies (viewable if user has access to any work the character appears in)
CREATE POLICY "Admins have full access to characters" ON characters
  FOR ALL USING (is_admin(auth.uid()));

CREATE POLICY "Users can view characters in accessible works" ON characters
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM character_work_appearances cwa
      JOIN works w ON cwa.work_id = w.id
      WHERE cwa.character_id = characters.id
      AND has_work_access(w.id, auth.uid())
    )
  );

-- LOCATIONS policies
CREATE POLICY "Admins have full access to locations" ON locations
  FOR ALL USING (is_admin(auth.uid()));

CREATE POLICY "Users can view locations in accessible works" ON locations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM location_work_appearances lwa
      JOIN works w ON lwa.work_id = w.id
      WHERE lwa.location_id = locations.id
      AND has_work_access(w.id, auth.uid())
    )
  );

-- COMMENTS policies
CREATE POLICY "Users can view comments on accessible works" ON comments
  FOR SELECT USING (
    (entity_type = 'work' AND has_work_access(entity_id, auth.uid()))
    OR is_admin(auth.uid())
  );

CREATE POLICY "Users can create comments on accessible works" ON comments
  FOR INSERT WITH CHECK (
    (entity_type = 'work' AND has_work_access(entity_id, auth.uid()))
    AND auth.uid() = author_id
  );

-- WORK_ACCESS policies
CREATE POLICY "Admins can manage all access" ON work_access
  FOR ALL USING (is_admin(auth.uid()));

CREATE POLICY "Users can view their own access" ON work_access
  FOR SELECT USING (user_id = auth.uid());

-- TAGS policies (public read)
CREATE POLICY "Anyone can view tags" ON tags
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage tags" ON tags
  FOR ALL USING (is_admin(auth.uid()));

-- FILE_UPLOADS policies
CREATE POLICY "Admins have full access to uploads" ON file_uploads
  FOR ALL USING (is_admin(auth.uid()));

CREATE POLICY "Users can view own uploads" ON file_uploads
  FOR SELECT USING (uploaded_by = auth.uid());

-- ============================================
-- TRIGGERS
-- ============================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_works_updated_at
  BEFORE UPDATE ON works
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_characters_updated_at
  BEFORE UPDATE ON characters
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_locations_updated_at
  BEFORE UPDATE ON locations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_timeline_events_updated_at
  BEFORE UPDATE ON timeline_events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, display_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
    CASE 
      WHEN NEW.email = 'mooremariaht@gmail.com' THEN 'admin'
      ELSE 'viewer'
    END
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================
-- SEED DATA (Common Tags)
-- ============================================

INSERT INTO tags (name, category) VALUES
-- Genres
('Fantasy', 'genre'),
('Science Fiction', 'genre'),
('Romance', 'genre'),
('Mystery', 'genre'),
('Thriller', 'genre'),
('Horror', 'genre'),
('Literary Fiction', 'genre'),
('Historical Fiction', 'genre'),
('Contemporary', 'genre'),
('Young Adult', 'genre'),
('New Adult', 'genre'),
('Urban Fantasy', 'genre'),
('Epic Fantasy', 'genre'),
('Dark Fantasy', 'genre'),
('Paranormal Romance', 'genre'),
('Dystopian', 'genre'),
('Magical Realism', 'genre'),
('Slice of Life', 'genre'),
('Comedy', 'genre'),
('Drama', 'genre'),
('Action/Adventure', 'genre'),
('Crime', 'genre'),
('Noir', 'genre'),
('Western', 'genre'),
('Steampunk', 'genre'),
('Cyberpunk', 'genre'),
('Solarpunk', 'genre'),

-- Themes
('Found Family', 'theme'),
('Redemption', 'theme'),
('Coming of Age', 'theme'),
('Identity', 'theme'),
('Loss and Grief', 'theme'),
('Love and Relationships', 'theme'),
('Power and Corruption', 'theme'),
('Good vs Evil', 'theme'),
('Survival', 'theme'),
('Freedom', 'theme'),
('Justice', 'theme'),
('Revenge', 'theme'),
('Sacrifice', 'theme'),
('Hope', 'theme'),
('Isolation', 'theme'),
('Belonging', 'theme'),
('Trauma and Healing', 'theme'),
('Class and Society', 'theme'),
('Technology and Humanity', 'theme'),
('Nature vs Nurture', 'theme'),

-- Moods
('Dark', 'mood'),
('Light', 'mood'),
('Hopeful', 'mood'),
('Melancholic', 'mood'),
('Tense', 'mood'),
('Whimsical', 'mood'),
('Gritty', 'mood'),
('Romantic', 'mood'),
('Suspenseful', 'mood'),
('Atmospheric', 'mood'),
('Cozy', 'mood'),
('Epic', 'mood'),
('Intimate', 'mood'),
('Haunting', 'mood'),
('Bittersweet', 'mood'),

-- Tropes
('Enemies to Lovers', 'trope'),
('Friends to Lovers', 'trope'),
('Slow Burn', 'trope'),
('Forced Proximity', 'trope'),
('Only One Bed', 'trope'),
('Chosen One', 'trope'),
('Fish Out of Water', 'trope'),
('Hidden Identity', 'trope'),
('Amnesia', 'trope'),
('Time Travel', 'trope'),
('Portal Fantasy', 'trope'),
('Heist', 'trope'),
('Road Trip', 'trope'),
('Unreliable Narrator', 'trope'),
('Morally Grey Characters', 'trope'),
('Anti-Hero', 'trope'),
('Villain POV', 'trope'),
('Dual Timeline', 'trope'),
('Secret Society', 'trope'),
('Academy/School Setting', 'trope');

-- ============================================
-- DONE!
-- ============================================
