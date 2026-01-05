'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { UniversalSearch } from '@/components/search/UniversalSearch';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  BookOpen, 
  Users, 
  MapPin, 
  Clock, 
  Upload, 
  LogOut,
  Library,
  Settings,
  UserPlus,
  TrendingUp,
  FileText,
  Shield
} from 'lucide-react';

interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  role: string;
}

interface Stats {
  works: number;
  characters: number;
  locations: number;
  events: number;
}

interface RecentWork {
  id: string;
  title: string;
  work_type: string;
  status: string;
  created_at: string;
}

export default function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [stats, setStats] = useState<Stats>({ works: 0, characters: 0, locations: 0, events: 0 });
  const [recentWorks, setRecentWorks] = useState<RecentWork[]>([]);
  const [sharedWorks, setSharedWorks] = useState<RecentWork[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    async function loadDashboard() {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push('/login');
        return;
      }

      // Get profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileData) {
        setProfile(profileData);

        if (profileData.role === 'admin') {
          // Admin gets full stats
          const [worksRes, charsRes, locsRes, eventsRes] = await Promise.all([
            supabase.from('works').select('id', { count: 'exact', head: true }),
            supabase.from('characters').select('id', { count: 'exact', head: true }),
            supabase.from('locations').select('id', { count: 'exact', head: true }),
            supabase.from('timeline_events').select('id', { count: 'exact', head: true }),
          ]);

          setStats({
            works: worksRes.count || 0,
            characters: charsRes.count || 0,
            locations: locsRes.count || 0,
            events: eventsRes.count || 0,
          });

          // Get recent works
          const { data: recent } = await supabase
            .from('works')
            .select('id, title, work_type, status, created_at')
            .order('created_at', { ascending: false })
            .limit(5);

          if (recent) setRecentWorks(recent);
        } else {
          // Non-admin gets their shared works
          const { data: accessData } = await supabase
            .from('work_access')
            .select(`
              work_id,
              works (id, title, work_type, status, created_at)
            `)
            .eq('user_id', user.id);

          if (accessData) {
            const works = accessData
              .map(a => a.works)
              .filter(Boolean) as RecentWork[];
            
            setSharedWorks(works);
            setStats({
              works: works.length,
              characters: 0,
              locations: 0,
              events: 0,
            });
          }
        }
      }

      setIsLoading(false);
    }

    loadDashboard();
  }, [supabase, router]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getWorkTypeIcon = (type: string) => {
    switch (type) {
      case 'novel': return '📚';
      case 'short_story': return '📄';
      case 'poem': return '🎭';
      case 'song_lyrics': return '🎵';
      case 'journalism': return '📰';
      case 'essay_blog': return '✍️';
      case 'dm_worldbuilding': return '🗺️';
      case 'dnd_session': return '🎲';
      default: return '📝';
    }
  };

  const getRoleBadge = (role: string) => {
    const badges: Record<string, { label: string; color: string }> = {
      admin: { label: '👑 Admin', color: 'bg-amber-900/50 text-amber-300 border-amber-700' },
      editor: { label: '✏️ Editor', color: 'bg-blue-900/50 text-blue-300 border-blue-700' },
      coauthor: { label: '🤝 Co-Author', color: 'bg-green-900/50 text-green-300 border-green-700' },
      sensitivity_reader: { label: '🔍 Sensitivity Reader', color: 'bg-purple-900/50 text-purple-300 border-purple-700' },
      agent: { label: '💼 Agent', color: 'bg-cyan-900/50 text-cyan-300 border-cyan-700' },
      viewer: { label: '👁️ Viewer', color: 'bg-gray-900/50 text-gray-300 border-gray-700' },
    };
    const badge = badges[role] || badges.viewer;
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium border ${badge.color}`}>
        {badge.label}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-ink-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-mystic-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-parchment-400">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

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

            {/* Search */}
            <div className="flex-1 max-w-xl">
              <UniversalSearch userRole={profile.role} userId={profile.id} />
            </div>

            {/* Nav */}
            <nav className="flex items-center gap-2">
              {isAdmin && (
                <Link href="/" className="btn-ghost flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  <span className="hidden sm:inline">Upload</span>
                </Link>
              )}
              <Link href="/library" className="btn-ghost flex items-center gap-2">
                <Library className="w-4 h-4" />
                <span className="hidden sm:inline">Library</span>
              </Link>
              <button onClick={handleSignOut} className="btn-ghost flex items-center gap-2">
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-2">
            <h2 className="text-3xl font-display text-parchment-100">
              Welcome back, {profile.display_name || profile.email.split('@')[0]}!
            </h2>
            {getRoleBadge(profile.role)}
          </div>
          <p className="text-parchment-400">
            {isAdmin 
              ? "Here's an overview of your creative universe."
              : "Here are the works that have been shared with you."}
          </p>
        </div>

        {/* Admin Dashboard */}
        {isAdmin ? (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="card-elevated p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-mystic-900/50">
                    <FileText className="w-6 h-6 text-mystic-400" />
                  </div>
                  <div>
                    <p className="text-3xl font-display text-parchment-100">{stats.works}</p>
                    <p className="text-parchment-400 text-sm">Works</p>
                  </div>
                </div>
              </div>
              
              <div className="card-elevated p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-blue-900/50">
                    <Users className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-3xl font-display text-parchment-100">{stats.characters}</p>
                    <p className="text-parchment-400 text-sm">Characters</p>
                  </div>
                </div>
              </div>
              
              <div className="card-elevated p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-green-900/50">
                    <MapPin className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <p className="text-3xl font-display text-parchment-100">{stats.locations}</p>
                    <p className="text-parchment-400 text-sm">Locations</p>
                  </div>
                </div>
              </div>
              
              <div className="card-elevated p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-amber-900/50">
                    <Clock className="w-6 h-6 text-amber-400" />
                  </div>
                  <div>
                    <p className="text-3xl font-display text-parchment-100">{stats.events}</p>
                    <p className="text-parchment-400 text-sm">Events</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions & Recent Works */}
            <div className="grid md:grid-cols-3 gap-6">
              {/* Quick Actions */}
              <div className="card-elevated p-6">
                <h3 className="font-display text-xl text-parchment-100 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <Link href="/" className="flex items-center gap-3 p-3 rounded-lg hover:bg-ink-800 transition-colors">
                    <Upload className="w-5 h-5 text-mystic-400" />
                    <span className="text-parchment-200">Upload New Work</span>
                  </Link>
                  <Link href="/library" className="flex items-center gap-3 p-3 rounded-lg hover:bg-ink-800 transition-colors">
                    <Library className="w-5 h-5 text-mystic-400" />
                    <span className="text-parchment-200">Browse Library</span>
                  </Link>
                  <Link href="/manage-access" className="flex items-center gap-3 p-3 rounded-lg hover:bg-ink-800 transition-colors">
                    <UserPlus className="w-5 h-5 text-mystic-400" />
                    <span className="text-parchment-200">Manage Access</span>
                  </Link>
                  <Link href="/settings" className="flex items-center gap-3 p-3 rounded-lg hover:bg-ink-800 transition-colors">
                    <Settings className="w-5 h-5 text-mystic-400" />
                    <span className="text-parchment-200">Settings</span>
                  </Link>
                </div>
              </div>

              {/* Recent Works */}
              <div className="md:col-span-2 card-elevated p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-xl text-parchment-100">Recent Works</h3>
                  <Link href="/library" className="text-mystic-400 hover:text-mystic-300 text-sm">
                    View all →
                  </Link>
                </div>
                
                {recentWorks.length > 0 ? (
                  <div className="space-y-3">
                    {recentWorks.map((work) => (
                      <Link
                        key={work.id}
                        href={`/work/${work.id}`}
                        className="flex items-center gap-4 p-3 rounded-lg hover:bg-ink-800 transition-colors"
                      >
                        <span className="text-2xl">{getWorkTypeIcon(work.work_type)}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-parchment-100 font-medium truncate">{work.title}</p>
                          <p className="text-parchment-500 text-sm">
                            {work.work_type.replace('_', ' ')} • {work.status.replace('_', ' ')}
                          </p>
                        </div>
                        <span className="text-parchment-500 text-sm">
                          {formatDate(work.created_at)}
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BookOpen className="w-12 h-12 mx-auto text-parchment-600 mb-3" />
                    <p className="text-parchment-400">No works yet</p>
                    <Link href="/" className="btn-primary mt-4 inline-flex">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Your First Work
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          /* Non-Admin Dashboard */
          <div className="card-elevated p-6">
            <div className="flex items-center gap-3 mb-6">
              <Shield className="w-6 h-6 text-mystic-400" />
              <h3 className="font-display text-xl text-parchment-100">Works Shared With You</h3>
            </div>
            
            {sharedWorks.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {sharedWorks.map((work) => (
                  <Link
                    key={work.id}
                    href={`/work/${work.id}`}
                    className="card p-4 hover:border-mystic-600 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-3xl">{getWorkTypeIcon(work.work_type)}</span>
                      <div>
                        <p className="text-parchment-100 font-medium">{work.title}</p>
                        <p className="text-parchment-500 text-sm mt-1">
                          {work.work_type.replace('_', ' ')}
                        </p>
                        <p className="text-parchment-600 text-xs mt-2">
                          Added {formatDate(work.created_at)}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <BookOpen className="w-16 h-16 mx-auto text-parchment-600 mb-4" />
                <p className="text-parchment-400 text-lg mb-2">No works shared with you yet</p>
                <p className="text-parchment-500 text-sm">
                  When the author shares works with you, they'll appear here.
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-tome-800 mt-16 py-8 text-center text-parchment-500 text-sm">
        <p>Moore Universe Bible • Powered by Gemini AI</p>
      </footer>
    </div>
  );
}
