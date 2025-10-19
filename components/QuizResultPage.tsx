import React from 'react';
import { QuizResult } from '../types';

// Fix: Define the QuizResultPageProps interface for type safety.
interface QuizResultPageProps {
  result: QuizResult;
  onStartOver: () => void;
}

const QuizResultPage: React.FC<QuizResultPageProps> = ({ result, onStartOver }) => {
  return (
    <div className="w-full max-w-3xl glass-card p-8 rounded-2xl animate-fade-in">
      <h2 className="text-3xl font-bold text-center mb-2 accent-gradient-text">Your Placement Readiness Analysis</h2>
      <p className="text-center text-[var(--text-secondary)] mb-8">Based on your answers, here is our suggestion to guide your career path.</p>

      {/* Suggested Role */}
      <div className="bg-black/20 p-6 rounded-lg mb-6 border border-[var(--border-color)] text-center">
        <h3 className="text-sm font-semibold text-[var(--accent-primary)] uppercase tracking-wider mb-2">Suggested Career Role</h3>
        <p className="text-4xl font-extrabold text-white">{result.suggestedRole}</p>
      </div>

      {/* Roadmap */}
      <div className="mb-6">
        <h3 className="text-xl font-semibold mb-4 text-white">Your Personalized Beginner Roadmap</h3>
        <div className="space-y-4">
          {result.roadmap.map((step, index) => (
            <div key={index} className="flex items-start p-4 bg-white/5 rounded-lg">
              <div className="flex-shrink-0 bg-gradient-to-br from-[var(--accent-secondary)] to-[var(--accent-primary)] text-white rounded-full h-10 w-10 flex items-center justify-center font-bold mr-4 text-xl">{index + 1}</div>
              <div className='flex-1'>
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

      {/* Project Ideas */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-3 text-white">Project Ideas to Get Started</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.projectIdeas.map((idea, index) => (
                <div key={index} className="p-4 bg-white/5 rounded-lg border-l-4 border-[var(--accent-primary)]">
                    <p className="text-[var(--text-secondary)]">{idea}</p>
                </div>
            ))}
        </div>
      </div>

      <button
        onClick={onStartOver}
        className="w-full btn-primary text-white font-bold py-3 px-4 rounded-lg"
      >
        Start Over
      </button>
    </div>
  );
};

export default QuizResultPage;