'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';

export default function ModuleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const moduleId = params.id as string;
  
  const [module, setModule] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [progress, setProgress] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quizStarted, setQuizStarted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/auth');
        return;
      }
      setUser(user);
      await loadModule();
      await loadQuestions();
      await loadProgress(user.id);
      setLoading(false);
    };
    load();
  }, [moduleId]);

  const loadModule = async () => {
    const { data } = await supabase
      .from('modules')
      .select('*')
      .eq('id', moduleId)
      .single();
    setModule(data);
  };

  const loadQuestions = async () => {
    const { data } = await supabase
      .from('module_questions')
      .select('*')
      .eq('module_id', moduleId)
      .order('order_index', { ascending: true });
    setQuestions(data || []);
  };

  const loadProgress = async (userId: string) => {
    const { data } = await supabase
      .from('user_module_progress')
      .select('*')
      .eq('user_id', userId)
      .eq('module_id', moduleId)
      .single();
    
    if (data) {
      setProgress(data);
      if (data.status === 'completed') {
        setSubmitted(true);
        setScore(data.score || 0);
      }
    }
  };

  const handleAnswer = (questionId: string, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const submitQuiz = async () => {
    // Calculate score
    let correctCount = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correct_answer) {
        correctCount++;
      }
    });
    
    const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);
    const earnedPoints = questions.reduce((sum, q) => {
      if (answers[q.id] === q.correct_answer) return sum + q.points;
      return sum;
    }, 0);
    
    const percentage = (earnedPoints / totalPoints) * 100;
    const passed = percentage >= 70;
    const finalScore = passed ? earnedPoints : 0;
    
    setScore(finalScore);
    setSubmitted(true);
    
    // Save progress
    const { error } = await supabase
      .from('user_module_progress')
      .upsert({
        user_id: user.id,
        module_id: moduleId,
        status: passed ? 'completed' : 'in_progress',
        score: finalScore,
        completed_at: passed ? new Date().toISOString() : null
      });
    
    if (!error && passed) {
      // Award XP to user profile
      const xpEarned = finalScore;
      const { data: profile } = await supabase
        .from('profiles')
        .select('xp_points')
        .eq('id', user.id)
        .single();
      
      const newXP = (profile?.xp_points || 0) + xpEarned;
      const newLevel = Math.floor(newXP / 500) + 1;
      
      await supabase
        .from('profiles')
        .update({ xp_points: newXP, level: newLevel })
        .eq('id', user.id);
      
      alert(`🎉 You passed! You earned ${xpEarned} XP!`);
    } else if (!passed) {
      alert(`You scored ${Math.round(percentage)}%. Try again to pass (70% required).`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-water-soft">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-water-deep"></div>
      </div>
    );
  }

  if (!module) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-water-soft">
        <div className="text-center">
          <p className="text-text-light">Module not found.</p>
          <Link href="/modules" className="text-water-deep underline">Back to Modules</Link>
        </div>
      </div>
    );
  }

  // Content view (video or article)
  if (!quizStarted && !submitted) {
    return (
      <div className="min-h-screen bg-water-soft">
        <div className="bg-water-deep text-white p-4 shadow-lg">
          <div className="max-w-4xl mx-auto">
            <Link href="/modules" className="text-white hover:text-teal-200">
              ← Back to Modules
            </Link>
          </div>
        </div>

        <div className="max-w-4xl mx-auto p-6">
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="p-6">
              <h1 className="text-3xl font-bold text-water-deep mb-4">{module.title}</h1>
              <p className="text-text-light mb-6">{module.description}</p>
              
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex justify-between text-sm text-text-light mb-4">
                  <span>⏱️ {module.estimated_minutes} minutes</span>
                  <span>{module.content_type === 'video' ? '🎥 Video' : '📖 Article'}</span>
                </div>
                
                {module.content_type === 'video' ? (
                  <div className="aspect-video">
                    <iframe
                      src={module.content_url.replace('watch?v=', 'embed/')}
                      className="w-full h-full rounded-lg"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="prose max-w-none">
                    <div dangerouslySetInnerHTML={{ __html: module.content_url }} />
                  </div>
                )}
              </div>
              
              {progress?.status !== 'completed' && questions.length > 0 && (
                <button
                  onClick={() => setQuizStarted(true)}
                  className="w-full bg-water-deep text-white p-3 rounded-lg font-semibold hover:bg-teal-700 transition-colors"
                >
                  Take Quiz
                </button>
              )}
              
              {progress?.status === 'completed' && (
                <div className="text-center p-4 bg-emerald-50 rounded-lg">
                  <p className="text-emerald-700 font-semibold">✅ Module Completed!</p>
                  <p className="text-emerald-600 text-sm">You earned {progress.score} XP</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Quiz view
  return (
    <div className="min-h-screen bg-water-soft">
      <div className="bg-water-deep text-white p-4 shadow-lg">
        <div className="max-w-4xl mx-auto">
          <button onClick={() => setQuizStarted(false)} className="text-white hover:text-teal-200">
            ← Back to Content
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <h1 className="text-2xl font-bold text-water-deep mb-6">Quiz: {module.title}</h1>
          
          {questions.map((q, idx) => (
            <div key={q.id} className="mb-6 p-4 border rounded-lg">
              <p className="font-semibold mb-3">{idx + 1}. {q.question_text}</p>
              <div className="space-y-2">
                {q.options.map((opt: string) => (
                  <label key={opt} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer">
                    <input
                      type="radio"
                      name={q.id}
                      value={opt}
                      onChange={() => handleAnswer(q.id, opt)}
                      disabled={submitted}
                      className="w-4 h-4 text-water-deep"
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
          
          {!submitted ? (
            <button
              onClick={submitQuiz}
              className="w-full bg-knowledge-gold text-white p-3 rounded-lg font-semibold hover:bg-amber-600 transition-colors"
            >
              Submit Quiz
            </button>
          ) : (
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="font-semibold">Your Score: {score} XP</p>
              {score > 0 ? (
                <Link href="/modules" className="text-water-deep underline mt-2 inline-block">
                  Back to Modules
                </Link>
              ) : (
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setAnswers({});
                    setQuizStarted(false);
                  }}
                  className="mt-2 text-water-deep underline"
                >
                  Try Again
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}