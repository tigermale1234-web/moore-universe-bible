import { GoogleGenerativeAI } from '@google/generative-ai';
import { ExtractionResult, WorkType, POVStyle, LocationType, CharacterRole } from '@/types/database';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const EXTRACTION_PROMPT = `You are a literary analyst and world-building expert helping to catalog a writer's creative works. 
Analyze the following document and extract structured information about it.

Your task is to identify and extract:

1. **WORK METADATA**: Determine what type of work this is and extract relevant metadata.
   - Title (infer from content if not explicit)
   - Work type: novel, short_story, poem, song_lyrics, journalism, essay_blog, dm_worldbuilding, dnd_session, or other
   - Status: idea, outline, first_draft, revision, editing, final_draft, published, or archived (infer from polish level)
   - Logline: A one-sentence hook/summary
   - Synopsis: A paragraph summary
   - POV style: first_person, second_person, third_person_limited, third_person_omniscient, alternating_pov, multiple_first_person, epistolary, stream_of_consciousness, unreliable_narrator, frame_narrative, or other
   - Tense: past, present, future, or mixed
   - Voice notes: Describe the writing voice/style
   - Genres: Array of applicable genres (be specific - e.g., "urban fantasy" not just "fantasy")
   - Themes: Major themes explored
   - Moods: The emotional tone/atmosphere
   - Content warnings: Any potentially sensitive content

2. **CHARACTERS**: For each character that appears or is mentioned, create a D&D character sheet level profile:
   - Basic: name, aliases, role in story (protagonist, antagonist, deuteragonist, supporting, minor, mentioned_only, narrator)
   - Demographics: age, gender, pronouns, species
   - Physical: description, height, build, hair, eyes, distinguishing features, typical clothing
   - Personality: summary, traits, ideals, bonds, flaws, fears, motivations, secrets
   - Background: backstory, birthplace, occupation, social class
   - Voice: speech patterns, mannerisms, catchphrases
   - Arc: character arc, internal conflict, external conflict
   - First appearance (chapter/section if applicable)

3. **LOCATIONS**: For each setting/location, create a DM Guide level description:
   - Basic: name, aliases, type (planet, continent, country, region, city, town, village, neighborhood, building, room, natural_landmark, fictional_realm, vehicle, other)
   - Description: general description, atmosphere/mood
   - Sensory: sights, sounds, smells, textures
   - Physical: geography, climate, notable landmarks
   - Cultural: population, culture notes, history
   - Points of interest: specific places within the location
   - Dangers and secrets
   - Significance to the story

4. **TIMELINE EVENTS**: Key events that occur or are referenced:
   - Title and description
   - When it occurs (even if relative like "three years before the story")
   - Duration
   - Location where it happens
   - Significance
   - Consequences
   - Characters involved

Be thorough but accurate - only extract information that is actually present or can be reasonably inferred from the text. 
If something is unclear or not present, leave it as null or an empty array.
Provide an extraction_confidence score from 0-100 based on how clear and complete the source material is.
Add any notes about ambiguities or things the author should review.

Return your analysis as a JSON object matching this exact structure:
{
  "work": {
    "title": string,
    "work_type": string,
    "status": string,
    "logline": string,
    "synopsis": string,
    "word_count": number,
    "pov_style": string,
    "tense": string,
    "voice_notes": string,
    "genres": string[],
    "themes": string[],
    "moods": string[],
    "content_warnings": string[]
  },
  "characters": [...],
  "locations": [...],
  "events": [...],
  "raw_text_sample": string (first 500 chars),
  "extraction_confidence": number,
  "notes": string[]
}`;

export async function extractFromText(text: string, fileName: string): Promise<ExtractionResult> {
  const model = genAI.getGenerativeModel({ 
    model: 'gemini-1.5-pro',
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.3, // Lower temperature for more consistent extraction
    },
  });

  const prompt = `${EXTRACTION_PROMPT}

DOCUMENT FILENAME: ${fileName}

DOCUMENT CONTENT:
${text}

Remember to return ONLY valid JSON matching the specified structure.`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const jsonText = response.text();
    
    // Parse and validate the response
    const extracted = JSON.parse(jsonText) as ExtractionResult;
    
    // Ensure arrays exist even if empty
    return {
      work: {
        ...extracted.work,
        genres: extracted.work.genres || [],
        themes: extracted.work.themes || [],
        moods: extracted.work.moods || [],
        content_warnings: extracted.work.content_warnings || [],
      },
      characters: (extracted.characters || []).map(char => ({
        ...char,
        aliases: char.aliases || [],
        personality_traits: char.personality_traits || [],
        ideals: char.ideals || [],
        bonds: char.bonds || [],
        flaws: char.flaws || [],
        fears: char.fears || [],
        motivations: char.motivations || [],
        secrets: char.secrets || [],
        mannerisms: char.mannerisms || [],
        catchphrases: char.catchphrases || [],
      })),
      locations: (extracted.locations || []).map(loc => ({
        ...loc,
        aliases: loc.aliases || [],
        sensory_details: loc.sensory_details || { sights: [], sounds: [], smells: [], textures: [] },
        notable_landmarks: loc.notable_landmarks || [],
        points_of_interest: loc.points_of_interest || [],
        dangers: loc.dangers || [],
        secrets: loc.secrets || [],
      })),
      events: (extracted.events || []).map(evt => ({
        ...evt,
        consequences: evt.consequences || [],
        participants: evt.participants || [],
      })),
      raw_text_sample: extracted.raw_text_sample || text.slice(0, 500),
      extraction_confidence: extracted.extraction_confidence || 50,
      notes: extracted.notes || [],
    };
  } catch (error) {
    console.error('Extraction error:', error);
    throw new Error(`Failed to extract content: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function extractFromImage(imageBase64: string, mimeType: string, fileName: string): Promise<ExtractionResult> {
  const model = genAI.getGenerativeModel({ 
    model: 'gemini-1.5-pro',
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.3,
    },
  });

  const prompt = `${EXTRACTION_PROMPT}

This is an image of a document. First, extract all readable text from the image, then analyze it.

DOCUMENT FILENAME: ${fileName}

Remember to return ONLY valid JSON matching the specified structure.`;

  try {
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType,
          data: imageBase64,
        },
      },
    ]);
    
    const response = result.response;
    const jsonText = response.text();
    const extracted = JSON.parse(jsonText) as ExtractionResult;
    
    // Same normalization as text extraction
    return {
      work: {
        ...extracted.work,
        genres: extracted.work.genres || [],
        themes: extracted.work.themes || [],
        moods: extracted.work.moods || [],
        content_warnings: extracted.work.content_warnings || [],
      },
      characters: (extracted.characters || []).map(char => ({
        ...char,
        aliases: char.aliases || [],
        personality_traits: char.personality_traits || [],
        ideals: char.ideals || [],
        bonds: char.bonds || [],
        flaws: char.flaws || [],
        fears: char.fears || [],
        motivations: char.motivations || [],
        secrets: char.secrets || [],
        mannerisms: char.mannerisms || [],
        catchphrases: char.catchphrases || [],
      })),
      locations: (extracted.locations || []).map(loc => ({
        ...loc,
        aliases: loc.aliases || [],
        sensory_details: loc.sensory_details || { sights: [], sounds: [], smells: [], textures: [] },
        notable_landmarks: loc.notable_landmarks || [],
        points_of_interest: loc.points_of_interest || [],
        dangers: loc.dangers || [],
        secrets: loc.secrets || [],
      })),
      events: (extracted.events || []).map(evt => ({
        ...evt,
        consequences: evt.consequences || [],
        participants: evt.participants || [],
      })),
      raw_text_sample: extracted.raw_text_sample || '',
      extraction_confidence: extracted.extraction_confidence || 50,
      notes: extracted.notes || [],
    };
  } catch (error) {
    console.error('Image extraction error:', error);
    throw new Error(`Failed to extract from image: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Helper to count words
export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}
