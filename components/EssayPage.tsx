import React, { useState, useEffect } from 'react';
import { getEssayPrompt } from '../services/geminiService';
import { ResumeInfo } from '../App';

interface EssayPageProps {
  resumeInfo: ResumeInfo;
  onComplete: (essayText: string) => void;
  onBack: () => void;
}

const MAX_WORDS = 500;

const EssayPage: React.FC<EssayPageProps> = ({ resumeInfo, onComplete, onBack }) => {
  const [prompt, setPrompt] = useState<string>('');
  const [essayText, setEssayText] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPrompt = async () => {
      try {
        const result = await getEssayPrompt(resumeInfo.file);
        setPrompt(result.prompt);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'An unknown error occurred.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchPrompt();
  }, [resumeInfo]);
  
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const text = e.target.value;
      const words = text.trim().split(/\s+/).filter(Boolean);
      
      if (words.length <= MAX_WORDS) {
          setEssayText(text);
          setWordCount(words.length);
      }
  };

  const handleSubmit = () => {
    if (essayText.trim().length > 0) {
      onComplete(essayText);
    }
  };
  
  if (isLoading) {
    return <div className="text-center text-xl">Generating your personalized essay prompt...</div>;
  }
  if (error) {
    return <div className="text-center text-red-400">{error}</div>;
  }


  return (
    <div className="w-full max-w-3xl glass-card p-8 rounded-2xl animate-fade-in relative">
      <button onClick={onBack} className="absolute top-4 left-4 text-[var(--text-secondary)] hover:text-white transition-colors flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Back
      </button>
      <h2 className="text-2xl font-bold text-center mb-4 accent-gradient-text">Essay Writing</h2>
      <p className="text-center text-[var(--text-secondary)] mb-6">Write a short essay based on the prompt below.</p>
      
      <div className="bg-black/20 p-6 rounded-lg mb-6 border-l-4 border-[var(--accent-primary)]">
        <p className="text-lg font-semibold text-center italic text-[var(--text-primary)]">{prompt}</p>
      </div>

      <textarea
        value={essayText}
        onChange={handleTextChange}
        className="w-full h-64 p-4 bg-white/5 border border-[var(--border-color)] rounded-lg text-[var(--text-secondary)] focus:ring-2 focus:ring-[var(--accent-primary)] focus:outline-none transition-all"
        placeholder="Start writing your essay here..."
      />

      <div className="text-right text-sm text-gray-400 mt-2">
        Word Count: {wordCount} / {MAX_WORDS}
      </div>
      
       <button 
        onClick={handleSubmit}
        disabled={wordCount === 0}
        className="w-full mt-6 btn-primary text-white font-bold py-3 px-4 rounded-lg"
      >
        Finish & See Dashboard
      </button>
    </div>
  );
};

export default EssayPage;