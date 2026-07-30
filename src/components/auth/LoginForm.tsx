import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { LoginInput, loginSchema } from '../../validation/auth.schema';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { useAuth } from '../../hooks/useAuth';
import { setAuthCookies } from '../../supabase/auth';

interface LoginFormProps {
  onSuccess?: () => void;
  onNavigate?: (page: string) => void;
}

export function LoginForm({ onSuccess, onNavigate }: LoginFormProps) {
  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<LoginInput>({
    defaultValues: {
      email: 'customer@enterprise.com',
      password: 'Password123!',
      rememberMe: true,
    },
  });

  const rememberMe = watch('rememberMe');

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true);
    setServerError(null);
    setSuccessMessage(null);

    try {
      const parsed = loginSchema.parse(data);
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      });

      let json: any;
      try {
        json = await res.json();
      } catch (jsonErr) {
        throw new Error('Server returned an unparseable or empty response.');
      }

      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Authentication failed');
      }

      setAuthCookies(json.data.token, json.data.refreshToken, json.data.user.role, parsed.rememberMe);
      login(json.data.user.role, json.data);
      setSuccessMessage(`Welcome back! Authenticated as ${json.data.user.role}.`);

      const targetPage = json.data.user.role === 'ADMIN' ? 'admin-dashboard' : 'customer-dashboard';
      setTimeout(() => {
        if (onNavigate) {
          onNavigate(targetPage);
        } else if (onSuccess) {
          onSuccess();
        }
      }, 500);
    } catch (err: any) {
      setServerError(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickPreset = (role: 'ADMIN' | 'CUSTOMER' | 'GUEST') => {
    if (role === 'ADMIN') {
      setValue('email', 'admin@enterprise.com');
      setValue('password', 'AdminSecret123!');
    } else if (role === 'CUSTOMER') {
      setValue('email', 'customer@enterprise.com');
      setValue('password', 'Password123!');
    } else {
      setValue('email', 'guest@enterprise.com');
      setValue('password', 'GuestSecret123!');
    }
  };

  return (
    <Card className="max-w-md w-full mx-auto shadow-2xl border-border">
      <CardHeader className="text-center pb-2">
        <div className="w-12 h-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-3 font-black text-xl shadow-md">
          🚗
        </div>
        <CardTitle className="text-2xl font-black text-foreground">Sign In to Platform</CardTitle>
        <CardDescription>Enterprise Car Rental Booking & RBAC Access Portal</CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Demo Credentials Helper */}
        <div className="p-3 bg-muted/60 border border-border rounded-xl">
          <span className="text-[10px] font-bold tracking-wider uppercase text-muted-foreground block mb-2">
            🔑 Fill Demo Account Credentials:
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => handleQuickPreset('CUSTOMER')}
              className="px-2 py-1.5 text-xs font-semibold bg-card border border-border rounded-lg text-foreground hover:bg-accent hover:text-accent-foreground transition-all cursor-pointer"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => handleQuickPreset('ADMIN')}
              className="px-2 py-1.5 text-xs font-semibold bg-card border border-border rounded-lg text-foreground hover:bg-accent hover:text-accent-foreground transition-all cursor-pointer"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => handleQuickPreset('GUEST')}
              className="px-2 py-1.5 text-xs font-semibold bg-card border border-border rounded-lg text-foreground hover:bg-accent hover:text-accent-foreground transition-all cursor-pointer"
            >
              Guest
            </button>
          </div>
        </div>

        {serverError && (
          <div className="p-3.5 bg-destructive/10 border border-destructive/30 rounded-xl text-xs text-destructive font-semibold flex items-center gap-2">
            <span>⚠️</span>
            <span>{serverError}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-2">
            <span>✓</span>
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-foreground mb-1">Email Address</label>
            <Input
              type="email"
              placeholder="user@enterprise.com"
              {...register('email')}
              className={errors.email ? 'border-destructive focus:ring-destructive' : ''}
            />
            {errors.email && <p className="text-[11px] text-destructive mt-1 font-medium">{errors.email.message}</p>}
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-bold text-foreground">Password</label>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('forgot-password')}
                  className="text-xs text-primary hover:underline font-semibold cursor-pointer"
                >
                  Forgot Password?
                </button>
              )}
            </div>
            <Input
              type="password"
              placeholder="••••••••"
              {...register('password')}
              className={errors.password ? 'border-destructive focus:ring-destructive' : ''}
            />
            {errors.password && <p className="text-[11px] text-destructive mt-1 font-medium">{errors.password.message}</p>}
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                {...register('rememberMe')}
                className="w-4 h-4 rounded text-primary border-input focus:ring-ring"
              />
              <span className="text-xs font-semibold text-foreground">Remember me for 30 days</span>
            </label>
          </div>

          <Button type="submit" variant="primary" className="w-full py-2.5 text-sm font-bold shadow-lg" disabled={isLoading}>
            {isLoading ? 'Authenticating...' : 'Sign In'}
          </Button>
        </form>

        <div className="pt-2 text-center text-xs text-muted-foreground border-t border-border">
          Don't have an account?{' '}
          {onNavigate ? (
            <button onClick={() => onNavigate('register')} className="text-primary font-bold hover:underline cursor-pointer">
              Create Account
            </button>
          ) : (
            <a href="/register" className="text-primary font-bold hover:underline">
              Create Account
            </a>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
