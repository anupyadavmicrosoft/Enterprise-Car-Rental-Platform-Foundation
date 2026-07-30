import React from 'react';

export const AuthLayout: React.FC<{ children: React.ReactNode; title: string }> = ({ children, title }) => (
  <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4 transition-colors duration-200">
    <div className="bg-card text-card-foreground rounded-2xl p-8 max-w-md w-full shadow-2xl border border-border">
      <div className="mb-6 text-center">
        <div className="w-12 h-12 bg-primary text-primary-foreground rounded-xl mx-auto flex items-center justify-center font-black text-lg mb-3 shadow-md">
          DX
        </div>
        <h2 className="text-xl font-bold text-foreground">{title}</h2>
        <p className="text-xs text-muted-foreground mt-1">Enterprise SSO & Role Authenticator</p>
      </div>
      {children}
    </div>
  </div>
);
