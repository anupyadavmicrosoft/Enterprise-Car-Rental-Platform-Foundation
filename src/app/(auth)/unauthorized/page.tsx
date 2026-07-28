import React from 'react';
import { UnauthorizedView } from '../../../components/auth/UnauthorizedView';

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-slate-900/5 flex items-center justify-center p-4">
      <UnauthorizedView />
    </div>
  );
}
