'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Search, Filter, X, BookOpen, User, MapPin, Clock } from 'lucide-react';
import Link from 'next/link';

interface SearchResult {
  type: 'work' | 'character' | 'location' | 'event';
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  tags?: string[];
}

interface UniversalSearchProps {
  userRole: string;
  userId: string;
}

export function UniversalSearch({ userRole, userId }: UniversalSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'works' | 'characters' | 'locations' | 'events'>('all');
  
  const supabase = createClient();

  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    const searchResults: SearchResult[] = [];
    const searchTerm = `%${searchQuery}%`;

    try {
      // Different queries based on role
      if (userRole === 'admin') {
        // Admin can search everything
        if (filter === 'all' || filter === 'works') {
          const { data: works } = await supabase
            .from('works')
            .select('id, title, subtitle, logline, genres, work_type')
            .or(`title.ilike.${searchTerm},logline.ilike.${searchTerm},synopsis.ilike.${searchTerm}`)
            .limit(10);

          if (works) {
            searchResults.push(...works.map(w => ({
              type: 'work' as const,
              id: w.id,
              title: w.title,
              subtitle: w.work_type,
              description: w.logline || undefined,
              tags: w.genres || [],
            })));
          }
        }

        if (filter === 'all' || filter === 'characters') {
          const { data: characters } = await supabase
            .from('characters')
            .select('id, name, species, occupation, personality_summary')
            .or(`name.ilike.${searchTerm},occupation.ilike.${searchTerm},personality_summary.ilike.${searchTerm}`)
            .limit(10);

          if (characters) {
            searchResults.push(...characters.map(c => ({
              type: 'character' as const,
              id: c.id,
              title: c.name,
              subtitle: [c.species, c.occupation].filter(Boolean).join(' • ') || undefined,
              description: c.personality_summary || undefined,
            })));
          }
        }

        if (filter === 'all' || filter === 'locations') {
          const { data: locations } = await supabase
            .from('locations')
            .select('id, name, location_type, description, atmosphere')
            .or(`name.ilike.${searchTerm},description.ilike.${searchTerm}`)
            .limit(10);

          if (locations) {
            searchResults.push(...locations.map(l => ({
              type: 'location' as const,
              id: l.id,
              title: l.name,
              subtitle: l.location_type,
              description: l.atmosphere || l.description || undefined,
            })));
          }
        }

        if (filter === 'all' || filter === 'events') {
          const { data: events } = await supabase
            .from('timeline_events')
            .select('id, title, event_date, description, significance')
            .or(`title.ilike.${searchTerm},description.ilike.${searchTerm}`)
            .limit(10);

          if (events) {
            searchResults.push(...events.map(e => ({
              type: 'event' as const,
              id: e.id,
              title: e.title,
              subtitle: e.event_date || undefined,
              description: e.significance || e.description || undefined,
            })));
          }
        }
      } else {
        // Non-admin users can only search works they have access to
        // First get the work IDs they have access to
        const { data: accessibleWorks } = await supabase
          .from('work_access')
          .select('work_id')
          .eq('user_id', userId);

        const workIds = accessibleWorks?.map(w => w.work_id) || [];

        if (workIds.length === 0) {
          setResults([]);
          setIsSearching(false);
          return;
        }

        if (filter === 'all' || filter === 'works') {
          const { data: works } = await supabase
            .from('works')
            .select('id, title, subtitle, logline, genres, work_type, content_warnings')
            .in('id', workIds)
            .or(`title.ilike.${searchTerm},logline.ilike.${searchTerm},synopsis.ilike.${searchTerm}`)
            .limit(10);

          if (works) {
            searchResults.push(...works.map(w => ({
              type: 'work' as const,
              id: w.id,
              title: w.title,
              subtitle: w.work_type,
              description: w.logline || undefined,
              tags: [...(w.genres || []), ...(w.content_warnings || [])],
            })));
          }
        }

        // Get characters that appear in accessible works
        if (filter === 'all' || filter === 'characters') {
          const { data: characters } = await supabase
            .from('characters')
            .select(`
              id, name, species, occupation, personality_summary,
              character_work_appearances!inner(work_id)
            `)
            .in('character_work_appearances.work_id', workIds)
            .or(`name.ilike.${searchTerm},occupation.ilike.${searchTerm}`)
            .limit(10);

          if (characters) {
            searchResults.push(...characters.map(c => ({
              type: 'character' as const,
              id: c.id,
              title: c.name,
              subtitle: [c.species, c.occupation].filter(Boolean).join(' • ') || undefined,
              description: c.personality_summary || undefined,
            })));
          }
        }

        // Get locations that appear in accessible works
        if (filter === 'all' || filter === 'locations') {
          const { data: locations } = await supabase
            .from('locations')
            .select(`
              id, name, location_type, description, atmosphere,
              location_work_appearances!inner(work_id)
            `)
            .in('location_work_appearances.work_id', workIds)
            .or(`name.ilike.${searchTerm},description.ilike.${searchTerm}`)
            .limit(10);

          if (locations) {
            searchResults.push(...locations.map(l => ({
              type: 'location' as const,
              id: l.id,
              title: l.name,
              subtitle: l.location_type,
              description: l.atmosphere || l.description || undefined,
            })));
          }
        }

        // Get events that appear in accessible works
        if (filter === 'all' || filter === 'events') {
          const { data: events } = await supabase
            .from('timeline_events')
            .select(`
              id, title, event_date, description, significance,
              timeline_event_work_appearances!inner(work_id)
            `)
            .in('timeline_event_work_appearances.work_id', workIds)
            .or(`title.ilike.${searchTerm},description.ilike.${searchTerm}`)
            .limit(10);

          if (events) {
            searchResults.push(...events.map(e => ({
              type: 'event' as const,
              id: e.id,
              title: e.title,
              subtitle: e.event_date || undefined,
              description: e.significance || e.description || undefined,
            })));
          }
        }
      }

      setResults(searchResults);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  }, [supabase, userRole, userId, filter]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query) {
        performSearch(query);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, performSearch]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'work': return <BookOpen className="w-5 h-5" />;
      case 'character': return <User className="w-5 h-5" />;
      case 'location': return <MapPin className="w-5 h-5" />;
      case 'event': return <Clock className="w-5 h-5" />;
      default: return null;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'work': return 'text-mystic-400 bg-mystic-900/30';
      case 'character': return 'text-blue-400 bg-blue-900/30';
      case 'location': return 'text-green-400 bg-green-900/30';
      case 'event': return 'text-amber-400 bg-amber-900/30';
      default: return 'text-parchment-400 bg-ink-800';
    }
  };

  const getLink = (result: SearchResult) => {
    switch (result.type) {
      case 'work': return `/work/${result.id}`;
      case 'character': return `/character/${result.id}`;
      case 'location': return `/location/${result.id}`;
      case 'event': return `/event/${result.id}`;
      default: return '#';
    }
  };

  return (
    <div className="relative">
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-parchment-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search works, characters, locations, events..."
          className="input pl-11 pr-10"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              setResults([]);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-parchment-500 hover:text-parchment-300"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Filter Pills */}
      {isOpen && query && (
        <div className="absolute top-full left-0 right-0 mt-2 z-50">
          <div className="card-elevated p-4 max-h-96 overflow-y-auto">
            {/* Filter options */}
            <div className="flex gap-2 mb-4 flex-wrap">
              {(['all', 'works', 'characters', 'locations', 'events'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    filter === f
                      ? 'bg-mystic-600 text-white'
                      : 'bg-ink-800 text-parchment-400 hover:text-parchment-200'
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>

            {/* Results */}
            {isSearching ? (
              <div className="text-center py-8 text-parchment-400">
                <div className="w-6 h-6 border-2 border-mystic-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                Searching...
              </div>
            ) : results.length > 0 ? (
              <div className="space-y-2">
                {results.map((result) => (
                  <Link
                    key={`${result.type}-${result.id}`}
                    href={getLink(result)}
                    onClick={() => setIsOpen(false)}
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-ink-800 transition-colors"
                  >
                    <div className={`p-2 rounded-lg ${getTypeColor(result.type)}`}>
                      {getIcon(result.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-parchment-100 font-medium">{result.title}</p>
                      {result.subtitle && (
                        <p className="text-parchment-500 text-sm">{result.subtitle}</p>
                      )}
                      {result.description && (
                        <p className="text-parchment-400 text-sm mt-1 line-clamp-2">{result.description}</p>
                      )}
                      {result.tags && result.tags.length > 0 && (
                        <div className="flex gap-1 mt-2 flex-wrap">
                          {result.tags.slice(0, 3).map((tag, i) => (
                            <span key={i} className="tag text-xs">{tag}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            ) : query ? (
              <div className="text-center py-8 text-parchment-400">
                No results found for "{query}"
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Click outside to close */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}
