import React, { useState, useEffect, useRef } from 'react';
import { getTechnicalQuestions, getHrQuestions } from '../services/geminiService';
import { QuizQuestion, Answer } from '../types';
import { ResumeInfo } from '../App';

interface AssessmentPageProps {
  resumeInfo: ResumeInfo;
  onComplete: (answers: Answer[]) => void;
  onBack: () => void;
}

type AssessmentPhase = 'technical' | 'hr' | 'finished';

const TIMER_SECONDS = 45;

const AssessmentPage: React.FC<AssessmentPageProps> = ({ resumeInfo, onComplete, onBack }) => {
  const [phase, setPhase] = useState<AssessmentPhase>('technical');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setError(null);
        setIsLoading(true);
        let fetchedQuestions: QuizQuestion[] = [];
        if (phase === 'technical') {
          fetchedQuestions = await getTechnicalQuestions(resumeInfo.role, resumeInfo.domain, resumeInfo.file);
        } else if (phase === 'hr') {
          fetchedQuestions = await getHrQuestions(resumeInfo.file);
        }
        setQuestions(fetchedQuestions);
        setCurrentQuestionIndex(0);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'An unknown error occurred.');
      } finally {
        setIsLoading(false);
      }
    };
    if (phase !== 'finished') {
      fetchQuestions();
    }
  }, [phase, resumeInfo]);

  useEffect(() => {
    if (!isLoading && questions.length > 0 && currentQuestionIndex < questions.length) {
      setTimeLeft(TIMER_SECONDS);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentQuestionIndex, questions, isLoading]);

  useEffect(() => {
    if (timeLeft <= 0) {
      handleNext();
    }
  }, [timeLeft]);

  const handleNext = () => {
    if (timerRef.current) clearInterval(timerRef.current);

    const newAnswer: Answer = {
      question: questions[currentQuestionIndex].question,
      answer: selectedOption || "No answer",
    };
    const updatedAnswers = [...answers, newAnswer];
    setAnswers(updatedAnswers);
    setSelectedOption(null);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // End of current phase
      if (phase === 'technical') {
        setPhase('hr');
      } else if (phase === 'hr') {
        setPhase('finished');
        onComplete(updatedAnswers);
      }
    }
  };
  
  const phaseTitle = phase === 'technical' ? 'Technical Assessment' : 'HR Assessment';
  const totalQuestions = questions.length;
  const progress = totalQuestions > 0 ? ((currentQuestionIndex + 1) / totalQuestions) * 100 : 0;

  if (isLoading) {
    return (
      <div className="text-center">
        <p className="text-xl">Generating your personalized {phaseTitle.toLowerCase()}...</p>
        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-sky-500 mx-auto mt-4"></div>
      </div>
    );
  }
  
  if (error) {
      return (
          <div className="glass-card bg-red-500/20 border-red-500 text-red-300 p-4 rounded-lg text-center">
              <p className="font-bold">Oops! Something went wrong.</p>
              <p>{error}</p>
          </div>
      )
  }

  if (questions.length === 0) {
    return <p>No questions available for this section.</p>;
  }

  const currentQuestion = questions[currentQuestionIndex];
  
  return (
    <div className="w-full max-w-3xl glass-card p-8 rounded-2xl animate-fade-in relative">
       <button onClick={onBack} className="absolute top-4 left-4 text-[var(--text-secondary)] hover:text-white transition-colors flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Back
      </button>
       <h2 className="text-2xl font-bold text-center mb-4 accent-gradient-text">{phaseTitle}</h2>
      {/* Progress Bar & Timer */}
      <div className="mb-6">
        <div className="flex justify-between mb-2 text-[var(--text-secondary)] text-sm">
            <span>Question {currentQuestionIndex + 1} of {totalQuestions}</span>
            <span className={`font-bold tabular-nums ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-[var(--accent-primary)]'}`}>
                {timeLeft}s
            </span>
        </div>
        <div className="w-full bg-white/10 rounded-full h-2">
          <div className="bg-gradient-to-r from-[var(--accent-secondary)] to-[var(--accent-primary)] h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
        </div>
      </div>
      
      <h3 className="text-2xl font-semibold my-6 text-[var(--text-primary)]">{currentQuestion.question}</h3>
      <div className="space-y-3">
        {currentQuestion.options.map((option, index) => (
          <label key={index} className={`flex items-center p-4 rounded-lg border-2 transition-all cursor-pointer ${selectedOption === option ? 'border-[var(--accent-primary)] bg-cyan-500/10' : 'border-transparent bg-white/5 hover:bg-white/10'}`}>
            <input
              type="radio"
              name="assessmentOption"
              value={option}
              checked={selectedOption === option}
              onChange={(e) => setSelectedOption(e.target.value)}
              className="hidden"
            />
             <span className={`w-5 h-5 mr-4 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${selectedOption === option ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]' : 'border-gray-500'}`}>
                {selectedOption === option && <div className="w-2 h-2 rounded-full bg-gray-900"></div>}
            </span>
            <span className="text-lg text-[var(--text-secondary)] flex-1">{option}</span>
          </label>
        ))}
      </div>
      <button 
        onClick={handleNext}
        disabled={!selectedOption}
        className="w-full mt-8 btn-primary text-white font-bold py-3 px-4 rounded-lg"
      >
        Next
      </button>
    </div>
  );
};

export default AssessmentPage;