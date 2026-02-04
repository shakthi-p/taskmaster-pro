import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input: React.FC<InputProps> = ({ label, error, className = '', ...props }) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">
          {label}
        </label>
      )}
      <input
        className={`appearance-none block w-full px-4 py-3 bg-gray-50 border ${
          error ? 'border-danger bg-red-50' : 'border-gray-200 hover:border-gray-300'
        } rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-all duration-200 sm:text-sm ${className}`}
        {...props}
      />
      {error && (
        <p className="mt-1.5 ml-1 text-sm text-danger flex items-center gap-1">
          <span>•</span> {error}
        </p>
      )}
    </div>
  );
};

export default Input;