import React, { useState, useEffect, useRef } from 'react';
import { getVoiceQuestions } from '../services/geminiService';
import { VoiceAnswer } from '../types';
import { ResumeInfo } from '../App';

interface VoiceAssessmentPageProps {
  resumeInfo: ResumeInfo;
  onComplete: (answers: VoiceAnswer[]) => void;
  onBack: () => void;
}

const TIMER_SECONDS = 60;

type RecordingStatus = 'idle' | 'recording' | 'finished';

const VoiceAssessmentPage: React.FC<VoiceAssessmentPageProps> = ({ resumeInfo, onComplete, onBack }) => {
  const [questions, setQuestions] = useState<{ question: string }[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [recordingStatus, setRecordingStatus] = useState<RecordingStatus>('idle');
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [voiceAnswers, setVoiceAnswers] = useState<VoiceAnswer[]>([]);
  const [permissionError, setPermissionError] = useState<boolean>(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const fetchedQuestions = await getVoiceQuestions(resumeInfo.file);
        setQuestions(fetchedQuestions);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'An unknown error occurred.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchQuestions();
  }, [resumeInfo]);

  const startTimer = () => {
    setTimeLeft(TIMER_SECONDS);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (recordingStatus === 'recording') {
            stopRecording();
          }
          clearInterval(timerRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };
  
  const handleNext = () => {
      if (currentQuestionIndex < questions.length - 1) {
          setCurrentQuestionIndex(prev => prev + 1);
          setRecordingStatus('idle');
      } else {
          onComplete(voiceAnswers);
      }
  }

  const startRecording = async () => {
    try {
      setPermissionError(false);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setRecordingStatus('recording');
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = event => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const newAnswer = { question: questions[currentQuestionIndex].question, audioBlob };
        
        setVoiceAnswers(prev => [...prev, newAnswer]);
        setRecordingStatus('finished');
        streamRef.current?.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorderRef.current.start();
      startTimer();

    } catch (err) {
      console.error("Error accessing microphone:", err);
      setPermissionError(true);
      setRecordingStatus('idle');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) clearInterval(timerRef.current);
  };

  if (isLoading) {
    return <div className="text-center text-xl">Loading personalized voice questions...</div>;
  }
  if (error) {
    return <div className="text-center text-red-400">{error}</div>;
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="w-full max-w-2xl glass-card p-8 rounded-2xl animate-fade-in relative">
      <button onClick={onBack} className="absolute top-4 left-4 text-[var(--text-secondary)] hover:text-white transition-colors flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Back
      </button>
      <h2 className="text-2xl font-bold text-center mb-2 accent-gradient-text">Voice Assessment</h2>
      <p className="text-center text-[var(--text-secondary)] mb-6">Question {currentQuestionIndex + 1} of {questions.length}</p>
      
      <div className="bg-black/20 p-6 rounded-lg mb-6 min-h-[100px] flex items-center justify-center border border-[var(--border-color)]">
        <h3 className="text-xl font-semibold text-center">{currentQuestion?.question}</h3>
      </div>

      {permissionError && (
          <div className="bg-red-500/20 text-red-300 text-center p-3 rounded-lg mb-4">
              Microphone access denied. Please enable it in your browser settings to continue.
          </div>
      )}

      <div className="flex flex-col items-center justify-center">
        <div className={`text-4xl font-bold mb-4 tabular-nums ${timeLeft <= 10 ? 'text-red-500' : 'text-[var(--accent-primary)]'}`}>
          {Math.floor(timeLeft / 60)}:{('0' + (timeLeft % 60)).slice(-2)}
        </div>

        {recordingStatus === 'idle' && (
          <button onClick={startRecording} className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-full flex items-center space-x-2 transition-transform hover:scale-105">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
            <span>Start Recording</span>
          </button>
        )}

        {recordingStatus === 'recording' && (
          <button onClick={stopRecording} className="relative bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-full flex items-center space-x-2 transition-transform hover:scale-105">
            <span className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-75"></span>
            <span className="relative flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="currentColor" viewBox="0 0 16 16"><path d="M5 3.5h6A1.5 1.5 0 0 1 12.5 5v6a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 11V5A1.5 1.5 0 0 1 5 3.5z"/></svg>
                <span className="ml-2">Stop Recording</span>
            </span>
          </button>
        )}
        
        {recordingStatus === 'finished' && (
           <button 
                onClick={handleNext}
                className="w-full max-w-xs mt-4 btn-primary text-white font-bold py-3 px-4 rounded-lg"
              >
                {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Continue to Essay'}
            </button>
        )}
         <p className="text-sm text-gray-500 mt-4">
            {recordingStatus === 'finished' ? 'Your response has been saved.' : 'You have 1 minute to answer.'}
        </p>
      </div>
    </div>
  );
};

export default VoiceAssessmentPage;