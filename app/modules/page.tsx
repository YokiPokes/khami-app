'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';

export default function ModulesPage() {
  const router = useRouter();
  const [modules, setModules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [progress, setProgress] = useState<Record<string, any>>({});

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/auth');
        return;
      }
      setUser(user);
      loadModules();
      loadProgress(user.id);
    };
    checkUser();
  }, [router]);

  const loadModules = async () => {
    const { data } = await supabase
      .from('modules')
      .select('*')
      .eq('is_published', true)
      .order('order_index', { ascending: true });
    
    if (data) setModules(data);
    setLoading(false);
  };

  const loadProgress = async (userId: string) => {
    const { data } = await supabase
      .from('user_module_progress')
      .select('*')
      .eq('user_id', userId);
    
    if (data) {
      const progressMap: Record<string, any> = {};
      data.forEach(p => { progressMap[p.module_id] = p; });
      setProgress(progressMap);
    }
  };

  const getStatusBadge = (moduleId: string) => {
    const p = progress[moduleId];
    if (!p) return { text: 'Not Started', color: 'bg-gray-100 text-gray-700' };
    if (p.status === 'completed') return { text: '✅ Completed', color: 'bg-emerald-100 text-emerald-700' };
    if (p.status === 'in_progress') return { text: '🔄 In Progress', color: 'bg-amber-100 text-amber-700' };
    return { text: 'Not Started', color: 'bg-gray-100 text-gray-700' };
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-water-soft">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-water-deep"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-water-soft">
      {/* Header */}
      <div className="bg-water-deep text-white p-4 shadow-lg">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link href="/dashboard" className="text-white hover:text-teal-200">
            ← Back to Dashboard
          </Link>
          <h1 className="text-xl font-bold">Learning Modules</h1>
          <div className="w-20"></div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-water-deep mb-2">Expand Your Knowledge</h2>
          <p className="text-text-light">Complete modules to earn XP and level up</p>
        </div>

        {modules.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <p className="text-text-light">No modules available yet. Check back soon!</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((module) => {
              const status = getStatusBadge(module.id);
              return (
                <Link
                  key={module.id}
                  href={`/modules/${module.id}`}
                  className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow border border-gray-100"
                >
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <div className="w-12 h-12 bg-water-soft rounded-full flex items-center justify-center">
                        <span className="text-water-deep text-xl">
                          {module.content_type === 'video' ? '🎥' : '📖'}
                        </span>
                      </div>
                      <span className={`px-2 py-1 rounded-lg text-xs font-medium ${status.color}`}>
                        {status.text}
                      </span>
                    </div>
                    
                    <h3 className="text-xl font-bold text-text-dark mb-2">{module.title}</h3>
                    <p className="text-text-light text-sm mb-4 line-clamp-2">{module.description}</p>
                    
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-water-deep">
                        ⏱️ {module.estimated_minutes} min
                      </span>
                      <span className="text-knowledge-gold">
                        {module.is_free ? 'Free' : 'Premium'}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}