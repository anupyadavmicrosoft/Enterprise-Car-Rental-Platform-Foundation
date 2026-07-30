import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ResetPasswordInput, resetPasswordSchema } from '../../validation/auth.schema';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';

interface ResetPasswordFormProps {
  onNavigate?: (page: string) => void;
}

export function ResetPasswordForm({ onNavigate }: ResetPasswordFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    defaultValues: {
      token: 'rst_token_demo_123',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: ResetPasswordInput) => {
    setIsLoading(true);
    setServerError(null);
    setSuccessMessage(null);

    try {
      const parsed = resetPasswordSchema.parse(data);
      const res = await fetch('/api/v1/auth/reset-password', {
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
        throw new Error(json.message || 'Reset failed');
      }

      setSuccessMessage(json.message || 'Password reset successfully! You can now log in.');
      if (onNavigate) {
        setTimeout(() => onNavigate('login'), 1500);
      }
    } catch (err: any) {
      setServerError(err.message || 'Failed to reset password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="max-w-md w-full mx-auto shadow-2xl border-border">
      <CardHeader className="text-center pb-2">
        <div className="w-12 h-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-3 font-black text-xl shadow-md">
          🔐
        </div>
        <CardTitle className="text-2xl font-black text-foreground">Reset Password</CardTitle>
        <CardDescription>Enter your verification token and new account password</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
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

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-foreground mb-1">Reset Token / Code</label>
            <Input
              placeholder="rst_token_123..."
              {...register('token')}
              className={errors.token ? 'border-destructive' : ''}
            />
            {errors.token && <p className="text-[11px] text-destructive mt-1">{errors.token.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-foreground mb-1">New Password</label>
            <Input
              type="password"
              placeholder="••••••••"
              {...register('password')}
              className={errors.password ? 'border-destructive' : ''}
            />
            {errors.password && <p className="text-[11px] text-destructive mt-1">{errors.password.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-foreground mb-1">Confirm New Password</label>
            <Input
              type="password"
              placeholder="••••••••"
              {...register('confirmPassword')}
              className={errors.confirmPassword ? 'border-destructive' : ''}
            />
            {errors.confirmPassword && <p className="text-[11px] text-destructive mt-1">{errors.confirmPassword.message}</p>}
          </div>

          <Button type="submit" variant="primary" className="w-full py-2.5 text-sm font-bold shadow-lg" disabled={isLoading}>
            {isLoading ? 'Updating Password...' : 'Reset Password'}
          </Button>
        </form>

        <div className="pt-2 text-center text-xs text-muted-foreground border-t border-border">
          Remember your password?{' '}
          {onNavigate ? (
            <button onClick={() => onNavigate('login')} className="text-primary font-bold hover:underline cursor-pointer">
              Sign In
            </button>
          ) : (
            <a href="/login" className="text-primary font-bold hover:underline">
              Sign In
            </a>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
