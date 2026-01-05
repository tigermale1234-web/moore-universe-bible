'use client';

import { useState } from 'react';
import { ExtractedLocation, LocationType } from '@/types/database';
import { ChevronDown, ChevronUp, Plus, X, MapPin, Trash2 } from 'lucide-react';

interface LocationReviewFormProps {
  locations: ExtractedLocation[];
  onSave: (locations: ExtractedLocation[]) => void;
  onBack: () => void;
}

const LOCATION_TYPES: { value: LocationType; label: string }[] = [
  { value: 'planet', label: '🌍 Planet' },
  { value: 'continent', label: '🗺️ Continent' },
  { value: 'country', label: '🏳️ Country' },
  { value: 'region', label: '🏔️ Region' },
  { value: 'city', label: '🏙️ City' },
  { value: 'town', label: '🏘️ Town' },
  { value: 'village', label: '🏡 Village' },
  { value: 'neighborhood', label: '🏠 Neighborhood' },
  { value: 'building', label: '🏛️ Building' },
  { value: 'room', label: '🚪 Room' },
  { value: 'natural_landmark', label: '⛰️ Natural Landmark' },
  { value: 'fictional_realm', label: '✨ Fictional Realm' },
  { value: 'vehicle', label: '🚀 Vehicle' },
  { value: 'other', label: '📍 Other' },
];

function LocationCard({
  location,
  index,
  onUpdate,
  onDelete,
}: {
  location: ExtractedLocation;
  index: number;
  onUpdate: (loc: ExtractedLocation) => void;
  onDelete: () => void;
}) {
  const [isExpanded, setIsExpanded] = useState(index === 0);
  const [newLandmark, setNewLandmark] = useState('');
  const [newDanger, setNewDanger] = useState('');
  const [newSecret, setNewSecret] = useState('');

  const updateField = <K extends keyof ExtractedLocation>(field: K, value: ExtractedLocation[K]) => {
    onUpdate({ ...location, [field]: value });
  };

  const updateSensory = (sense: 'sights' | 'sounds' | 'smells' | 'textures', value: string[]) => {
    updateField('sensory_details', {
      ...location.sensory_details,
      [sense]: value,
    });
  };

  const addToArray = (field: keyof ExtractedLocation, value: string) => {
    const currentArray = location[field] as string[];
    if (value.trim() && !currentArray.includes(value.trim())) {
      updateField(field, [...currentArray, value.trim()] as ExtractedLocation[typeof field]);
    }
  };

  const removeFromArray = (field: keyof ExtractedLocation, idx: number) => {
    const currentArray = location[field] as string[];
    updateField(field, currentArray.filter((_, i) => i !== idx) as ExtractedLocation[typeof field]);
  };

  const addSensoryItem = (sense: 'sights' | 'sounds' | 'smells' | 'textures', value: string) => {
    if (value.trim()) {
      const current = location.sensory_details?.[sense] || [];
      if (!current.includes(value.trim())) {
        updateSensory(sense, [...current, value.trim()]);
      }
    }
  };

  const removeSensoryItem = (sense: 'sights' | 'sounds' | 'smells' | 'textures', idx: number) => {
    const current = location.sensory_details?.[sense] || [];
    updateSensory(sense, current.filter((_, i) => i !== idx));
  };

  return (
    <div className="card-elevated overflow-hidden">
      {/* Header */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-ink-800/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-green-900/50 flex items-center justify-center">
            <MapPin className="w-6 h-6 text-green-400" />
          </div>
          <div className="text-left">
            <h3 className="text-lg font-display text-parchment-100">{location.name || 'Unnamed Location'}</h3>
            <p className="text-sm text-parchment-400">
              {LOCATION_TYPES.find(t => t.value === location.location_type)?.label || 'Unknown Type'}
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
                value={location.name}
                onChange={(e) => updateField('name', e.target.value)}
                className="input"
                placeholder="Location name"
              />
            </div>
            <div>
              <label className="block text-parchment-300 text-sm font-medium mb-2">Type</label>
              <div className="relative">
                <select
                  value={location.location_type}
                  onChange={(e) => updateField('location_type', e.target.value as LocationType)}
                  className="input appearance-none pr-10"
                >
                  {LOCATION_TYPES.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-parchment-500 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">Description</label>
            <textarea
              value={location.description || ''}
              onChange={(e) => updateField('description', e.target.value)}
              className="input min-h-24 resize-y"
              placeholder="Describe this location..."
            />
          </div>

          {/* Atmosphere */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">Atmosphere / Mood</label>
            <textarea
              value={location.atmosphere || ''}
              onChange={(e) => updateField('atmosphere', e.target.value)}
              className="input min-h-20 resize-y"
              placeholder="What's the vibe? How does it feel to be here?"
            />
          </div>

          {/* Geography & Climate */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-parchment-300 text-sm font-medium mb-2">Geography</label>
              <input
                type="text"
                value={location.geography || ''}
                onChange={(e) => updateField('geography', e.target.value)}
                className="input"
                placeholder="Terrain, landscape features..."
              />
            </div>
            <div>
              <label className="block text-parchment-300 text-sm font-medium mb-2">Climate</label>
              <input
                type="text"
                value={location.climate || ''}
                onChange={(e) => updateField('climate', e.target.value)}
                className="input"
                placeholder="Weather, temperature..."
              />
            </div>
          </div>

          {/* Sensory Details */}
          <div className="space-y-4">
            <h4 className="text-parchment-200 font-medium">Sensory Details</h4>
            
            {/* Sights */}
            <div>
              <label className="block text-parchment-400 text-sm mb-2">👁️ Sights</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {location.sensory_details?.sights?.map((sight, idx) => (
                  <span key={idx} className="tag flex items-center gap-1">
                    {sight}
                    <button type="button" onClick={() => removeSensoryItem('sights', idx)} className="hover:text-red-400">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <input
                type="text"
                className="input"
                placeholder="Add what you see... (press Enter)"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSensoryItem('sights', e.currentTarget.value);
                    e.currentTarget.value = '';
                  }
                }}
              />
            </div>

            {/* Sounds */}
            <div>
              <label className="block text-parchment-400 text-sm mb-2">👂 Sounds</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {location.sensory_details?.sounds?.map((sound, idx) => (
                  <span key={idx} className="tag flex items-center gap-1">
                    {sound}
                    <button type="button" onClick={() => removeSensoryItem('sounds', idx)} className="hover:text-red-400">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <input
                type="text"
                className="input"
                placeholder="Add what you hear... (press Enter)"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSensoryItem('sounds', e.currentTarget.value);
                    e.currentTarget.value = '';
                  }
                }}
              />
            </div>

            {/* Smells */}
            <div>
              <label className="block text-parchment-400 text-sm mb-2">👃 Smells</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {location.sensory_details?.smells?.map((smell, idx) => (
                  <span key={idx} className="tag flex items-center gap-1">
                    {smell}
                    <button type="button" onClick={() => removeSensoryItem('smells', idx)} className="hover:text-red-400">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <input
                type="text"
                className="input"
                placeholder="Add what you smell... (press Enter)"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSensoryItem('smells', e.currentTarget.value);
                    e.currentTarget.value = '';
                  }
                }}
              />
            </div>
          </div>

          {/* Notable Landmarks */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">Notable Landmarks</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {location.notable_landmarks?.map((landmark, idx) => (
                <span key={idx} className="tag-mystic flex items-center gap-1">
                  {landmark}
                  <button type="button" onClick={() => removeFromArray('notable_landmarks', idx)} className="hover:text-red-400">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newLandmark}
                onChange={(e) => setNewLandmark(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addToArray('notable_landmarks', newLandmark);
                    setNewLandmark('');
                  }
                }}
                className="input flex-1"
                placeholder="Add a landmark..."
              />
              <button type="button" onClick={() => { addToArray('notable_landmarks', newLandmark); setNewLandmark(''); }} className="btn-secondary px-4">
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* History */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">History</label>
            <textarea
              value={location.history || ''}
              onChange={(e) => updateField('history', e.target.value)}
              className="input min-h-20 resize-y"
              placeholder="The history of this place..."
            />
          </div>

          {/* Culture Notes */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">Culture Notes</label>
            <textarea
              value={location.culture_notes || ''}
              onChange={(e) => updateField('culture_notes', e.target.value)}
              className="input min-h-20 resize-y"
              placeholder="Culture, customs, inhabitants..."
            />
          </div>

          {/* Dangers */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">⚠️ Dangers</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {location.dangers?.map((danger, idx) => (
                <span key={idx} className="tag bg-red-900/30 text-red-300 border-red-800 flex items-center gap-1">
                  {danger}
                  <button type="button" onClick={() => removeFromArray('dangers', idx)} className="hover:text-red-400">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newDanger}
                onChange={(e) => setNewDanger(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addToArray('dangers', newDanger);
                    setNewDanger('');
                  }
                }}
                className="input flex-1"
                placeholder="Add a danger..."
              />
              <button type="button" onClick={() => { addToArray('dangers', newDanger); setNewDanger(''); }} className="btn-secondary px-4">
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Secrets */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">🤫 Secrets</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {location.secrets?.map((secret, idx) => (
                <span key={idx} className="tag bg-purple-900/30 text-purple-300 border-purple-800 flex items-center gap-1">
                  {secret}
                  <button type="button" onClick={() => removeFromArray('secrets', idx)} className="hover:text-red-400">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSecret}
                onChange={(e) => setNewSecret(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addToArray('secrets', newSecret);
                    setNewSecret('');
                  }
                }}
                className="input flex-1"
                placeholder="Add a secret..."
              />
              <button type="button" onClick={() => { addToArray('secrets', newSecret); setNewSecret(''); }} className="btn-secondary px-4">
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Story Significance */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">Significance to Story</label>
            <textarea
              value={location.significance_to_story || ''}
              onChange={(e) => updateField('significance_to_story', e.target.value)}
              className="input min-h-20 resize-y"
              placeholder="Why is this location important to the narrative?"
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
              Remove this location
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function LocationReviewForm({ locations, onSave, onBack }: LocationReviewFormProps) {
  const [formData, setFormData] = useState<ExtractedLocation[]>(locations);

  const updateLocation = (index: number, location: ExtractedLocation) => {
    setFormData(prev => prev.map((l, i) => i === index ? location : l));
  };

  const deleteLocation = (index: number) => {
    setFormData(prev => prev.filter((_, i) => i !== index));
  };

  const addNewLocation = () => {
    const newLoc: ExtractedLocation = {
      name: '',
      aliases: [],
      location_type: 'building',
      description: '',
      atmosphere: '',
      sensory_details: { sights: [], sounds: [], smells: [], textures: [] },
      geography: '',
      climate: '',
      notable_landmarks: [],
      population: '',
      culture_notes: '',
      history: '',
      points_of_interest: [],
      dangers: [],
      secrets: [],
      significance_to_story: '',
    };
    setFormData(prev => [...prev, newLoc]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-slide-up">
      {formData.length === 0 ? (
        <div className="card-elevated p-12 text-center">
          <MapPin className="w-16 h-16 mx-auto text-parchment-500 mb-4" />
          <p className="text-parchment-400 mb-4">No locations detected in this work.</p>
          <button type="button" onClick={addNewLocation} className="btn-secondary">
            <Plus className="w-4 h-4 mr-2" />
            Add a Location
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {formData.map((location, index) => (
              <LocationCard
                key={index}
                location={location}
                index={index}
                onUpdate={(loc) => updateLocation(index, loc)}
                onDelete={() => deleteLocation(index)}
              />
            ))}
          </div>

          <button type="button" onClick={addNewLocation} className="btn-secondary w-full">
            <Plus className="w-4 h-4 mr-2" />
            Add Another Location
          </button>
        </>
      )}

      {/* Actions */}
      <div className="flex justify-between pt-6 border-t border-tome-800">
        <button type="button" onClick={onBack} className="btn-ghost">
          ← Back to Characters
        </button>
        <button type="submit" className="btn-primary">
          Continue to Events →
        </button>
      </div>
    </form>
  );
}
