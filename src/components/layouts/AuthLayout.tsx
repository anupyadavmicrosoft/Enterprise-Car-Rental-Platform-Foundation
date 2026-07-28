import React from 'react';

export const AuthLayout: React.FC<{ children: React.ReactNode; title: string }> = ({ children, title }) => (
  <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
    <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl border border-slate-800">
      <div className="mb-6 text-center">
        <div className="w-12 h-12 bg-slate-900 text-white rounded-xl mx-auto flex items-center justify-center font-bold text-lg mb-3">
          DX
        </div>
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
        <p className="text-xs text-slate-500 mt-1">Enterprise SSO & Role Authenticator</p>
      </div>
      {children}
    </div>
  </div>
);
