import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ChangePasswordInput, changePasswordSchema } from '../../validation/auth.schema';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { getAuthCookie } from '../../supabase/auth';

export function ChangePasswordForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordInput>({
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: ChangePasswordInput) => {
    setIsLoading(true);
    setServerError(null);
    setSuccessMessage(null);

    try {
      const parsed = changePasswordSchema.parse(data);
      const token = getAuthCookie('enterprise_auth_token') || 'bearer_jwt_customer';

      const res = await fetch('/api/v1/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(parsed),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Password update failed');
      }

      setSuccessMessage(json.message || 'Your password has been updated.');
      reset();
    } catch (err: any) {
      setServerError(err.message || 'Failed to change password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full border-border">
      <CardHeader>
        <CardTitle className="text-lg font-bold flex items-center gap-2 text-foreground">
          <span>🛡️</span> Change Account Password
        </CardTitle>
        <CardDescription>Update your active account password using secure server validation</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {serverError && (
          <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-xl text-xs text-destructive font-semibold">
            ⚠️ {serverError}
          </div>
        )}

        {successMessage && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
            ✓ {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-foreground mb-1">Current Password</label>
            <Input
              type="password"
              placeholder="••••••••"
              {...register('currentPassword')}
              className={errors.currentPassword ? 'border-destructive' : ''}
            />
            {errors.currentPassword && <p className="text-[11px] text-destructive mt-1">{errors.currentPassword.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-foreground mb-1">New Password</label>
            <Input
              type="password"
              placeholder="••••••••"
              {...register('newPassword')}
              className={errors.newPassword ? 'border-destructive' : ''}
            />
            {errors.newPassword && <p className="text-[11px] text-destructive mt-1">{errors.newPassword.message}</p>}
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

          <Button type="submit" variant="primary" size="sm" className="font-bold shadow-md" disabled={isLoading}>
            {isLoading ? 'Updating...' : 'Update Password'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
