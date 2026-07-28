import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { VerifyEmailInput, verifyEmailSchema } from '../../validation/auth.schema';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';

interface VerifyEmailViewProps {
  onNavigate?: (page: string) => void;
}

export function VerifyEmailView({ onNavigate }: VerifyEmailViewProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyEmailInput>({
    defaultValues: { token: 'vfy_token_demo_999' },
  });

  const onSubmit = async (data: VerifyEmailInput) => {
    setIsLoading(true);
    setServerError(null);
    setSuccessMessage(null);

    try {
      const parsed = verifyEmailSchema.parse(data);
      const res = await fetch('/api/v1/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Verification failed');
      }

      setSuccessMessage(json.message || 'Email verified successfully! You can now log in.');
      if (onNavigate) {
        setTimeout(() => onNavigate('login'), 1500);
      }
    } catch (err: any) {
      setServerError(err.message || 'Failed to verify email address.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="max-w-md w-full mx-auto shadow-2xl border-slate-200">
      <CardHeader className="text-center pb-2">
        <div className="w-12 h-12 rounded-2xl bg-teal-600 text-white flex items-center justify-center mx-auto mb-3 font-black text-xl shadow-md">
          ✉️
        </div>
        <CardTitle className="text-2xl font-black text-slate-900">Email Verification</CardTitle>
        <CardDescription>Confirm your email address token to activate full platform access</CardDescription>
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
            <label className="block text-xs font-bold text-slate-700 mb-1">Verification Token / Code</label>
            <Input
              placeholder="vfy_token_123..."
              {...register('token')}
              className={errors.token ? 'border-rose-500' : ''}
            />
            {errors.token && <p className="text-[11px] text-rose-600 mt-1">{errors.token.message}</p>}
          </div>

          <Button type="submit" variant="primary" className="w-full py-2.5 text-sm font-bold shadow-lg" disabled={isLoading}>
            {isLoading ? 'Verifying Token...' : 'Verify Email Address'}
          </Button>
        </form>

        <div className="pt-2 text-center text-xs text-slate-500 border-t border-slate-100">
          Already verified?{' '}
          {onNavigate ? (
            <button onClick={() => onNavigate('login')} className="text-blue-600 font-bold hover:underline">
              Continue to Sign In
            </button>
          ) : (
            <a href="/login" className="text-blue-600 font-bold hover:underline">
              Continue to Sign In
            </a>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
