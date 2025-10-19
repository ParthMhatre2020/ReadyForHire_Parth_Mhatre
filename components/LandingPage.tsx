import React from 'react';

interface LandingPageProps {
  userName: string;
  onStartQuiz: () => void;
  onStartUpload: () => void;
  onStartInsights: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ userName, onStartQuiz, onStartUpload, onStartInsights }) => {
  return (
    <div className="w-full max-w-4xl text-center glass-card p-8 rounded-2xl animate-fade-in">
      <h2 className="text-4xl font-extrabold mb-4 accent-gradient-text">Welcome, {userName}!</h2>
      <p className="text-[var(--text-secondary)] mb-8 max-w-2xl mx-auto">
        Get personalized insights and a tailored roadmap to kickstart your career. Choose your path below to begin.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Path 1: No Resume */}
        <div 
          onClick={onStartQuiz}
          className="group relative p-6 rounded-xl border border-[var(--border-color)] bg-white/5 hover:bg-white/10 transition-all transform hover:-translate-y-1 cursor-pointer overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
          <div className="relative z-10 flex flex-col h-full">
            <div className="mb-4 text-[var(--accent-primary)]">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.375 3.375 0 0014 18.442V21.75a2.25 2.25 0 01-2.25 2.25H12a2.25 2.25 0 01-2.25-2.25v-3.308c0-.944.345-1.83.945-2.504l.547-.548z" /></svg>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-[var(--text-primary)]">Take Personality Quiz</h3>
            <p className="text-[var(--text-secondary)] text-sm flex-grow">Ideal for beginners. Discover your strengths and get a career role suggestion with a beginner-friendly roadmap.</p>
          </div>
        </div>

        {/* Path 2: With Resume */}
        <div 
          onClick={onStartUpload}
          className="group relative p-6 rounded-xl border border-[var(--border-color)] bg-white/5 hover:bg-white/10 transition-all transform hover:-translate-y-1 cursor-pointer overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[var(--accent-secondary)] to-[var(--accent-primary)] opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
          <div className="relative z-10 flex flex-col h-full">
            <div className="mb-4 text-[var(--accent-secondary)]">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-[var(--text-primary)]">Upload Resume</h3>
            <p className="text-[var(--text-secondary)] text-sm flex-grow">For advanced users. Get in-depth analysis and face technical, HR, and voice assessments based on your profile.</p>
          </div>
        </div>
        
        {/* Path 3: Insights */}
        <div 
          onClick={onStartInsights}
          className="group relative p-6 rounded-xl border border-[var(--border-color)] bg-white/5 hover:bg-white/10 transition-all transform hover:-translate-y-1 cursor-pointer overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-purple-500 to-indigo-500 opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
          <div className="relative z-10 flex flex-col h-full">
            <div className="mb-4 text-purple-400">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" /></svg>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-[var(--text-primary)]">Explore Industry Insights</h3>
            <p className="text-[var(--text-secondary)] text-sm flex-grow">Discover real-time trends, research, and career forecasts in your domain, powered by Google Search.</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LandingPage;
