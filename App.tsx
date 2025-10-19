import React, { useState, Suspense } from 'react';
import { QuizResult, Answer, VoiceAnswer } from './types';

const LandingPage = React.lazy(() => import('./components/LandingPage'));
const AuthPage = React.lazy(() => import('./components/AuthPage'));
const QuizPage = React.lazy(() => import('./components/QuizPage'));
const QuizResultPage = React.lazy(() => import('./components/QuizResultPage'));
const UploadPage = React.lazy(() => import('./components/UploadPage'));
const AssessmentPage = React.lazy(() => import('./components/AssessmentPage'));
const VoiceAssessmentPage = React.lazy(() => import('./components/VoiceAssessmentPage'));
const EssayPage = React.lazy(() => import('./components/EssayPage'));
const DashboardPage = React.lazy(() => import('./components/DashboardPage'));
const InsightsPage = React.lazy(() => import('./components/InsightsPage'));


type View = 'landing' | 'quiz' | 'result' | 'upload' | 'assessment' | 'voice' | 'essay' | 'dashboard' | 'insights';

export interface ResumeInfo {
  file: File;
  role: string;
  domain: string;
}

const App: React.FC = () => {
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [view, setView] = useState<View>('landing');
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [resumeInfo, setResumeInfo] = useState<ResumeInfo | null>(null);
  const [assessmentAnswers, setAssessmentAnswers] = useState<Answer[]>([]);
  const [voiceAnswers, setVoiceAnswers] = useState<VoiceAnswer[]>([]);
  const [essayText, setEssayText] = useState<string>('');

  const handleAuthSuccess = (name: string) => {
    setUser({ name });
    setView('landing');
  };
  
  const handleSignOut = () => {
    setQuizResult(null);
    setResumeInfo(null);
    setAssessmentAnswers([]);
    setVoiceAnswers([]);
    setEssayText('');
    setUser(null);
    setView('landing');
  };

  const handleStartQuiz = () => {
    setView('quiz');
  };

  const handleQuizComplete = (result: QuizResult) => {
    setQuizResult(result);
    setView('result');
  };
  
  const handleStartUpload = () => {
    setView('upload');
  };

  const handleStartInsights = () => {
    setView('insights');
  };

  const handleStartAssessment = (info: ResumeInfo) => {
    setResumeInfo(info);
    setView('assessment');
  };

  const handleAssessmentComplete = (answers: Answer[]) => {
    setAssessmentAnswers(answers);
    setView('voice');
  }

  const handleVoiceComplete = (answers: VoiceAnswer[]) => {
    setVoiceAnswers(answers);
    setView('essay');
  };
  
  const handleEssayComplete = (text: string) => {
    setEssayText(text);
    setView('dashboard');
  };

  const handleStartOver = () => {
    setQuizResult(null);
    setResumeInfo(null);
    setAssessmentAnswers([]);
    setVoiceAnswers([]);
    setEssayText('');
    setView('landing');
  };

  const renderView = () => {
    switch (view) {
      case 'quiz':
        return <QuizPage onQuizComplete={handleQuizComplete} onBack={handleStartOver} />;
      case 'result':
        return quizResult && <QuizResultPage result={quizResult} onStartOver={handleStartOver} />;
      case 'upload':
        return <UploadPage onBack={handleStartOver} onStartAssessment={handleStartAssessment} />;
      case 'assessment':
        if (!resumeInfo) {
            setView('landing'); 
            return null;
        }
        return <AssessmentPage resumeInfo={resumeInfo} onComplete={handleAssessmentComplete} onBack={handleStartOver} />;
      case 'voice':
        if (!resumeInfo) {
            setView('landing'); 
            return null;
        }
        return <VoiceAssessmentPage resumeInfo={resumeInfo} onComplete={handleVoiceComplete} onBack={handleStartOver} />;
      case 'essay':
         if (!resumeInfo) {
            setView('landing'); 
            return null;
        }
        return <EssayPage resumeInfo={resumeInfo} onComplete={handleEssayComplete} onBack={handleStartOver} />;
      case 'dashboard':
        if (!resumeInfo || !user) {
            setView('landing');
            return null;
        }
        return <DashboardPage resumeInfo={resumeInfo} answers={assessmentAnswers} essayText={essayText} onStartOver={handleStartOver} />;
      case 'insights':
        return <InsightsPage onBack={handleStartOver} />;
      case 'landing':
      default:
        if (!user) {
          return <AuthPage onAuthSuccess={handleAuthSuccess} />;
        }
        return <LandingPage userName={user.name} onStartQuiz={handleStartQuiz} onStartUpload={handleStartUpload} onStartInsights={handleStartInsights} />;
    }
  };

  const LoadingSpinner = () => (
    <div className="flex justify-center items-center h-full">
        <div className="w-16 h-16">
            <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="40" cy="40" r="38" stroke="url(#spinner-gradient)" strokeWidth="4" strokeLinecap="round" strokeDasharray="180 238">
                    <animateTransform attributeName="transform" type="rotate" from="0 40 40" to="360 40 40" dur="1.2s" repeatCount="indefinite" />
                </circle>
                <defs>
                    <linearGradient id="spinner-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="var(--accent-primary)" />
                        <stop offset="100%" stopColor="var(--accent-secondary)" />
                    </linearGradient>
                </defs>
            </svg>
        </div>
    </div>
);


  return (
    <div className="flex flex-col min-h-screen text-[var(--text-primary)] font-sans">
      <header className="fixed top-0 left-0 right-0 z-10 p-4 bg-black/20 backdrop-blur-md border-b border-[var(--border-color)] flex justify-center items-center">
        <h1 className="text-2xl font-bold text-center accent-gradient-text">Ready For Hire</h1>
        {user && (
          <div className="absolute top-0 right-0 h-full flex items-center pr-4 space-x-4">
            <span className="text-sm text-[var(--text-secondary)] hidden sm:inline">Welcome, <span className="font-medium text-[var(--text-primary)]">{user.name}</span></span>
            <button onClick={handleSignOut} className="text-sm bg-white/5 border border-white/10 px-3 py-1 rounded-md hover:bg-white/10 transition-colors">
              Sign Out
            </button>
          </div>
        )}
      </header>
      <main className="flex-1 flex flex-col items-center p-4 pt-24">
        <Suspense fallback={<LoadingSpinner />}>
          {!user ? (
            <AuthPage onAuthSuccess={handleAuthSuccess} />
          ) : (
            renderView()
          )}
        </Suspense>
      </main>
      <footer className="text-center p-4 text-[var(--text-secondary)] text-sm">
        <p>Powered by Google Gemini</p>
      </footer>
    </div>
  );
};

export default App;