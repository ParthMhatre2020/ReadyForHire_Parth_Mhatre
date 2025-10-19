import React, { useState, useEffect, useRef } from 'react';
import { getQuizQuestions, evaluateQuizAnswers } from '../services/geminiService';
import { QuizQuestion, Answer, QuizResult } from '../types';

interface QuizPageProps {
  onQuizComplete: (result: QuizResult) => void;
  onBack: () => void;
}

const TIMER_SECONDS = 30;

const QuizPage: React.FC<QuizPageProps> = ({ onQuizComplete, onBack }) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [isLoading, setIsLoading] = useState(true);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [animationState, setAnimationState] = useState<'in' | 'out'>('in');

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setError(null);
        setIsLoading(true);
        const fetchedQuestions = await getQuizQuestions();
        setQuestions(fetchedQuestions);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'An unknown error occurred.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  useEffect(() => {
    if (questions.length > 0 && currentQuestionIndex < questions.length && animationState === 'in') {
      setTimeLeft(TIMER_SECONDS);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentQuestionIndex, questions, animationState]);

  useEffect(() => {
    if (timeLeft <= 0) {
      if (timerRef.current) clearInterval(timerRef.current);
      // Prevent re-triggering if an animation is already in progress
      if (animationState === 'in') {
        handleNextQuestion();
      }
    }
  }, [timeLeft, animationState]);
  
  const evaluateAndComplete = async (finalAnswers: Answer[]) => {
    try {
      setIsEvaluating(true);
      setError(null);
      const result = await evaluateQuizAnswers(finalAnswers);
      onQuizComplete(result);
    } catch(e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred during evaluation.');
      setIsEvaluating(false);
    }
  };

  const handleNextQuestion = () => {
    if (timerRef.current) clearInterval(timerRef.current);

    const updatedAnswers = [...answers, {
      question: questions[currentQuestionIndex].question,
      answer: selectedOption || "No answer",
    }];
    setAnswers(updatedAnswers);
    
    setAnimationState('out');

    setTimeout(() => {
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
        setSelectedOption(null);
        setAnimationState('in');
      } else {
        evaluateAndComplete(updatedAnswers);
      }
    }, 300); // This duration must match the CSS transition duration
  };


  if (isLoading) {
    return (
      <div className="text-center">
        <p className="text-xl">Generating your quiz...</p>
        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-teal-500 mx-auto mt-4"></div>
      </div>
    );
  }

  if (isEvaluating) {
    return (
      <div className="text-center">
        <p className="text-xl">Evaluating your answers...</p>
        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-teal-500 mx-auto mt-4"></div>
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
    return <p>No questions available.</p>;
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  
  return (
    <div className="w-full max-w-3xl glass-card p-8 rounded-2xl animate-fade-in relative">
      <button onClick={onBack} className="absolute top-4 left-4 text-[var(--text-secondary)] hover:text-white transition-colors flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Back
      </button>
      {/* Progress Bar & Timer */}
      <div className="mb-6 pt-8">
        <div className="flex justify-between mb-2 text-[var(--text-secondary)] text-sm">
            <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
            <span className={`font-bold tabular-nums ${timeLeft <= 5 ? 'text-red-500 animate-pulse' : 'text-[var(--accent-primary)]'}`}>
                {timeLeft}s
            </span>
        </div>
        <div className="w-full bg-white/10 rounded-full h-2">
          <div className="bg-gradient-to-r from-[var(--accent-secondary)] to-[var(--accent-primary)] h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
        </div>
      </div>
      
      <div className={`transition-all duration-300 ease-in-out ${animationState === 'in' ? 'opacity-100 transform-none' : 'opacity-0 transform translate-y-3'}`}>
        <h3 className="text-2xl font-semibold my-6 text-[var(--text-primary)] min-h-[84px] flex items-center">{currentQuestion.question}</h3>
        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => (
            <label key={index} className={`flex items-center p-4 rounded-lg border-2 transition-all duration-300 cursor-pointer ${selectedOption === option ? 'border-[var(--accent-primary)] bg-cyan-500/10' : 'border-transparent bg-white/5 hover:bg-white/10'}`}>
              <input
                type="radio"
                name="quizOption"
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
      </div>

      <button 
        onClick={handleNextQuestion}
        disabled={!selectedOption || animationState === 'out'}
        className="w-full mt-8 btn-primary text-white font-bold py-3 px-4 rounded-lg"
      >
        {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish & See Results'}
      </button>
    </div>
  );
};

export default QuizPage;