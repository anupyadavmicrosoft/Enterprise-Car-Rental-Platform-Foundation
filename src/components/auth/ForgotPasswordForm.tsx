import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ForgotPasswordInput, forgotPasswordSchema } from '../../validation/auth.schema';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';

interface ForgotPasswordFormProps {
  onNavigate?: (page: string) => void;
}

export function ForgotPasswordForm({ onNavigate }: ForgotPasswordFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    defaultValues: { email: '' },
  });

  const onSubmit = async (data: ForgotPasswordInput) => {
    setIsLoading(true);
    setServerError(null);
    setSuccessMessage(null);

    try {
      const parsed = forgotPasswordSchema.parse(data);
      const res = await fetch('/api/v1/auth/forgot-password', {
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
        throw new Error(json.message || 'Request failed');
      }

      setSuccessMessage(json.message || 'Password reset link sent to your email.');
    } catch (err: any) {
      setServerError(err.message || 'Failed to request password reset.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="max-w-md w-full mx-auto shadow-2xl border-slate-200">
      <CardHeader className="text-center pb-2">
        <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center mx-auto mb-3 font-black text-xl shadow-md">
          🔑
        </div>
        <CardTitle className="text-2xl font-black text-slate-900">Forgot Password</CardTitle>
        <CardDescription>Enter your email address to receive a password reset link</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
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
            <label className="block text-xs font-bold text-slate-700 mb-1">Account Email</label>
            <Input
              type="email"
              placeholder="user@enterprise.com"
              {...register('email')}
              className={errors.email ? 'border-rose-500' : ''}
            />
            {errors.email && <p className="text-[11px] text-rose-600 mt-1">{errors.email.message}</p>}
          </div>

          <Button type="submit" variant="primary" className="w-full py-2.5 text-sm font-bold shadow-lg" disabled={isLoading}>
            {isLoading ? 'Dispatching Reset Link...' : 'Send Password Reset Link'}
          </Button>
        </form>

        <div className="pt-2 text-center text-xs text-slate-500 border-t border-slate-100 flex justify-between">
          {onNavigate && (
            <button onClick={() => onNavigate('reset-password')} className="text-amber-700 font-bold hover:underline">
              Have Reset Token?
            </button>
          )}
          {onNavigate ? (
            <button onClick={() => onNavigate('login')} className="text-blue-600 font-bold hover:underline">
              Back to Sign In
            </button>
          ) : (
            <a href="/login" className="text-blue-600 font-bold hover:underline ml-auto">
              Back to Sign In
            </a>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
