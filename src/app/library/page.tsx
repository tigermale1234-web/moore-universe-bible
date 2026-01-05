'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { UniversalSearch } from '@/components/search/UniversalSearch';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  BookOpen, 
  Filter,
  Grid,
  List,
  Upload,
  LogOut,
  Home,
  ChevronDown
} from 'lucide-react';

interface Work {
  id: string;
  title: string;
  subtitle: string | null;
  work_type: string;
  status: string;
  logline: string | null;
  genres: string[];
  themes: string[];
  word_count: number | null;
  created_at: string;
}

interface Profile {
  id: string;
  role: string;
}

export default function LibraryPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [works, setWorks] = useState<Work[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'title' | 'word_count'>('recent');
  
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    async function loadLibrary() {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push('/login');
        return;
      }

      const { data: profileData } = await supabase
        .from('profiles')
        .select('id, role')
        .eq('id', user.id)
        .single();

      if (profileData) {
        setProfile(profileData);

        let query = supabase
          .from('works')
          .select('id, title, subtitle, work_type, status, logline, genres, themes, word_count, created_at');

        // Non-admin users only see works shared with them
        if (profileData.role !== 'admin') {
          const { data: accessData } = await supabase
            .from('work_access')
            .select('work_id')
            .eq('user_id', user.id);

          const workIds = accessData?.map(a => a.work_id) || [];
          
          if (workIds.length === 0) {
            setWorks([]);
            setIsLoading(false);
            return;
          }

          query = query.in('id', workIds);
        }

        const { data: worksData } = await query;
        if (worksData) {
          setWorks(worksData);
        }
      }

      setIsLoading(false);
    }

    loadLibrary();
  }, [supabase, router]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  // Filter and sort works
  const filteredWorks = works
    .filter(work => filterType === 'all' || work.work_type === filterType)
    .filter(work => filterStatus === 'all' || work.status === filterStatus)
    .sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'word_count':
          return (b.word_count || 0) - (a.word_count || 0);
        case 'recent':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

  const workTypes = [
    { value: 'all', label: 'All Types' },
    { value: 'novel', label: '📚 Novels' },
    { value: 'short_story', label: '📄 Short Stories' },
    { value: 'poem', label: '🎭 Poems' },
    { value: 'song_lyrics', label: '🎵 Song Lyrics' },
    { value: 'journalism', label: '📰 Journalism' },
    { value: 'essay_blog', label: '✍️ Essays/Blog' },
    { value: 'dm_worldbuilding', label: '🗺️ World-Building' },
    { value: 'dnd_session', label: '🎲 D&D Sessions' },
  ];

  const statuses = [
    { value: 'all', label: 'All Statuses' },
    { value: 'idea', label: '💡 Idea' },
    { value: 'outline', label: '📋 Outline' },
    { value: 'first_draft', label: '✏️ First Draft' },
    { value: 'revision', label: '🔄 Revision' },
    { value: 'editing', label: '✂️ Editing' },
    { value: 'final_draft', label: '📜 Final Draft' },
    { value: 'published', label: '🎉 Published' },
  ];

  const getWorkTypeIcon = (type: string) => {
    const icons: Record<string, string> = {
      novel: '📚',
      short_story: '📄',
      poem: '🎭',
      song_lyrics: '🎵',
      journalism: '📰',
      essay_blog: '✍️',
      dm_worldbuilding: '🗺️',
      dnd_session: '🎲',
    };
    return icons[type] || '📝';
  };

  const formatWordCount = (count: number | null) => {
    if (!count) return null;
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}k words`;
    }
    return `${count} words`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-ink-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-mystic-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-parchment-400">Loading library...</p>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  const isAdmin = profile.role === 'admin';

  return (
    <div className="min-h-screen bg-ink-900">
      {/* Header */}
      <header className="border-b border-tome-800 bg-ink-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <Link href="/dashboard" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-mystic-600 to-mystic-800 flex items-center justify-center glow-mystic group-hover:scale-105 transition-transform">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <h1 className="font-display text-xl text-parchment-100">Moore Universe Bible</h1>
              </div>
            </Link>

            <div className="flex-1 max-w-xl">
              <UniversalSearch userRole={profile.role} userId={profile.id} />
            </div>

            <nav className="flex items-center gap-2">
              <Link href="/dashboard" className="btn-ghost flex items-center gap-2">
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
              {isAdmin && (
                <Link href="/" className="btn-ghost flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  <span className="hidden sm:inline">Upload</span>
                </Link>
              )}
              <button onClick={handleSignOut} className="btn-ghost flex items-center gap-2">
                <LogOut className="w-4 h-4" />
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Page Title & Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-display text-parchment-100">Library</h2>
            <p className="text-parchment-400">
              {filteredWorks.length} {filteredWorks.length === 1 ? 'work' : 'works'}
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Type Filter */}
            <div className="relative">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="input appearance-none pr-10 min-w-40"
              >
                {workTypes.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-parchment-500 pointer-events-none" />
            </div>

            {/* Status Filter */}
            <div className="relative">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="input appearance-none pr-10 min-w-40"
              >
                {statuses.map(status => (
                  <option key={status.value} value={status.value}>{status.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-parchment-500 pointer-events-none" />
            </div>

            {/* Sort */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="input appearance-none pr-10 min-w-32"
              >
                <option value="recent">Recent</option>
                <option value="title">Title</option>
                <option value="word_count">Word Count</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-parchment-500 pointer-events-none" />
            </div>

            {/* View Toggle */}
            <div className="flex rounded-lg overflow-hidden border border-tome-700">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 ${viewMode === 'grid' ? 'bg-mystic-600 text-white' : 'bg-ink-800 text-parchment-400'}`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 ${viewMode === 'list' ? 'bg-mystic-600 text-white' : 'bg-ink-800 text-parchment-400'}`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Works Grid/List */}
        {filteredWorks.length > 0 ? (
          viewMode === 'grid' ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredWorks.map((work) => (
                <Link
                  key={work.id}
                  href={`/work/${work.id}`}
                  className="card-elevated p-5 hover:border-mystic-600 transition-all hover:-translate-y-1"
                >
                  <div className="flex items-start gap-3 mb-3">
                    <span className="text-3xl">{getWorkTypeIcon(work.work_type)}</span>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-parchment-100 font-display text-lg truncate">{work.title}</h3>
                      <p className="text-parchment-500 text-sm">
                        {work.work_type.replace('_', ' ')}
                        {work.word_count && ` • ${formatWordCount(work.word_count)}`}
                      </p>
                    </div>
                  </div>
                  
                  {work.logline && (
                    <p className="text-parchment-400 text-sm mb-3 line-clamp-2">{work.logline}</p>
                  )}
                  
                  <div className="flex flex-wrap gap-1">
                    {work.genres?.slice(0, 3).map((genre, i) => (
                      <span key={i} className="tag text-xs">{genre}</span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredWorks.map((work) => (
                <Link
                  key={work.id}
                  href={`/work/${work.id}`}
                  className="card flex items-center gap-4 p-4 hover:border-mystic-600 transition-colors"
                >
                  <span className="text-2xl">{getWorkTypeIcon(work.work_type)}</span>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-parchment-100 font-medium">{work.title}</h3>
                    <p className="text-parchment-500 text-sm truncate">{work.logline}</p>
                  </div>
                  <div className="text-right hidden sm:block">
                    <p className="text-parchment-300 text-sm">{work.status.replace('_', ' ')}</p>
                    {work.word_count && (
                      <p className="text-parchment-500 text-xs">{formatWordCount(work.word_count)}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )
        ) : (
          <div className="card-elevated p-12 text-center">
            <BookOpen className="w-16 h-16 mx-auto text-parchment-600 mb-4" />
            <h3 className="text-xl font-display text-parchment-300 mb-2">No works found</h3>
            <p className="text-parchment-500 mb-6">
              {isAdmin 
                ? "Start building your universe by uploading your first work!"
                : "No works have been shared with you yet."}
            </p>
            {isAdmin && (
              <Link href="/" className="btn-primary inline-flex">
                <Upload className="w-4 h-4 mr-2" />
                Upload a Work
              </Link>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
