import React, { useState } from 'react';

interface AuthPageProps {
  onAuthSuccess: (name: string) => void;
}

interface InputFieldProps {
  id: string;
  type: string;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

// Moved InputField outside the AuthPage component to prevent re-creation on every render.
// This fixes the bug where input fields would lose focus after a single character was typed.
const InputField: React.FC<InputFieldProps> = ({ id, type, placeholder, value, onChange }) => (
    <div>
      <label htmlFor={id} className="sr-only">{placeholder}</label>
      <input
        id={id}
        name={id}
        type={type}
        required
        value={value}
        onChange={onChange}
        className="block w-full px-3 py-2 bg-white/5 border border-[var(--border-color)] rounded-md text-base text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
        placeholder={placeholder}
      />
    </div>
);


const AuthPage: React.FC<AuthPageProps> = ({ onAuthSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSignUp && !name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }
    setError('');

    // Improved simulation: For sign-in, derive the name from the email.
    // For sign-up, use the provided name. This feels more personal than "Guest User".
    const displayName = isSignUp 
      ? name 
      : (email.split('@')[0] || 'User');
      
    onAuthSuccess(displayName);
  };

  return (
    <div className="w-full max-w-md text-center glass-card p-8 rounded-2xl animate-fade-in">
      <h2 className="text-3xl font-bold mb-2 accent-gradient-text">
        {isSignUp ? 'Create an Account' : 'Welcome Back'}
      </h2>
      <p className="text-[var(--text-secondary)] mb-8">
        {isSignUp ? 'Join now to start your journey.' : 'Sign in to continue.'}
      </p>

      <form className="space-y-6" onSubmit={handleSubmit}>
        {isSignUp && (
          <InputField id="name" type="text" placeholder="Your Name" value={name} onChange={e => setName(e.target.value)} />
        )}
        <InputField id="email" type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} />
        <InputField id="password" type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <div>
          <button
            type="submit"
            className="w-full btn-primary text-white font-bold py-3 px-4 rounded-lg"
          >
            {isSignUp ? 'Sign Up' : 'Sign In'}
          </button>
        </div>
      </form>
      
      <p className="mt-6 text-center text-sm text-gray-400">
        {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
        <button
          onClick={() => {
            setIsSignUp(!isSignUp);
            setError('');
          }}
          className="font-medium text-[var(--accent-primary)] hover:text-cyan-200"
        >
          {isSignUp ? 'Sign In' : 'Sign Up'}
        </button>
      </p>
    </div>
  );
};

export default AuthPage;
