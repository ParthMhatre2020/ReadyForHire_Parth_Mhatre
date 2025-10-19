import React, { useState } from 'react';

interface UploadPageProps {
  onBack: () => void;
  onStartAssessment: (resumeInfo: { file: File; role: string; domain: string }) => void;
}

const UploadPage: React.FC<UploadPageProps> = ({ onBack, onStartAssessment }) => {
  const [file, setFile] = useState<File | null>(null);
  const [role, setRole] = useState('');
  const [domain, setDomain] = useState('');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      setFile(event.target.files[0]);
    } else {
      setFile(null);
    }
  };

  const handleSubmit = () => {
    if (file) {
      onStartAssessment({ file, role, domain });
    }
  };

  return (
    <div className="w-full max-w-2xl glass-card p-8 rounded-2xl relative animate-fade-in">
       <button onClick={onBack} className="absolute top-4 left-4 text-[var(--text-secondary)] hover:text-white transition-colors flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Back
      </button>
      <h2 className="text-3xl font-bold text-center mb-4 accent-gradient-text">Upload Your Resume</h2>
      <p className="text-[var(--text-secondary)] text-center mb-8">
        Provide your resume to begin the advanced assessment, personalized to your profile.
      </p>

      <div className="space-y-6">
        {/* File Upload */}
        <div>
          <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Resume File (PDF or DOCX)</label>
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-[var(--border-color)] border-dashed rounded-md bg-white/5">
            <div className="space-y-1 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-500" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="flex text-sm text-gray-400">
                <label htmlFor="file-upload" className="relative cursor-pointer bg-gray-800 rounded-md font-medium text-[var(--accent-primary)] hover:text-cyan-200 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-gray-900 focus-within:ring-cyan-500 px-2">
                  <span>Upload a file</span>
                  <input id="file-upload" name="file-upload" type="file" className="sr-only" accept=".pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={handleFileChange} />
                </label>
                <p className="pl-1">or drag and drop</p>
              </div>
              <p className="text-xs text-gray-500">{file?.name || 'PDF, DOCX up to 10MB'}</p>
            </div>
          </div>
        </div>

        {/* Role & Domain Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-[var(--text-primary)]">Role (Optional)</label>
              <input
                id="role"
                name="role"
                type="text"
                list="role-options"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="mt-1 block w-full pl-3 pr-3 py-2 text-base bg-white/5 border border-[var(--border-color)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] sm:text-sm rounded-md text-white"
                placeholder="e.g., Software Developer"
              />
              <datalist id="role-options">
                <option value="Software Developer" />
                <option value="Data Analyst" />
                <option value="AI/ML Engineer" />
                <option value="DevOps Engineer" />
                <option value="Web Developer" />
                <option value="Product Manager" />
                <option value="UI/UX Designer" />
                <option value="Cybersecurity Analyst" />
                <option value="Cloud Engineer" />
                <option value="QA Engineer" />
                <option value="Site Reliability Engineer" />
                <option value="Backend Developer" />
                <option value="Frontend Developer" />
                <option value="Full-Stack Developer" />
              </datalist>
            </div>
            <div>
              <label htmlFor="domain" className="block text-sm font-medium text-[var(--text-primary)]">Domain (Optional)</label>
               <input
                id="domain"
                name="domain"
                type="text"
                list="domain-options"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="mt-1 block w-full pl-3 pr-3 py-2 text-base bg-white/5 border border-[var(--border-color)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] sm:text-sm rounded-md text-white"
                placeholder="e.g., Web Development"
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
                <option value="FinTech" />
                <option value="HealthTech" />
                <option value="E-commerce" />
                <option value="SaaS (Software as a Service)" />
                <option value="Blockchain" />
              </datalist>
            </div>
        </div>
      </div>
      
      <div className="mt-8">
         <button 
            onClick={handleSubmit}
            disabled={!file} 
            className="w-full btn-primary text-white font-bold py-3 px-4 rounded-lg"
          >
            Start Assessment
          </button>
      </div>
    </div>
  );
};

export default UploadPage;