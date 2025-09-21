import React, { useState } from 'react';
import type { Credentials } from '../types';
import { UserRole } from '../types';

interface SignupModalProps {
  onClose: () => void;
  onSubmit: (credentials: Credentials) => void;
  onSwitchToLogin: () => void;
}

const SignupModal: React.FC<SignupModalProps> = ({ onClose, onSubmit, onSwitchToLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.Student);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('All fields are required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    setError('');
    onSubmit({ name, email, password, role });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        <form onSubmit={handleSubmit}>
          <div className="p-6 border-b">
            <h2 className="text-2xl font-bold text-gray-800">Join Guru</h2>
            <p className="text-gray-600 mt-1">Create an account to get started.</p>
          </div>
          <div className="p-6 space-y-4">
            {error && <p className="text-red-500 text-sm bg-red-50 p-3 rounded-md">{error}</p>}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">I am a...</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole(UserRole.Student)}
                  className={`px-4 py-3 rounded-md text-sm font-semibold border-2 transition-colors ${role === UserRole.Student ? 'bg-blue-50 border-blue-600 text-blue-700' : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'}`}
                >
                  Student
                </button>
                 <button
                  type="button"
                  onClick={() => setRole(UserRole.Tutor)}
                  className={`px-4 py-3 rounded-md text-sm font-semibold border-2 transition-colors ${role === UserRole.Tutor ? 'bg-blue-50 border-blue-600 text-blue-700' : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'}`}
                >
                  Tutor
                </button>
              </div>
            </div>
             <div>
              <label htmlFor="name-signup" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                id="name-signup"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Anjali Sharma"
              />
            </div>
            <div>
              <label htmlFor="email-signup" className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <input
                type="email"
                id="email-signup"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label htmlFor="password-signup" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                id="password-signup"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                placeholder="Min. 6 characters"
              />
            </div>
          </div>
          <div className="p-6 bg-gray-50 rounded-b-lg">
             <button
              type="submit"
              className="w-full px-6 py-2.5 rounded-md bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
            >
              Create Account
            </button>
            <p className="text-sm text-center text-gray-600 mt-4">
              Already have an account?{' '}
              <button type="button" onClick={onSwitchToLogin} className="font-semibold text-blue-600 hover:underline">
                Login
              </button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignupModal;