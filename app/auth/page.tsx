'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';

export default function AuthPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [step, setStep] = useState<'email' | 'register'>('email');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        
        if (profile) {
          router.push('/dashboard');
        } else {
          setStep('register');
        }
      }
    };
    
    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
          
          if (profile) {
            router.push('/dashboard');
          } else {
            setStep('register');
          }
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [router]);

  const sendMagicLink = async () => {
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    const { error } = await supabase.auth.signInWithOtp({
      email: email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth`,
      },
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage(`✨ Check ${email} for your sign-in link!`);
    }
    setLoading(false);
  };

  const completeRegistration = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const fullName = formData.get('fullName') as string;
    const citizenshipType = formData.get('citizenshipType') as string;
    const idNumber = formData.get('idNumber') as string;
    const passportCountry = formData.get('passportCountry') as string;

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setError('User not found. Please sign in again.');
      setLoading(false);
      return;
    }

    const profileData: any = {
      id: user.id,
      email: user.email || email,
      full_name: fullName,
      citizenship_type: citizenshipType,
      verification_status: 'pending',
      account_status: 'suspended',
    };

    if (citizenshipType === 'sa_citizen') {
      profileData.id_number = idNumber;
    } else {
      profileData.id_number = idNumber;
      profileData.passport_country = passportCountry;
    }

    const { error: insertError } = await supabase
      .from('profiles')
      .insert(profileData);

    if (insertError) {
      setError(insertError.message);
    } else {
      router.push('/documents');
    }
    setLoading(false);
  };

  // Email input step
  if (step === 'email') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-water-soft">
        {/* KHAMI at top */}
        <div className="text-center mb-8">
          <h1 
            className="font-black tracking-wider"
            style={{ fontSize: 'clamp(2.5rem, 8vw, 4rem)', color: '#0D9488' }}
          >
            KHAMI
          </h1>
        </div>

        {/* Email Form */}
        <div className="max-w-md w-full p-8 bg-white rounded-xl shadow-lg">
          {error && (
            <div className="mb-4 p-3 bg-rose-100 text-rose-700 rounded-lg">
              {error}
            </div>
          )}
          
          {message && (
            <div className="mb-4 p-3 bg-water-soft text-water-deep rounded-lg border border-water-light">
              {message}
            </div>
          )}
          
          <input
            type="email"
            placeholder="insert your email : you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 border border-gray-200 rounded-lg mb-4 focus:outline-none focus:border-water-light focus:ring-1 focus:ring-water-light"
            disabled={loading}
          />
          
          <button
            onClick={sendMagicLink}
            disabled={loading}
            className="w-full bg-water-deep text-white p-3 rounded-lg hover:bg-teal-700 transition-colors disabled:bg-gray-400"
          >
            {loading ? 'Sending...' : 'Submit email registration'}
          </button>
        </div>
      </div>
    );
  }

  // Registration form step
  if (step === 'register') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-water-soft">
        <div className="max-w-md w-full p-8 bg-white rounded-xl shadow-lg">
          <h1 className="text-2xl font-bold text-water-deep text-center mb-2">Complete Your Profile</h1>
          <p className="text-text-light text-center mb-6">Tell us about yourself</p>
          
          {error && (
            <div className="mb-4 p-3 bg-rose-100 text-rose-700 rounded-lg">
              {error}
            </div>
          )}
          
          <form onSubmit={completeRegistration}>
            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              required
              className="w-full p-3 border border-gray-200 rounded-lg mb-4 focus:outline-none focus:border-water-light focus:ring-1 focus:ring-water-light"
            />
            
            <select
              name="citizenshipType"
              required
              className="w-full p-3 border border-gray-200 rounded-lg mb-4 focus:outline-none focus:border-water-light focus:ring-1 focus:ring-water-light"
            >
              <option value="">Select citizenship type</option>
              <option value="sa_citizen">South African Citizen</option>
              <option value="foreign_national">Foreign National</option>
              <option value="permanent_resident">Permanent Resident</option>
            </select>
            
            <input
              type="text"
              name="idNumber"
              placeholder="ID Number / Passport Number"
              required
              className="w-full p-3 border border-gray-200 rounded-lg mb-4 focus:outline-none focus:border-water-light focus:ring-1 focus:ring-water-light"
            />
            
            <input
              type="text"
              name="passportCountry"
              placeholder="Country of Passport (if foreign)"
              className="w-full p-3 border border-gray-200 rounded-lg mb-6 focus:outline-none focus:border-water-light focus:ring-1 focus:ring-water-light"
            />
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-water-deep text-white p-3 rounded-lg hover:bg-teal-700 transition-colors disabled:bg-gray-400"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return null;
}