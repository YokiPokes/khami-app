'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function Home() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [checkingUser, setCheckingUser] = useState(true);

  // Check if user is already logged in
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
          setCheckingUser(false);
        }
      } else {
        setCheckingUser(false);
      }
    };
    
    checkUser();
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
        emailRedirectTo: `${window.location.origin}/`,
      },
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage(`✨ Check ${email} for your sign-in link!`);
    }
    setLoading(false);
  };

  const flowingWords = [
    { word: 'Citizenry', x: 310, delay: 0, duration: 8, color: '#0D9488' },
    { word: 'StreamsOfKnowledge', x: 330, delay: 1, duration: 9, color: '#06B6D4' },
    { word: 'Mzansi', x: 290, delay: 2, duration: 7, color: '#F59E0B' },
    { word: 'BadgeUp', x: 315, delay: 0.5, duration: 10, color: '#0D9488' },
    { word: 'Ulwazi', x: 305, delay: 3, duration: 8.5, color: '#06B6D4' },
    { word: 'Imisinga', x: 325, delay: 1.5, duration: 9.5, color: '#F59E0B' },
  ];

  if (checkingUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-water-soft">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-water-deep"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-water-soft via-white to-water-soft overflow-hidden">
      
      <div className="container mx-auto px-6 py-12 md:py-20">
        
        {/* Animated River Section */}
        <div className="relative mb-8">
          
          <div className="relative h-96 md:h-128 flex justify-center">
            
            {/* KHAMI Text - Centered, Teal Color */}
            <div className="absolute top-0 left-0 right-0 text-center z-20">
              <h1 className="font-black tracking-wider" style={{ fontSize: 'clamp(3rem, 12vw, 6rem)', color: '#0D9488' }}>
                KHAMI
              </h1>
            </div>

            {/* Flowing River SVG */}
            <svg viewBox="0 0 600 500" className="w-full max-w-2xl mx-auto mt-24">
              <defs>
                <linearGradient id="riverFlow" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" style={{ stopColor: '#0D9488', stopOpacity: 1 }} />
                  <stop offset="50%" style={{ stopColor: '#06B6D4', stopOpacity: 0.8 }} />
                  <stop offset="100%" style={{ stopColor: '#0D9488', stopOpacity: 0.3 }} />
                </linearGradient>
              </defs>

              <path
                d="M300,40 C320,80 340,100 320,140 C300,180 280,200 300,240 C320,280 340,300 320,340 C300,380 280,400 300,440"
                fill="none"
                stroke="url(#riverFlow)"
                strokeWidth="50"
                strokeLinecap="round"
                opacity="0.25"
              />

              <path
                d="M300,40 C320,80 340,100 320,140 C300,180 280,200 300,240 C320,280 340,300 320,340 C300,380 280,400 300,440"
                fill="none"
                stroke="#0D9488"
                strokeWidth="3"
                strokeDasharray="10 30"
                strokeLinecap="round"
              >
                <animate attributeName="stroke-dashoffset" values="0; -80" dur="1s" repeatCount="indefinite" />
              </path>

              <path
                d="M300,40 C320,80 340,100 320,140 C300,180 280,200 300,240 C320,280 340,300 320,340 C300,380 280,400 300,440"
                fill="none"
                stroke="#06B6D4"
                strokeWidth="2"
                strokeDasharray="5 25"
                strokeLinecap="round"
              >
                <animate attributeName="stroke-dashoffset" values="0; -60" dur="1.2s" repeatCount="indefinite" />
              </path>

              <path
                d="M300,40 C320,80 340,100 320,140 C300,180 280,200 300,240 C320,280 340,300 320,340 C300,380 280,400 300,440"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="1.5"
                strokeDasharray="3 20"
                strokeLinecap="round"
                opacity="0.7"
              >
                <animate attributeName="stroke-dashoffset" values="0; -46" dur="0.8s" repeatCount="indefinite" />
              </path>

              {flowingWords.map((item, index) => (
                <g key={index}>
                  <text
                    fill={item.color}
                    fontSize="14"
                    fontWeight="bold"
                    fontFamily="monospace"
                    opacity="0"
                  >
                    <animate attributeName="opacity" values="0;1;1;0" dur={`${item.duration}s`} begin={`${item.delay}s`} repeatCount="indefinite" />
                    <animate attributeName="y" values={`${60 + index * 30};450`} dur={`${item.duration}s`} begin={`${item.delay}s`} repeatCount="indefinite" />
                    <animate attributeName="x" values={`${item.x};${item.x + (index % 2 === 0 ? -15 : 15)}`} dur={`${item.duration}s`} begin={`${item.delay}s`} repeatCount="indefinite" />
                    {item.word}
                  </text>
                </g>
              ))}

              <circle cx="310" cy="80" r="3" fill="#0D9488" opacity="0.8">
                <animate attributeName="cy" values="80;440" dur="3s" repeatCount="indefinite"/>
                <animate attributeName="cx" values="310;295" dur="3s" repeatCount="indefinite"/>
                <animate attributeName="opacity" values="0.8;0" dur="3s" repeatCount="indefinite"/>
              </circle>
              <circle cx="330" cy="120" r="2" fill="#06B6D4" opacity="0.6">
                <animate attributeName="cy" values="120;420" dur="3.5s" repeatCount="indefinite"/>
                <animate attributeName="cx" values="330;315" dur="3.5s" repeatCount="indefinite"/>
                <animate attributeName="opacity" values="0.6;0" dur="3.5s" repeatCount="indefinite"/>
              </circle>
              <circle cx="290" cy="160" r="2.5" fill="#F59E0B" opacity="0.7">
                <animate attributeName="cy" values="160;400" dur="4s" repeatCount="indefinite"/>
                <animate attributeName="cx" values="290;305" dur="4s" repeatCount="indefinite"/>
                <animate attributeName="opacity" values="0.7;0" dur="4s" repeatCount="indefinite"/>
              </circle>

              <path d="M320,140 C380,150 420,130 480,150" fill="none" stroke="#06B6D4" strokeWidth="2" strokeDasharray="4 15" opacity="0.6">
                <animate attributeName="stroke-dashoffset" values="0; -38" dur="1.5s" repeatCount="indefinite"/>
              </path>

              <path d="M280,240 C220,250 180,230 120,260" fill="none" stroke="#0D9488" strokeWidth="2" strokeDasharray="4 15" opacity="0.6">
                <animate attributeName="stroke-dashoffset" values="0; -38" dur="1.8s" repeatCount="indefinite"/>
              </path>

              <path d="M320,340 C370,350 400,330 450,360" fill="none" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="3 12" opacity="0.5">
                <animate attributeName="stroke-dashoffset" values="0; -30" dur="2s" repeatCount="indefinite"/>
              </path>
            </svg>
          </div>
        </div>

        {/* Tagline */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <p className="text-xl text-text-light">
            A digital river connecting every South African to citizenship, learning, and community.
          </p>
        </div>

        {/* Email Registration Form */}
<div className="flex justify-center">
  <div className="w-80">
    <div className="bg-white rounded-xl shadow-lg p-5">
      {error && (
        <div className="mb-3 p-2 bg-rose-100 text-rose-700 rounded-lg text-sm">
          {error}
        </div>
      )}
      
      {message && (
        <div className="mb-3 p-2 bg-water-soft text-water-deep rounded-lg border border-water-light text-sm">
          {message}
        </div>
      )}
      
      <input
        type="email"
        placeholder="your email : you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full p-2.5 border border-gray-200 rounded-lg mb-3 text-sm text-center italic focus:outline-none focus:border-water-light focus:ring-1 focus:ring-water-light box-border"
        disabled={loading}
      />
      
      <button
        onClick={sendMagicLink}
        disabled={loading}
        className="w-full bg-water-deep text-white p-2.5 rounded-lg hover:bg-teal-700 transition-colors disabled:bg-gray-400 text-sm block box-border"
      >
        {loading ? 'Sending...' : 'Submit email registration'}
      </button>
    </div>
  </div>
</div>

        {/* Flowing water ripple at bottom */}
        <div className="mt-16 relative h-20 overflow-hidden">
          <div className="absolute bottom-0 left-0 right-0 h-16 opacity-20">
            <svg className="w-full h-full animate-wave" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320">
              <path fill="#0D9488" fillOpacity="1" d="M0,192L48,197.3C96,203,192,213,288,208C384,203,480,181,576,181.3C672,181,768,203,864,213.3C960,224,1056,224,1152,208C1248,192,1344,160,1392,144L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}