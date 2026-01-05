'use client';

import { useState } from 'react';
import { ExtractedEvent } from '@/types/database';
import { ChevronDown, ChevronUp, Plus, X, Clock, Trash2 } from 'lucide-react';

interface EventReviewFormProps {
  events: ExtractedEvent[];
  onSave: (events: ExtractedEvent[]) => void;
  onBack: () => void;
}

function EventCard({
  event,
  index,
  onUpdate,
  onDelete,
}: {
  event: ExtractedEvent;
  index: number;
  onUpdate: (evt: ExtractedEvent) => void;
  onDelete: () => void;
}) {
  const [isExpanded, setIsExpanded] = useState(index === 0);
  const [newConsequence, setNewConsequence] = useState('');
  const [newParticipant, setNewParticipant] = useState('');

  const updateField = <K extends keyof ExtractedEvent>(field: K, value: ExtractedEvent[K]) => {
    onUpdate({ ...event, [field]: value });
  };

  const addToArray = (field: 'consequences' | 'participants', value: string) => {
    const currentArray = event[field];
    if (value.trim() && !currentArray.includes(value.trim())) {
      updateField(field, [...currentArray, value.trim()]);
    }
  };

  const removeFromArray = (field: 'consequences' | 'participants', idx: number) => {
    updateField(field, event[field].filter((_, i) => i !== idx));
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
          <div className="w-12 h-12 rounded-full bg-amber-900/50 flex items-center justify-center">
            <Clock className="w-6 h-6 text-amber-400" />
          </div>
          <div className="text-left">
            <h3 className="text-lg font-display text-parchment-100">{event.title || 'Unnamed Event'}</h3>
            <p className="text-sm text-parchment-400">
              {event.event_date || 'Unknown time'}
              {event.location && ` • ${event.location}`}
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
          {/* Title */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">Event Title *</label>
            <input
              type="text"
              value={event.title}
              onChange={(e) => updateField('title', e.target.value)}
              className="input"
              placeholder="What happened?"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">Description</label>
            <textarea
              value={event.description || ''}
              onChange={(e) => updateField('description', e.target.value)}
              className="input min-h-24 resize-y"
              placeholder="Describe what happened in detail..."
            />
          </div>

          {/* When & Where */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-parchment-300 text-sm font-medium mb-2">When</label>
              <input
                type="text"
                value={event.event_date || ''}
                onChange={(e) => updateField('event_date', e.target.value)}
                className="input"
                placeholder="e.g., Chapter 3, Year 1042, Before the war"
              />
            </div>
            <div>
              <label className="block text-parchment-300 text-sm font-medium mb-2">Duration</label>
              <input
                type="text"
                value={event.duration || ''}
                onChange={(e) => updateField('duration', e.target.value)}
                className="input"
                placeholder="e.g., 3 days, instant, ongoing"
              />
            </div>
            <div>
              <label className="block text-parchment-300 text-sm font-medium mb-2">Location</label>
              <input
                type="text"
                value={event.location || ''}
                onChange={(e) => updateField('location', e.target.value)}
                className="input"
                placeholder="Where did it happen?"
              />
            </div>
          </div>

          {/* Significance */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">Significance</label>
            <textarea
              value={event.significance || ''}
              onChange={(e) => updateField('significance', e.target.value)}
              className="input min-h-20 resize-y"
              placeholder="Why is this event important? How does it affect the story?"
            />
          </div>

          {/* Participants */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">Participants</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {event.participants?.map((participant, idx) => (
                <span key={idx} className="tag-mystic flex items-center gap-1">
                  {participant}
                  <button type="button" onClick={() => removeFromArray('participants', idx)} className="hover:text-red-400">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newParticipant}
                onChange={(e) => setNewParticipant(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addToArray('participants', newParticipant);
                    setNewParticipant('');
                  }
                }}
                className="input flex-1"
                placeholder="Add a participant..."
              />
              <button type="button" onClick={() => { addToArray('participants', newParticipant); setNewParticipant(''); }} className="btn-secondary px-4">
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Consequences */}
          <div>
            <label className="block text-parchment-300 text-sm font-medium mb-2">Consequences</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {event.consequences?.map((consequence, idx) => (
                <span key={idx} className="tag flex items-center gap-1">
                  {consequence}
                  <button type="button" onClick={() => removeFromArray('consequences', idx)} className="hover:text-red-400">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newConsequence}
                onChange={(e) => setNewConsequence(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addToArray('consequences', newConsequence);
                    setNewConsequence('');
                  }
                }}
                className="input flex-1"
                placeholder="Add a consequence..."
              />
              <button type="button" onClick={() => { addToArray('consequences', newConsequence); setNewConsequence(''); }} className="btn-secondary px-4">
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Delete button */}
          <div className="pt-4 border-t border-tome-800">
            <button
              type="button"
              onClick={onDelete}
              className="flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Remove this event
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function EventReviewForm({ events, onSave, onBack }: EventReviewFormProps) {
  const [formData, setFormData] = useState<ExtractedEvent[]>(events);

  const updateEvent = (index: number, event: ExtractedEvent) => {
    setFormData(prev => prev.map((e, i) => i === index ? event : e));
  };

  const deleteEvent = (index: number) => {
    setFormData(prev => prev.filter((_, i) => i !== index));
  };

  const addNewEvent = () => {
    const newEvt: ExtractedEvent = {
      title: '',
      description: '',
      event_date: '',
      duration: '',
      location: '',
      significance: '',
      consequences: [],
      participants: [],
    };
    setFormData(prev => [...prev, newEvt]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-slide-up">
      {formData.length === 0 ? (
        <div className="card-elevated p-12 text-center">
          <Clock className="w-16 h-16 mx-auto text-parchment-500 mb-4" />
          <p className="text-parchment-400 mb-4">No timeline events detected in this work.</p>
          <button type="button" onClick={addNewEvent} className="btn-secondary">
            <Plus className="w-4 h-4 mr-2" />
            Add an Event
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {formData.map((event, index) => (
              <EventCard
                key={index}
                event={event}
                index={index}
                onUpdate={(evt) => updateEvent(index, evt)}
                onDelete={() => deleteEvent(index)}
              />
            ))}
          </div>

          <button type="button" onClick={addNewEvent} className="btn-secondary w-full">
            <Plus className="w-4 h-4 mr-2" />
            Add Another Event
          </button>
        </>
      )}

      {/* Actions */}
      <div className="flex justify-between pt-6 border-t border-tome-800">
        <button type="button" onClick={onBack} className="btn-ghost">
          ← Back to Locations
        </button>
        <button type="submit" className="btn-primary">
          Save to Archive ✨
        </button>
      </div>
    </form>
  );
}
