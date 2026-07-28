import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { useRBAC } from '../../hooks/useRBAC';

interface UnauthorizedViewProps {
  onNavigate?: (page: string) => void;
}

export function UnauthorizedView({ onNavigate }: UnauthorizedViewProps) {
  const { role } = useRBAC();

  return (
    <Card className="max-w-md w-full mx-auto shadow-2xl border-rose-200 bg-rose-50/20">
      <CardHeader className="text-center pb-2">
        <div className="w-16 h-16 rounded-full bg-rose-100 border-2 border-rose-300 text-rose-600 flex items-center justify-center mx-auto mb-3 text-3xl">
          🚫
        </div>
        <CardTitle className="text-2xl font-black text-rose-950">403 - Unauthorized</CardTitle>
        <CardDescription className="text-rose-700">Access Denied by Server-Side Security Guard</CardDescription>
      </CardHeader>

      <CardContent className="space-y-5 text-center">
        <div className="p-4 bg-white border border-rose-200 rounded-xl text-xs text-slate-700 leading-relaxed text-left">
          <p className="mb-2">
            <strong>Security Alert:</strong> Your current authenticated role is{' '}
            <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded border text-slate-900 font-bold">
              {role}
            </span>
            .
          </p>
          <p className="text-slate-500">
            You do not possess the required permissions or role hierarchy to view this protected resource. Access attempts are logged in the audit trail.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          {onNavigate ? (
            <Button variant="primary" onClick={() => onNavigate('login')} className="w-full font-bold">
              Switch Security Context / Log In
            </Button>
          ) : (
            <a href="/login" className="w-full">
              <Button variant="primary" className="w-full font-bold">
                Switch Security Context / Log In
              </Button>
            </a>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
