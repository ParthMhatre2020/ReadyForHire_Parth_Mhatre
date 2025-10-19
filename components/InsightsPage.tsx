import React, { useState } from 'react';
import { getIndustryInsights, GetIndustryInsightsResponse } from '../services/geminiService';
import { IndustryInsightsResult, GroundingSource } from '../types';

interface InsightsPageProps {
  onBack: () => void;
}

const InsightsPage: React.FC<InsightsPageProps> = ({ onBack }) => {
  const [domain, setDomain] = useState('');
  const [result, setResult] = useState<GetIndustryInsightsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!domain.trim()) {
      setError('Please enter a domain.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await getIndustryInsights(domain);
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const renderInitialState = () => (
    <div className="w-full max-w-2xl glass-card p-8 rounded-2xl relative animate-fade-in">
       <button onClick={onBack} className="absolute top-4 left-4 text-[var(--text-secondary)] hover:text-white transition-colors flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Back
      </button>
      <h2 className="text-3xl font-bold text-center mb-4 accent-gradient-text">Explore Industry Insights</h2>
      <p className="text-[var(--text-secondary)] text-center mb-8">
        Enter a technical domain to get AI-powered insights on trends, research, and career opportunities, grounded in real-time Google Search results.
      </p>
      <div className="space-y-4">
        <div>
          <label htmlFor="domain" className="sr-only">Domain</label>
          <input
            id="domain"
            name="domain"
            type="text"
            list="domain-options"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleGenerate()}
            className="block w-full px-4 py-3 bg-white/5 border border-[var(--border-color)] rounded-md text-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            placeholder="e.g., Artificial Intelligence"
          />
           <datalist id="domain-options">
              <option value="Web Development" />
              <option value="Data Science" />
              <option value="Cloud Computing" />
              <option value="Mobile App Development" />
              <option value="Cybersecurity" />
              <option value="Artificial Intelligence" />
              <option value="Machine Learning" />
              <option value="DevOps" />
              <option value="Game Development" />
            </datalist>
        </div>
        <button 
          onClick={handleGenerate}
          disabled={isLoading}
          className="w-full btn-primary text-white font-bold py-3 px-4 rounded-lg"
        >
          {isLoading ? 'Generating...' : 'Generate Insights'}
        </button>
        {error && <p className="text-red-400 text-sm text-center pt-2">{error}</p>}
      </div>
    </div>
  );

  const renderLoading = () => (
     <div className="text-center">
        <p className="text-2xl font-bold">Searching the web for insights on "{domain}"...</p>
        <p className="text-[var(--text-secondary)] mt-2">This may take a moment while the AI analyzes the latest information.</p>
        <div className="w-20 h-20 border-4 border-dashed rounded-full animate-spin border-sky-500 mx-auto mt-6"></div>
      </div>
  );

  const renderResults = (analysis: IndustryInsightsResult, sources: GroundingSource[]) => (
    <div className="w-full max-w-4xl glass-card p-8 rounded-2xl animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold accent-gradient-text">Insights for {domain}</h2>
        <button onClick={() => setResult(null)} className="text-sm bg-white/5 border border-white/10 px-3 py-1 rounded-md hover:bg-white/10 transition-colors">
          New Search
        </button>
      </div>

      {/* Trends */}
      <section className="mb-8">
        <h3 className="text-2xl font-semibold mb-4 flex items-center"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>Tech Trends & News</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {analysis.trends.map((item, index) => (
            <div key={index} className="bg-white/5 p-4 rounded-lg border border-[var(--border-color)]">
              <h4 className="font-semibold text-white mb-1">{item.title}</h4>
              <p className="text-sm text-[var(--text-secondary)]">{item.summary}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Research */}
       <section className="mb-8">
        <h3 className="text-2xl font-semibold mb-4 flex items-center"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>Research Summaries</h3>
        <div className="space-y-4">
          {analysis.researchSummaries.map((item, index) => (
             <div key={index} className="bg-white/5 p-4 rounded-lg border-l-4 border-purple-400">
              <h4 className="font-semibold text-white mb-1">{item.title}</h4>
              <p className="text-sm text-[var(--text-secondary)]">{item.summary}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Career */}
      <section className="mb-8">
        <h3 className="text-2xl font-semibold mb-4 flex items-center"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>AI Career Forecast</h3>
        <div className="space-y-4">
            {analysis.careerForecast.map((item, index) => (
              <div key={index} className="bg-white/5 p-4 rounded-lg">
                <div className="flex justify-between items-baseline">
                  <h4 className="font-semibold text-lg text-white">{item.role}</h4>
                  <span className="text-xs font-medium bg-sky-500/20 text-sky-300 px-2 py-1 rounded-full">{item.outlook}</span>
                </div>
                <p className="text-sm text-[var(--text-secondary)] mt-1">{item.reasoning}</p>
              </div>
            ))}
        </div>
      </section>
      
      {/* Sources */}
      <section>
          <h3 className="text-xl font-semibold mb-3">Sources</h3>
          <ul className="space-y-2 text-sm">
            {sources.map((source, index) => (
              <li key={index} className="truncate">
                <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-[var(--accent-primary)] hover:underline flex items-center">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                   {source.title || source.uri}
                </a>
              </li>
            ))}
          </ul>
      </section>

    </div>
  );

  if (isLoading) {
    return renderLoading();
  }

  if (result) {
    return renderResults(result.analysis, result.sources);
  }

  return renderInitialState();
};

export default InsightsPage;
