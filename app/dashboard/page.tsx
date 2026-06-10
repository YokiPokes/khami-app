'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/auth');
        return;
      }
      setUser(user);

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      setProfile(profile);
    };

    getUser();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/auth');
  };

  if (!profile) {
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
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
              <span className="text-water-deep font-bold">K</span>
            </div>
            <h1 className="text-2xl font-bold">Khami</h1>
          </div>
          <button onClick={handleLogout} className="bg-teal-700 px-4 py-2 rounded-lg hover:bg-teal-800 transition-colors">
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto p-6">
        {/* Welcome Card */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6 border-t-4 border-knowledge-gold">
          <h2 className="text-2xl font-bold text-water-deep mb-2">Welcome, {profile.full_name} 👋</h2>
          <p className="text-text-light">Your journey to empowered citizenship begins here</p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-md p-4 text-center">
            <div className="text-2xl mb-1">🏆</div>
            <div className="text-2xl font-bold text-water-deep">{profile.level}</div>
            <div className="text-xs text-text-light">Level</div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-4 text-center">
            <div className="text-2xl mb-1">⭐</div>
            <div className="text-2xl font-bold text-water-deep">{profile.xp_points || 0}</div>
            <div className="text-xs text-text-light">XP Points</div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-4 text-center">
            <div className="text-2xl mb-1">✅</div>
            <div className="text-2xl font-bold text-water-deep">{profile.verification_status}</div>
            <div className="text-xs text-text-light">Verification</div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-4 text-center">
            <div className="text-2xl mb-1">📚</div>
            <div className="text-2xl font-bold text-water-deep">0</div>
            <div className="text-xs text-text-light">Modules Done</div>
          </div>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h3 className="text-lg font-semibold text-water-deep mb-4 border-b pb-2">Your Profile</h3>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-text-light">Email</span>
              <span className="text-text-dark">{profile.email || 'Not set'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-light">Citizenship</span>
              <span className="text-text-dark">{profile.citizenship_type?.replace('_', ' ') || 'Not set'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-light">Verification Status</span>
              <span className={`px-2 py-1 rounded-lg text-sm ${
                profile.verification_status === 'verified' ? 'bg-emerald-100 text-emerald-700' :
                profile.verification_status === 'pending' ? 'bg-amber-100 text-amber-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {profile.verification_status}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-light">Account Status</span>
              <span className={`px-2 py-1 rounded-lg text-sm ${
                profile.account_status === 'active' ? 'bg-emerald-100 text-emerald-700' :
                'bg-amber-100 text-amber-700'
              }`}>
                {profile.account_status}
              </span>
            </div>
          </div>
        </div>

        {/* Suspended State Alert */}
        {profile.account_status === 'suspended' && (
          <div className="bg-amber-50 border-l-4 border-knowledge-gold rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <span className="text-knowledge-gold text-xl">⚠️</span>
              <div>
                <h3 className="font-bold text-amber-800">Account Suspended</h3>
                <p className="text-amber-700 text-sm">
                  Please upload your documents to activate your account and unlock full access.
                </p>
                <button 
                  onClick={() => router.push('/documents')}
                  className="mt-3 bg-knowledge-gold text-white px-4 py-2 rounded-lg hover:bg-amber-600 transition-colors text-sm"
                >
                  Upload Documents
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Action Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Learning Modules Card */}
          <Link href="/modules" className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-water-soft rounded-full flex items-center justify-center">
                <span className="text-2xl">📚</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-water-deep">Learning Modules</h3>
                <p className="text-text-light text-sm">Complete modules and earn XP</p>
              </div>
            </div>
          </Link>

          {/* Documents Card */}
          <button 
            onClick={() => router.push('/documents')}
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow border border-gray-100 text-left w-full"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-water-soft rounded-full flex items-center justify-center">
                <span className="text-2xl">📄</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-water-deep">Documents</h3>
                <p className="text-text-light text-sm">Upload and manage verification documents</p>
              </div>
            </div>
          </button>

          {/* Coming Soon: Stokvel */}
          <div className="bg-gray-50 rounded-xl shadow-md p-6 opacity-60">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gray-200 rounded-full flex items-center justify-center">
                <span className="text-2xl">🤝</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-500">Stokvel (Coming Soon)</h3>
                <p className="text-text-light text-sm">Save together, grow together</p>
              </div>
            </div>
          </div>

          {/* Coming Soon: Marketplace */}
          <div className="bg-gray-50 rounded-xl shadow-md p-6 opacity-60">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gray-200 rounded-full flex items-center justify-center">
                <span className="text-2xl">🛒</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-500">Marketplace (Coming Soon)</h3>
                <p className="text-text-light text-sm">Buy and sell with your community</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}