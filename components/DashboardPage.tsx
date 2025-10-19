import React, { useState, useEffect } from 'react';
import { analyzePlacementReadiness } from '../services/geminiService';
import { ReadinessAnalysis, Answer } from '../types';
import { ResumeInfo } from '../App';

interface DashboardPageProps {
  resumeInfo: ResumeInfo;
  answers: Answer[];
  essayText: string;
  onStartOver: () => void;
}

const RadialProgress = ({ score }: { score: number }) => {
    const radius = 80;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    const scoreColor = score >= 75 ? 'var(--accent-primary)' : score >= 50 ? '#f59e0b' : '#ef4444';

    return (
        <div className="relative flex items-center justify-center w-52 h-52">
            <svg className="w-full h-full transform -rotate-90">
                <circle
                    className="text-white/10"
                    strokeWidth="10"
                    stroke="currentColor"
                    fill="transparent"
                    r={radius}
                    cx="104"
                    cy="104"
                />
                <circle
                    strokeWidth="10"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    stroke={scoreColor}
                    fill="transparent"
                    r={radius}
                    cx="104"
                    cy="104"
                    style={{ transition: 'stroke-dashoffset 1s ease-out' }}
                />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
                <span className="text-5xl font-extrabold" style={{ color: scoreColor }}>{score}</span>
                <span className="text-lg text-[var(--text-secondary)]">/ 100</span>
            </div>
        </div>
    );
};


const DashboardPage: React.FC<DashboardPageProps> = ({ resumeInfo, answers, essayText, onStartOver }) => {
  const [analysis, setAnalysis] = useState<ReadinessAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const getAnalysis = async () => {
      try {
        const result = await analyzePlacementReadiness(resumeInfo.file, resumeInfo.role, resumeInfo.domain, answers, essayText);
        setAnalysis(result);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'An unknown error occurred.');
      } finally {
        setIsLoading(false);
      }
    };
    getAnalysis();
  }, [resumeInfo, answers, essayText]);

  if (isLoading) {
    return (
      <div className="text-center">
        <p className="text-2xl font-bold">Analyzing your complete profile...</p>
        <p className="text-[var(--text-secondary)] mt-2">This may take a moment. We're building your personalized dashboard.</p>
        <div className="w-20 h-20 border-4 border-dashed rounded-full animate-spin border-sky-500 mx-auto mt-6"></div>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="glass-card bg-red-500/20 border border-red-500 text-red-300 p-6 rounded-lg text-center max-w-lg">
          <p className="font-bold text-xl">Analysis Failed</p>
          <p className="mt-2">{error || 'Could not retrieve your analysis. Please try again.'}</p>
          <button onClick={onStartOver} className="mt-4 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded">
            Start Over
          </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl glass-card p-8 rounded-2xl">
      <h2 className="text-3xl font-bold text-center mb-6 accent-gradient-text">Your Readiness Dashboard</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 animate-fade-in">
        {/* Readiness Score */}
        <div className="lg:col-span-1 glass-card p-6 rounded-lg flex flex-col items-center justify-center">
          <h3 className="text-sm font-semibold text-[var(--accent-primary)] uppercase tracking-wider mb-2">Readiness Score</h3>
          <RadialProgress score={analysis.readinessScore} />
        </div>
        
        {/* Strengths and Weaknesses */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-card p-6 rounded-lg">
              <h3 className="text-lg font-semibold mb-3 text-green-400 flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                Strengths
              </h3>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                {analysis.strengths.map((item, index) => (
                  <li key={index} className="flex"><span className="mr-2 text-green-400">✓</span>{item}</li>
                ))}
              </ul>
            </div>
            <div className="glass-card p-6 rounded-lg">
               <h3 className="text-lg font-semibold mb-3 text-red-400 flex items-center">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                 Areas for Improvement
               </h3>
               <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                {analysis.weaknesses.map((item, index) => (
                   <li key={index} className="flex"><span className="mr-2 text-red-400">✗</span>{item}</li>
                ))}
              </ul>
            </div>
        </div>
      </div>
      
      {/* Improvement Roadmap */}
      <div className="animate-fade-in" style={{animationDelay: '200ms', animationFillMode: 'backwards'}}>
        <h3 className="text-2xl font-semibold mb-4 text-white">Your Improvement Roadmap</h3>
        <div className="space-y-4">
          {analysis.improvementRoadmap.map((step, index) => (
            <div key={index} className="flex items-start p-4 bg-white/5 rounded-lg">
              <div className="flex-shrink-0 bg-gradient-to-br from-[var(--accent-secondary)] to-[var(--accent-primary)] text-white rounded-full h-10 w-10 flex items-center justify-center font-bold mr-4 text-xl">{index + 1}</div>
              <div>
                <h4 className="font-bold text-lg text-white">{step.step}</h4>
                <p className="text-[var(--text-secondary)] mb-3">{step.description}</p>
                 <div className="border-t border-[var(--border-color)] pt-3 mt-3">
                  <h5 className="text-sm font-semibold text-[var(--accent-primary)] mb-2">Recommended Resources:</h5>
                  <ul className="space-y-2">
                    {step.resources.map((resource, r_index) => (
                      <li key={r_index}>
                        <a href={resource.url} target="_blank" rel="noopener noreferrer" className="text-[var(--accent-primary)] hover:underline hover:text-cyan-200 transition-colors">
                          {resource.name}
                        </a>
                        <p className="text-xs ml-2 text-gray-500 italic">- {resource.description}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="animate-fade-in" style={{animationDelay: '400ms', animationFillMode: 'backwards'}}>
        <button
          onClick={onStartOver}
          className="w-full mt-8 btn-primary text-white font-bold py-3 px-4 rounded-lg"
        >
          Analyze Another Role
        </button>
      </div>
    </div>
  );
};

export default DashboardPage;