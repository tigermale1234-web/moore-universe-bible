// Database Types for Moore Universe Bible

export type WorkType = 
  | 'novel'
  | 'short_story'
  | 'poem'
  | 'song_lyrics'
  | 'journalism'
  | 'essay_blog'
  | 'dm_worldbuilding'
  | 'dnd_session'
  | 'other';

export type WorkStatus = 
  | 'idea'
  | 'outline'
  | 'first_draft'
  | 'revision'
  | 'editing'
  | 'final_draft'
  | 'published'
  | 'archived';

export type POVStyle = 
  | 'first_person'
  | 'second_person'
  | 'third_person_limited'
  | 'third_person_omniscient'
  | 'alternating_pov'
  | 'multiple_first_person'
  | 'epistolary'
  | 'stream_of_consciousness'
  | 'unreliable_narrator'
  | 'frame_narrative'
  | 'other';

export type CharacterRole = 
  | 'protagonist'
  | 'antagonist'
  | 'deuteragonist'
  | 'supporting'
  | 'minor'
  | 'mentioned_only'
  | 'narrator';

export type LocationType = 
  | 'planet'
  | 'continent'
  | 'country'
  | 'region'
  | 'city'
  | 'town'
  | 'village'
  | 'neighborhood'
  | 'building'
  | 'room'
  | 'natural_landmark'
  | 'fictional_realm'
  | 'vehicle'
  | 'other';

export interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  role: 'admin' | 'editor' | 'coauthor' | 'sensitivity_reader' | 'agent' | 'viewer';
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Work {
  id: string;
  title: string;
  subtitle: string | null;
  work_type: WorkType;
  status: WorkStatus;
  logline: string | null;
  synopsis: string | null;
  word_count: number | null;
  page_count: number | null;
  pov_style: POVStyle | null;
  tense: string | null;
  voice_notes: string | null;
  genres: string[];
  themes: string[];
  moods: string[];
  content_warnings: string[];
  started_date: string | null;
  completed_date: string | null;
  target_word_count: number | null;
  original_file_url: string | null;
  original_file_name: string | null;
  original_file_type: string | null;
  ai_extracted_data: Record<string, unknown> | null;
  ai_processed_at: string | null;
  extraction_reviewed: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Character {
  id: string;
  name: string;
  aliases: string[];
  age: string | null;
  apparent_age: string | null;
  gender: string | null;
  pronouns: string | null;
  species: string;
  physical_description: string | null;
  height: string | null;
  build: string | null;
  hair: string | null;
  eyes: string | null;
  distinguishing_features: string | null;
  typical_clothing: string | null;
  personality_summary: string | null;
  personality_traits: string[];
  ideals: string[];
  bonds: string[];
  flaws: string[];
  fears: string[];
  motivations: string[];
  secrets: string[];
  backstory: string | null;
  birthplace: string | null;
  occupation: string | null;
  social_class: string | null;
  education: string | null;
  abilities: Record<string, unknown> | null;
  skills: string[];
  languages: string[];
  speech_patterns: string | null;
  verbal_tics: string | null;
  mannerisms: string[];
  catchphrases: string[];
  character_arc: string | null;
  internal_conflict: string | null;
  external_conflict: string | null;
  growth_notes: string | null;
  inspiration_notes: string | null;
  author_notes: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Location {
  id: string;
  name: string;
  aliases: string[];
  location_type: LocationType;
  parent_location_id: string | null;
  description: string | null;
  atmosphere: string | null;
  sensory_details: {
    sights?: string[];
    sounds?: string[];
    smells?: string[];
    textures?: string[];
  } | null;
  geography: string | null;
  climate: string | null;
  size_scale: string | null;
  notable_landmarks: string[];
  population: string | null;
  demographics: string | null;
  government: string | null;
  economy: string | null;
  culture_notes: string | null;
  languages_spoken: string[];
  religions: string[];
  history: string | null;
  significant_events: string[];
  points_of_interest: Array<{
    name: string;
    description: string;
    significance: string;
  }> | null;
  dangers: string[];
  resources: string[];
  secrets: string[];
  inspiration_notes: string | null;
  author_notes: string | null;
  map_url: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface TimelineEvent {
  id: string;
  title: string;
  description: string | null;
  event_date: string | null;
  event_date_sortable: string | null;
  duration: string | null;
  location_id: string | null;
  significance: string | null;
  consequences: string[];
  participants: string[];
  author_notes: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Tag {
  id: string;
  name: string;
  category: 'genre' | 'theme' | 'mood' | 'trope' | 'custom';
  description: string | null;
  created_at: string;
}

export interface Comment {
  id: string;
  entity_type: 'work' | 'character' | 'location' | 'event';
  entity_id: string;
  content: string;
  parent_comment_id: string | null;
  author_id: string;
  resolved: boolean;
  resolved_at: string | null;
  resolved_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkAccess {
  id: string;
  work_id: string;
  user_id: string;
  access_level: 'view' | 'comment' | 'edit';
  granted_by: string;
  granted_at: string;
  expires_at: string | null;
  notes: string | null;
}

// Extraction types (what Gemini returns)
export interface ExtractedWork {
  title: string;
  work_type: WorkType;
  status: WorkStatus;
  logline: string;
  synopsis: string;
  word_count: number;
  pov_style: POVStyle;
  tense: string;
  voice_notes: string;
  genres: string[];
  themes: string[];
  moods: string[];
  content_warnings: string[];
}

export interface ExtractedCharacter {
  name: string;
  aliases: string[];
  role: CharacterRole;
  age: string;
  gender: string;
  pronouns: string;
  species: string;
  physical_description: string;
  height: string;
  build: string;
  hair: string;
  eyes: string;
  distinguishing_features: string;
  typical_clothing: string;
  personality_summary: string;
  personality_traits: string[];
  ideals: string[];
  bonds: string[];
  flaws: string[];
  fears: string[];
  motivations: string[];
  secrets: string[];
  backstory: string;
  birthplace: string;
  occupation: string;
  social_class: string;
  speech_patterns: string;
  mannerisms: string[];
  catchphrases: string[];
  character_arc: string;
  internal_conflict: string;
  external_conflict: string;
  first_appearance: string;
}

export interface ExtractedLocation {
  name: string;
  aliases: string[];
  location_type: LocationType;
  description: string;
  atmosphere: string;
  sensory_details: {
    sights: string[];
    sounds: string[];
    smells: string[];
    textures: string[];
  };
  geography: string;
  climate: string;
  notable_landmarks: string[];
  population: string;
  culture_notes: string;
  history: string;
  points_of_interest: Array<{
    name: string;
    description: string;
    significance: string;
  }>;
  dangers: string[];
  secrets: string[];
  significance_to_story: string;
}

export interface ExtractedEvent {
  title: string;
  description: string;
  event_date: string;
  duration: string;
  location: string;
  significance: string;
  consequences: string[];
  participants: string[];
}

export interface ExtractionResult {
  work: ExtractedWork;
  characters: ExtractedCharacter[];
  locations: ExtractedLocation[];
  events: ExtractedEvent[];
  raw_text_sample: string;
  extraction_confidence: number;
  notes: string[];
}

// Wizard step tracking
export type WizardStep = 
  | 'upload'
  | 'processing'
  | 'review_work'
  | 'review_characters'
  | 'review_locations'
  | 'review_events'
  | 'review_connections'
  | 'complete';

export interface WizardState {
  currentStep: WizardStep;
  uploadedFile: File | null;
  extractionResult: ExtractionResult | null;
  reviewedWork: ExtractedWork | null;
  reviewedCharacters: ExtractedCharacter[];
  reviewedLocations: ExtractedLocation[];
  reviewedEvents: ExtractedEvent[];
  savedWorkId: string | null;
}
