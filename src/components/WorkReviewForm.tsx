'use client';

import { useState } from 'react';
import { ExtractedWork, WorkType, WorkStatus, POVStyle } from '@/types/database';
import { ChevronDown, Plus, X } from 'lucide-react';

interface WorkReviewFormProps {
  work: ExtractedWork;
  onSave: (work: ExtractedWork) => void;
  onBack?: () => void;
}

const WORK_TYPES: { value: WorkType; label: string }[] = [
  { value: 'novel', label: '📚 Novel' },
  { value: 'short_story', label: '📄 Short Story' },
  { value: 'poem', label: '🎭 Poem' },
  { value: 'song_lyrics', label: '🎵 Song Lyrics' },
  { value: 'journalism', label: '📰 Journalism' },
  { value: 'essay_blog', label: '✍️ Essay/Blog Post' },
  { value: 'dm_worldbuilding', label: '🗺️ DM World-Building' },
  { value: 'dnd_session', label: '🎲 D&D Session' },
  { value: 'other', label: '📝 Other' },
];

const WORK_STATUSES: { value: WorkStatus; label: string }[] = [
  { value: 'idea', label: '💡 Idea' },
  { value: 'outline', label: '📋 Outline' },
  { value: 'first_draft', label: '✏️ First Draft' },
  { value: 'revision', label: '🔄 Revision' },
  { value: 'editing', label: '✂️ Editing' },
  { value: 'final_draft', label: '📜 Final Draft' },
  { value: 'published', label: '🎉 Published' },
  { value: 'archived', label: '📦 Archived' },
];

const POV_STYLES: { value: POVStyle; label: string }[] = [
  { value: 'first_person', label: 'First Person (I/We)' },
  { value: 'second_person', label: 'Second Person (You)' },
  { value: 'third_person_limited', label: 'Third Person Limited' },
  { value: 'third_person_omniscient', label: 'Third Person Omniscient' },
  { value: 'alternating_pov', label: 'Alternating POV' },
  { value: 'multiple_first_person', label: 'Multiple First Person' },
  { value: 'epistolary', label: 'Epistolary (Letters/Documents)' },
  { value: 'stream_of_consciousness', label: 'Stream of Consciousness' },
  { value: 'unreliable_narrator', label: 'Unreliable Narrator' },
  { value: 'frame_narrative', label: 'Frame Narrative' },
  { value: 'other', label: 'Other' },
];

export function WorkReviewForm({ work, onSave, onBack }: WorkReviewFormProps) {
  const [formData, setFormData] = useState<ExtractedWork>(work);
  const [newGenre, setNewGenre] = useState('');
  const [newTheme, setNewTheme] = useState('');
  const [newMood, setNewMood] = useState('');
  const [newWarning, setNewWarning] = useState('');

  const updateField = <K extends keyof ExtractedWork>(field: K, value: ExtractedWork[K]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addToArray = (field: 'genres' | 'themes' | 'moods' | 'content_warnings', value: string) => {
    if (value.trim() && !formData[field].includes(value.trim())) {
      updateField(field, [...formData[field], value.trim()]);
    }
  };

  const removeFromArray = (field: 'genres' | 'themes' | 'moods' | 'content_warnings', index: number) => {
    updateField(field, formData[field].filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 animate-slide-up">
      {/* Title & Type */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-parchment-300 text-sm font-medium mb-2">
            Title *
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => updateField('title', e.target.value)}
            className="input text-xl font-display"
            placeholder="The title of your work"
            required
          />
        </div>

        <div>
          <label className="block text-parchment-300 text-sm font-medium mb-2">
            Work Type *
          </label>
          <div className="relative">
            <select
              value={formData.work_type}
              onChange={(e) => updateField('work_type', e.target.value as WorkType)}
              className="input appearance-none pr-10"
            >
              {WORK_TYPES.map(type => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-parchment-500 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Status & Word Count */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label className="block text-parchment-300 text-sm font-medium mb-2">
            Status
          </label>
          <div className="relative">
            <select
              value={formData.status}
              onChange={(e) => updateField('status', e.target.value as WorkStatus)}
              className="input appearance-none pr-10"
            >
              {WORK_STATUSES.map(status => (
                <option key={status.value} value={status.value}>{status.label}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-parchment-500 pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-parchment-300 text-sm font-medium mb-2">
            Word Count
          </label>
          <input
            type="number"
            value={formData.word_count || ''}
            onChange={(e) => updateField('word_count', parseInt(e.target.value) || 0)}
            className="input"
            placeholder="Estimated words"
          />
        </div>

        <div>
          <label className="block text-parchment-300 text-sm font-medium mb-2">
            Tense
          </label>
          <div className="relative">
            <select
              value={formData.tense || ''}
              onChange={(e) => updateField('tense', e.target.value)}
              className="input appearance-none pr-10"
            >
              <option value="">Select tense</option>
              <option value="past">Past Tense</option>
              <option value="present">Present Tense</option>
              <option value="future">Future Tense</option>
              <option value="mixed">Mixed</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-parchment-500 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* POV Style */}
      <div>
        <label className="block text-parchment-300 text-sm font-medium mb-2">
          Point of View
        </label>
        <div className="relative">
          <select
            value={formData.pov_style || ''}
            onChange={(e) => updateField('pov_style', e.target.value as POVStyle)}
            className="input appearance-none pr-10"
          >
            <option value="">Select POV style</option>
            {POV_STYLES.map(pov => (
              <option key={pov.value} value={pov.value}>{pov.label}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-parchment-500 pointer-events-none" />
        </div>
      </div>

      {/* Logline */}
      <div>
        <label className="block text-parchment-300 text-sm font-medium mb-2">
          Logline
          <span className="text-parchment-500 font-normal ml-2">(One-sentence hook)</span>
        </label>
        <input
          type="text"
          value={formData.logline || ''}
          onChange={(e) => updateField('logline', e.target.value)}
          className="input"
          placeholder="A compelling one-sentence summary..."
        />
      </div>

      {/* Synopsis */}
      <div>
        <label className="block text-parchment-300 text-sm font-medium mb-2">
          Synopsis
        </label>
        <textarea
          value={formData.synopsis || ''}
          onChange={(e) => updateField('synopsis', e.target.value)}
          className="input min-h-32 resize-y"
          placeholder="A longer summary of the work..."
        />
      </div>

      {/* Voice Notes */}
      <div>
        <label className="block text-parchment-300 text-sm font-medium mb-2">
          Voice & Style Notes
        </label>
        <textarea
          value={formData.voice_notes || ''}
          onChange={(e) => updateField('voice_notes', e.target.value)}
          className="input min-h-24 resize-y"
          placeholder="Notes about the writing voice, style, tone..."
        />
      </div>

      {/* Genres */}
      <div>
        <label className="block text-parchment-300 text-sm font-medium mb-2">
          Genres
        </label>
        <div className="flex flex-wrap gap-2 mb-3">
          {formData.genres.map((genre, index) => (
            <span key={index} className="tag-mystic flex items-center gap-1">
              {genre}
              <button
                type="button"
                onClick={() => removeFromArray('genres', index)}
                className="hover:text-red-400"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newGenre}
            onChange={(e) => setNewGenre(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addToArray('genres', newGenre);
                setNewGenre('');
              }
            }}
            className="input flex-1"
            placeholder="Add a genre..."
          />
          <button
            type="button"
            onClick={() => {
              addToArray('genres', newGenre);
              setNewGenre('');
            }}
            className="btn-secondary px-4"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Themes */}
      <div>
        <label className="block text-parchment-300 text-sm font-medium mb-2">
          Themes
        </label>
        <div className="flex flex-wrap gap-2 mb-3">
          {formData.themes.map((theme, index) => (
            <span key={index} className="tag flex items-center gap-1">
              {theme}
              <button
                type="button"
                onClick={() => removeFromArray('themes', index)}
                className="hover:text-red-400"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newTheme}
            onChange={(e) => setNewTheme(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addToArray('themes', newTheme);
                setNewTheme('');
              }
            }}
            className="input flex-1"
            placeholder="Add a theme..."
          />
          <button
            type="button"
            onClick={() => {
              addToArray('themes', newTheme);
              setNewTheme('');
            }}
            className="btn-secondary px-4"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Moods */}
      <div>
        <label className="block text-parchment-300 text-sm font-medium mb-2">
          Moods / Atmosphere
        </label>
        <div className="flex flex-wrap gap-2 mb-3">
          {formData.moods.map((mood, index) => (
            <span key={index} className="tag flex items-center gap-1">
              {mood}
              <button
                type="button"
                onClick={() => removeFromArray('moods', index)}
                className="hover:text-red-400"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newMood}
            onChange={(e) => setNewMood(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addToArray('moods', newMood);
                setNewMood('');
              }
            }}
            className="input flex-1"
            placeholder="Add a mood..."
          />
          <button
            type="button"
            onClick={() => {
              addToArray('moods', newMood);
              setNewMood('');
            }}
            className="btn-secondary px-4"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Content Warnings */}
      <div>
        <label className="block text-parchment-300 text-sm font-medium mb-2">
          Content Warnings
        </label>
        <div className="flex flex-wrap gap-2 mb-3">
          {formData.content_warnings.map((warning, index) => (
            <span key={index} className="tag bg-red-900/30 text-red-300 border-red-800 flex items-center gap-1">
              {warning}
              <button
                type="button"
                onClick={() => removeFromArray('content_warnings', index)}
                className="hover:text-red-400"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newWarning}
            onChange={(e) => setNewWarning(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addToArray('content_warnings', newWarning);
                setNewWarning('');
              }
            }}
            className="input flex-1"
            placeholder="Add a content warning..."
          />
          <button
            type="button"
            onClick={() => {
              addToArray('content_warnings', newWarning);
              setNewWarning('');
            }}
            className="btn-secondary px-4"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between pt-6 border-t border-tome-800">
        {onBack && (
          <button type="button" onClick={onBack} className="btn-ghost">
            ← Back
          </button>
        )}
        <button type="submit" className="btn-primary ml-auto">
          Continue to Characters →
        </button>
      </div>
    </form>
  );
}
