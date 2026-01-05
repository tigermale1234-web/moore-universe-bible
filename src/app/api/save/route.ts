import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { ExtractedWork, ExtractedCharacter, ExtractedLocation, ExtractedEvent } from '@/types/database';

interface SaveRequest {
  work: ExtractedWork;
  characters: ExtractedCharacter[];
  locations: ExtractedLocation[];
  events: ExtractedEvent[];
  originalFileName?: string;
  originalFileType?: string;
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    
    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: SaveRequest = await request.json();
    const { work, characters, locations, events, originalFileName, originalFileType } = body;

    // 1. Create the work
    const { data: savedWork, error: workError } = await supabase
      .from('works')
      .insert({
        title: work.title,
        work_type: work.work_type,
        status: work.status,
        logline: work.logline,
        synopsis: work.synopsis,
        word_count: work.word_count,
        pov_style: work.pov_style,
        tense: work.tense,
        voice_notes: work.voice_notes,
        genres: work.genres,
        themes: work.themes,
        moods: work.moods,
        content_warnings: work.content_warnings,
        original_file_name: originalFileName,
        original_file_type: originalFileType,
        ai_extracted_data: { work, characters, locations, events },
        ai_processed_at: new Date().toISOString(),
        extraction_reviewed: true,
        created_by: user.id,
      })
      .select()
      .single();

    if (workError) {
      console.error('Work save error:', workError);
      return NextResponse.json({ error: workError.message }, { status: 500 });
    }

    const workId = savedWork.id;

    // 2. Create characters and link to work
    for (const char of characters) {
      // Check if character already exists (by name)
      const { data: existingChar } = await supabase
        .from('characters')
        .select('id')
        .eq('name', char.name)
        .eq('created_by', user.id)
        .single();

      let characterId: string;

      if (existingChar) {
        characterId = existingChar.id;
      } else {
        const { data: newChar, error: charError } = await supabase
          .from('characters')
          .insert({
            name: char.name,
            aliases: char.aliases,
            age: char.age,
            gender: char.gender,
            pronouns: char.pronouns,
            species: char.species,
            physical_description: char.physical_description,
            height: char.height,
            build: char.build,
            hair: char.hair,
            eyes: char.eyes,
            distinguishing_features: char.distinguishing_features,
            typical_clothing: char.typical_clothing,
            personality_summary: char.personality_summary,
            personality_traits: char.personality_traits,
            ideals: char.ideals,
            bonds: char.bonds,
            flaws: char.flaws,
            fears: char.fears,
            motivations: char.motivations,
            secrets: char.secrets,
            backstory: char.backstory,
            birthplace: char.birthplace,
            occupation: char.occupation,
            social_class: char.social_class,
            speech_patterns: char.speech_patterns,
            mannerisms: char.mannerisms,
            catchphrases: char.catchphrases,
            character_arc: char.character_arc,
            internal_conflict: char.internal_conflict,
            external_conflict: char.external_conflict,
            created_by: user.id,
          })
          .select()
          .single();

        if (charError) {
          console.error('Character save error:', charError);
          continue;
        }
        characterId = newChar.id;
      }

      // Link character to work
      await supabase
        .from('character_work_appearances')
        .insert({
          character_id: characterId,
          work_id: workId,
          role: char.role,
          first_appearance_chapter: char.first_appearance,
        });
    }

    // 3. Create locations and link to work
    for (const loc of locations) {
      // Check if location already exists (by name)
      const { data: existingLoc } = await supabase
        .from('locations')
        .select('id')
        .eq('name', loc.name)
        .eq('created_by', user.id)
        .single();

      let locationId: string;

      if (existingLoc) {
        locationId = existingLoc.id;
      } else {
        const { data: newLoc, error: locError } = await supabase
          .from('locations')
          .insert({
            name: loc.name,
            aliases: loc.aliases,
            location_type: loc.location_type,
            description: loc.description,
            atmosphere: loc.atmosphere,
            sensory_details: loc.sensory_details,
            geography: loc.geography,
            climate: loc.climate,
            notable_landmarks: loc.notable_landmarks,
            population: loc.population,
            culture_notes: loc.culture_notes,
            history: loc.history,
            points_of_interest: loc.points_of_interest,
            dangers: loc.dangers,
            secrets: loc.secrets,
            created_by: user.id,
          })
          .select()
          .single();

        if (locError) {
          console.error('Location save error:', locError);
          continue;
        }
        locationId = newLoc.id;
      }

      // Link location to work
      await supabase
        .from('location_work_appearances')
        .insert({
          location_id: locationId,
          work_id: workId,
          significance: loc.significance_to_story,
        });
    }

    // 4. Create timeline events and link to work
    for (const evt of events) {
      const { data: newEvent, error: evtError } = await supabase
        .from('timeline_events')
        .insert({
          title: evt.title,
          description: evt.description,
          event_date: evt.event_date,
          duration: evt.duration,
          significance: evt.significance,
          consequences: evt.consequences,
          participants: evt.participants,
          created_by: user.id,
        })
        .select()
        .single();

      if (evtError) {
        console.error('Event save error:', evtError);
        continue;
      }

      // Link event to work
      await supabase
        .from('timeline_event_work_appearances')
        .insert({
          event_id: newEvent.id,
          work_id: workId,
          is_depicted: true,
        });
    }

    return NextResponse.json({
      success: true,
      workId,
      message: 'Work saved successfully!',
    });
  } catch (error) {
    console.error('Save error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to save' },
      { status: 500 }
    );
  }
}
