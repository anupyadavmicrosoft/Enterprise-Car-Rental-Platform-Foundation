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

      const targetPage = json.data.user.role === 'ADMIN' ? 'admin-vehicles' : 'customer-layout';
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
    <Card className="max-w-md w-full mx-auto shadow-2xl border-slate-200">
      <CardHeader className="text-center pb-2">
        <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto mb-3 font-black text-xl shadow-md">
          🚗
        </div>
        <CardTitle className="text-2xl font-black text-slate-900">Sign In to Platform</CardTitle>
        <CardDescription>Enterprise Car Rental Booking & RBAC Access Portal</CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Quick Simulator Preset Buttons */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
          <span className="text-[10px] font-bold tracking-wider uppercase text-slate-500 block mb-2">
            ⚡ Quick Role Presets:
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => handleQuickPreset('CUSTOMER')}
              className="px-2 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-all"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => handleQuickPreset('ADMIN')}
              className="px-2 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-all"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => handleQuickPreset('GUEST')}
              className="px-2 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-all"
            >
              Guest
            </button>
          </div>
        </div>

        {serverError && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold flex items-center gap-2">
            <span>⚠️</span>
            <span>{serverError}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 font-semibold flex items-center gap-2">
            <span>✓</span>
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
            <Input
              type="email"
              placeholder="user@enterprise.com"
              {...register('email')}
              className={errors.email ? 'border-rose-500 focus:ring-rose-500' : ''}
            />
            {errors.email && <p className="text-[11px] text-rose-600 mt-1 font-medium">{errors.email.message}</p>}
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-bold text-slate-700">Password</label>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('forgot-password')}
                  className="text-xs text-blue-600 hover:underline font-semibold"
                >
                  Forgot Password?
                </button>
              )}
            </div>
            <Input
              type="password"
              placeholder="••••••••"
              {...register('password')}
              className={errors.password ? 'border-rose-500 focus:ring-rose-500' : ''}
            />
            {errors.password && <p className="text-[11px] text-rose-600 mt-1 font-medium">{errors.password.message}</p>}
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                {...register('rememberMe')}
                className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
              />
              <span className="text-xs font-semibold text-slate-700">Remember me for 30 days</span>
            </label>
          </div>

          <Button type="submit" variant="primary" className="w-full py-2.5 text-sm font-bold shadow-lg" disabled={isLoading}>
            {isLoading ? 'Authenticating...' : 'Sign In'}
          </Button>
        </form>

        <div className="pt-2 text-center text-xs text-slate-500 border-t border-slate-100">
          Don't have an account?{' '}
          {onNavigate ? (
            <button onClick={() => onNavigate('register')} className="text-blue-600 font-bold hover:underline">
              Create Account
            </button>
          ) : (
            <a href="/register" className="text-blue-600 font-bold hover:underline">
              Create Account
            </a>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
