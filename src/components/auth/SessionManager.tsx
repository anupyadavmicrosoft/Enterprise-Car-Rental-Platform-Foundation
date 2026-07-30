import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { getAuthCookie, clearAuthCookies } from '../../supabase/auth';
import { useAuth } from '../../hooks/useAuth';

export function SessionManager() {
  const { role, logout } = useAuth();
  const [sessionDetails, setSessionDetails] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const fetchSession = async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      const token = getAuthCookie('enterprise_auth_token') || `bearer_jwt_${role.toLowerCase()}`;
      const res = await fetch('/api/v1/auth/session', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      setSessionDetails(json.data || json);
      setMessage('Session details synchronized from server.');
    } catch (err: any) {
      setMessage('Failed to fetch active session.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefreshSession = async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      const refreshToken = getAuthCookie('enterprise_refresh_token') || `ref_tok_demo_${role.toLowerCase()}`;
      const res = await fetch('/api/v1/auth/refresh-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      const json = await res.json();
      if (json.success) {
        setSessionDetails(json.data);
        setMessage('Session refreshed successfully! New JWT token generated.');
      } else {
        throw new Error(json.message);
      }
    } catch (err: any) {
      setMessage(`Refresh error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearCookies = () => {
    clearAuthCookies();
    logout();
    setSessionDetails(null);
    setMessage('All auth cookies cleared and session terminated.');
  };

  return (
    <Card className="w-full border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-bold flex items-center gap-2 text-foreground">
              <span>⚡</span> Session & Cookie Inspector
            </CardTitle>
            <CardDescription>Server-side session management, JWT refresh, and cookie security</CardDescription>
          </div>
          <Badge variant="blue">HTTPS & HttpOnly Cookies</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={fetchSession} disabled={isLoading}>
            Verify Active Session
          </Button>
          <Button size="sm" variant="primary" onClick={handleRefreshSession} disabled={isLoading}>
            Refresh Session Token
          </Button>
          <Button size="sm" variant="danger" onClick={handleClearCookies}>
            Clear Cookies & Sign Out
          </Button>
        </div>

        {message && (
          <div className="p-3 bg-muted border border-border rounded-xl text-xs font-mono text-foreground">
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-card border border-border rounded-xl">
            <span className="font-bold text-muted-foreground block mb-1">Access Cookie:</span>
            <span className="font-mono text-primary break-all font-semibold">
              {getAuthCookie('enterprise_auth_token') || 'Not Set (In-Memory Active)'}
            </span>
          </div>

          <div className="p-3 bg-card border border-border rounded-xl">
            <span className="font-bold text-muted-foreground block mb-1">Refresh Cookie:</span>
            <span className="font-mono text-primary break-all font-semibold">
              {getAuthCookie('enterprise_refresh_token') || 'Not Set (In-Memory Active)'}
            </span>
          </div>

          <div className="p-3 bg-card border border-border rounded-xl">
            <span className="font-bold text-muted-foreground block mb-1">Active User Role:</span>
            <Badge variant={role === 'ADMIN' ? 'purple' : 'blue'}>{role}</Badge>
          </div>
        </div>

        {sessionDetails && (
          <div className="p-4 bg-muted/90 text-foreground font-mono text-[11px] rounded-xl border border-border overflow-x-auto shadow-inner">
            <div className="text-emerald-600 dark:text-emerald-400 font-bold mb-1">// Server Authenticated Session Payload</div>
            <pre>{JSON.stringify(sessionDetails, null, 2)}</pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
