'use client';

import { useState } from 'react';
import { ExtractedCharacter, CharacterRole } from '@/types/database';
import { ChevronDown, ChevronUp, Plus, X, User, Trash2 } from 'lucide-react';

interface CharacterReviewFormProps {
  characters: ExtractedCharacter[];
  onSave: (characters: ExtractedCharacter[]) => void;
  onBack: () => void;
}

const CHARACTER_ROLES: { value: CharacterRole; label: string }[] = [
  { value: 'protagonist', label: '⭐ Protagonist' },
  { value: 'antagonist', label: '👿 Antagonist' },
  { value: 'deuteragonist', label: '🌟 Deuteragonist' },
  { value: 'supporting', label: '👥 Supporting' },
  { value: 'minor', label: '👤 Minor' },
  { value: 'mentioned_only', label: '💭 Mentioned Only' },
  { value: 'narrator', label: '📖 Narrator' },
];

function CharacterCard({ 
  character, 
  index, 
  onUpdate, 
  onDelete 
}: { 
  character: ExtractedCharacter; 
  index: number; 
  onUpdate: (char: ExtractedCharacter) => void;
  onDelete: () => void;
}) {
  const [isExpanded, setIsExpanded] = useState(index === 0);
  const [newTrait, setNewTrait] = useState('');
  const [newFlaw, setNewFlaw] = useState('');
  const [newMotivation, setNewMotivation] = useState('');

  const updateField = <K extends keyof ExtractedCharacter>(field: K, value: ExtractedCharacter[K]) => {
    onUpdate({ ...character, [field]: value });
  };

  const addToArray = (field: keyof ExtractedCharacter, value: string) => {
    const currentArray = character[field] as string[];
    if (value.trim() && !currentArray.includes(value.trim())) {
      updateField(field, [...currentArray, value.trim()] as ExtractedCharacter[typeof field]);
    }
  };

  const removeFromArray = (field: keyof ExtractedCharacter, idx: number) => {
    const currentArray = character[field] as string[];
    updateField(field, currentArray.filter((_, i) => i !== idx) as ExtractedCharacter[typeof field]);
  };

  return (
    <div className="card-elevated overflow-hidden">
      {/* Header - always visible */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-ink-800/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-mystic-900/50 flex items-center justify-center">
            <User className="w-6 h-6 text-mystic-400" />
          </div>
          <div className="text-left">
            <h3 className="text-lg font-display text-parchment-100">{character.name || 'Unnamed Character'}</h3>
            <p className="text-sm text-parchment-400">
              {CHARACTER_ROLES.find(r => r.value === character.role)?.label || 'Unknown Role'}
              {character.species && character.species !== 'human' && ` • ${character.species}`}
            </p>
          </div>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-parchment-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-parchment-400" />
        )}
      </button>

      {/* Expanded content */}
      {isExpanded && (
        <div className="p-6 pt-2 space-y-6 border-t border-tome-800">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-parchment-300 text-sm font-medium mb-2">Name *</label>
              <input
                type="text"
                value={character.name}
                onChange={(e) => updateField('name', e.target.value)}
                className="input"
                placeholder="Character name"
              />
            </div>
            <div>
              <label className="block text-parchment-300 text-sm font-medium mb-2">Role</label>
              <div className="relative">
                <select
                  value={character.role}
                  onChange={(e) => updateField('role', e.target.value as CharacterRole)}
                  className="input appearance-none pr-10"
                >
                  {CHARACTER_ROLES.map(role => (
                    <option key={role.value} value={role.value}>{role.label}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-parchment-500 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Demographics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-parchment-300 text-sm font-medium mb-2">Age</label>
              <input
                type="text"
                value={character.age || ''}
                onChange={(e) => updateField('age', e.target.value)}
                className="input"
                placeholder="e.g., 25, mid-30s"
              />
            </div>
            <div>
              <label className="block text-parchment-300 text-sm font-medium mb-2">Gender</label>
              <input
                type="text"
                value={character.gender || ''}
                onChange={(e) => updateField('gender', e.target.value)}
                className="input"
                placeholder="Gender"
              />
            </div>
            <div>
              <label className="block text-parchment-300 text-sm font-medium mb-2">Pronouns</label>
              <input
                type="text"
                value={character.pronouns || ''}
                onChange={(e) => updateField('pronouns', e.target.value)}
                className="input"
                placeholder="e.g., she/her"
              />
            </div>
            <div>
              <label className="block text-parchment-300 text-sm font-medium mb-2">Species</label>
              <input
                type="text"
                value={character.species || ''}
                onChange={(e) => updateField('species', e.target.value)}
                className="input"
                placeholder="e.g., human, elf"
              />
            </div>
          </div>

          {/* Physical Description */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">Physical Description</label>
            <textarea
              value={character.physical_description || ''}
              onChange={(e) => updateField('physical_description', e.target.value)}
              className="input min-h-20 resize-y"
              placeholder="Describe their appearance..."
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-parchment-300 text-sm font-medium mb-2">Height</label>
              <input
                type="text"
                value={character.height || ''}
                onChange={(e) => updateField('height', e.target.value)}
                className="input"
                placeholder="e.g., 5'8\""
              />
            </div>
            <div>
              <label className="block text-parchment-300 text-sm font-medium mb-2">Build</label>
              <input
                type="text"
                value={character.build || ''}
                onChange={(e) => updateField('build', e.target.value)}
                className="input"
                placeholder="e.g., athletic"
              />
            </div>
            <div>
              <label className="block text-parchment-300 text-sm font-medium mb-2">Hair</label>
              <input
                type="text"
                value={character.hair || ''}
                onChange={(e) => updateField('hair', e.target.value)}
                className="input"
                placeholder="Hair color/style"
              />
            </div>
            <div>
              <label className="block text-parchment-300 text-sm font-medium mb-2">Eyes</label>
              <input
                type="text"
                value={character.eyes || ''}
                onChange={(e) => updateField('eyes', e.target.value)}
                className="input"
                placeholder="Eye color"
              />
            </div>
          </div>

          {/* Personality Summary */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">Personality Summary</label>
            <textarea
              value={character.personality_summary || ''}
              onChange={(e) => updateField('personality_summary', e.target.value)}
              className="input min-h-20 resize-y"
              placeholder="A brief overview of their personality..."
            />
          </div>

          {/* Personality Traits */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">Personality Traits</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {character.personality_traits?.map((trait, idx) => (
                <span key={idx} className="tag-mystic flex items-center gap-1">
                  {trait}
                  <button type="button" onClick={() => removeFromArray('personality_traits', idx)} className="hover:text-red-400">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTrait}
                onChange={(e) => setNewTrait(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addToArray('personality_traits', newTrait);
                    setNewTrait('');
                  }
                }}
                className="input flex-1"
                placeholder="Add a trait..."
              />
              <button type="button" onClick={() => { addToArray('personality_traits', newTrait); setNewTrait(''); }} className="btn-secondary px-4">
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Flaws */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">Flaws</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {character.flaws?.map((flaw, idx) => (
                <span key={idx} className="tag bg-red-900/30 text-red-300 border-red-800 flex items-center gap-1">
                  {flaw}
                  <button type="button" onClick={() => removeFromArray('flaws', idx)} className="hover:text-red-400">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newFlaw}
                onChange={(e) => setNewFlaw(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addToArray('flaws', newFlaw);
                    setNewFlaw('');
                  }
                }}
                className="input flex-1"
                placeholder="Add a flaw..."
              />
              <button type="button" onClick={() => { addToArray('flaws', newFlaw); setNewFlaw(''); }} className="btn-secondary px-4">
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Motivations */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">Motivations</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {character.motivations?.map((motivation, idx) => (
                <span key={idx} className="tag flex items-center gap-1">
                  {motivation}
                  <button type="button" onClick={() => removeFromArray('motivations', idx)} className="hover:text-red-400">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newMotivation}
                onChange={(e) => setNewMotivation(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addToArray('motivations', newMotivation);
                    setNewMotivation('');
                  }
                }}
                className="input flex-1"
                placeholder="Add a motivation..."
              />
              <button type="button" onClick={() => { addToArray('motivations', newMotivation); setNewMotivation(''); }} className="btn-secondary px-4">
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Backstory */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">Backstory</label>
            <textarea
              value={character.backstory || ''}
              onChange={(e) => updateField('backstory', e.target.value)}
              className="input min-h-24 resize-y"
              placeholder="Their history before the story begins..."
            />
          </div>

          {/* Character Arc */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">Character Arc</label>
            <textarea
              value={character.character_arc || ''}
              onChange={(e) => updateField('character_arc', e.target.value)}
              className="input min-h-20 resize-y"
              placeholder="How do they change throughout the story?"
            />
          </div>

          {/* Speech Patterns */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">Speech Patterns & Verbal Tics</label>
            <textarea
              value={character.speech_patterns || ''}
              onChange={(e) => updateField('speech_patterns', e.target.value)}
              className="input min-h-16 resize-y"
              placeholder="How do they speak? Any distinctive phrases or patterns?"
            />
          </div>

          {/* Delete button */}
          <div className="pt-4 border-t border-tome-800">
            <button
              type="button"
              onClick={onDelete}
              className="flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Remove this character
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function CharacterReviewForm({ characters, onSave, onBack }: CharacterReviewFormProps) {
  const [formData, setFormData] = useState<ExtractedCharacter[]>(characters);

  const updateCharacter = (index: number, character: ExtractedCharacter) => {
    setFormData(prev => prev.map((c, i) => i === index ? character : c));
  };

  const deleteCharacter = (index: number) => {
    setFormData(prev => prev.filter((_, i) => i !== index));
  };

  const addNewCharacter = () => {
    const newChar: ExtractedCharacter = {
      name: '',
      aliases: [],
      role: 'supporting',
      age: '',
      gender: '',
      pronouns: '',
      species: 'human',
      physical_description: '',
      height: '',
      build: '',
      hair: '',
      eyes: '',
      distinguishing_features: '',
      typical_clothing: '',
      personality_summary: '',
      personality_traits: [],
      ideals: [],
      bonds: [],
      flaws: [],
      fears: [],
      motivations: [],
      secrets: [],
      backstory: '',
      birthplace: '',
      occupation: '',
      social_class: '',
      speech_patterns: '',
      mannerisms: [],
      catchphrases: [],
      character_arc: '',
      internal_conflict: '',
      external_conflict: '',
      first_appearance: '',
    };
    setFormData(prev => [...prev, newChar]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-slide-up">
      {formData.length === 0 ? (
        <div className="card-elevated p-12 text-center">
          <User className="w-16 h-16 mx-auto text-parchment-500 mb-4" />
          <p className="text-parchment-400 mb-4">No characters detected in this work.</p>
          <button type="button" onClick={addNewCharacter} className="btn-secondary">
            <Plus className="w-4 h-4 mr-2" />
            Add a Character
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {formData.map((character, index) => (
              <CharacterCard
                key={index}
                character={character}
                index={index}
                onUpdate={(char) => updateCharacter(index, char)}
                onDelete={() => deleteCharacter(index)}
              />
            ))}
          </div>

          <button type="button" onClick={addNewCharacter} className="btn-secondary w-full">
            <Plus className="w-4 h-4 mr-2" />
            Add Another Character
          </button>
        </>
      )}

      {/* Actions */}
      <div className="flex justify-between pt-6 border-t border-tome-800">
        <button type="button" onClick={onBack} className="btn-ghost">
          ← Back to Work Details
        </button>
        <button type="submit" className="btn-primary">
          Continue to Locations →
        </button>
      </div>
    </form>
  );
}
