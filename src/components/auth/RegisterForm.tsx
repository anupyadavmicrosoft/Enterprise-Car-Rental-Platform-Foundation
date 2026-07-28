import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { RegisterInput, registerSchema } from '../../validation/auth.schema';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';

interface RegisterFormProps {
  onSuccess?: () => void;
  onNavigate?: (page: string) => void;
}

export function RegisterForm({ onSuccess, onNavigate }: RegisterFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    defaultValues: {
      email: '',
      password: '',
      firstName: '',
      lastName: '',
      phoneNumber: '',
    },
  });

  const onSubmit = async (data: RegisterInput) => {
    setIsLoading(true);
    setServerError(null);
    setSuccessMessage(null);

    try {
      const parsed = registerSchema.parse(data);
      const res = await fetch('/api/v1/auth/register', {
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
        throw new Error(json.message || 'Registration failed');
      }

      setSuccessMessage(json.message || 'Account created! Verification email dispatched.');
      if (onSuccess) {
        setTimeout(onSuccess, 1500);
      }
    } catch (err: any) {
      setServerError(err.message || 'Failed to create account.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="max-w-md w-full mx-auto shadow-2xl border-slate-200">
      <CardHeader className="text-center pb-2">
        <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center mx-auto mb-3 font-black text-xl shadow-md">
          👤
        </div>
        <CardTitle className="text-2xl font-black text-slate-900">Create Account</CardTitle>
        <CardDescription>Join Enterprise Car Rental Platform as Customer</CardDescription>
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

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">First Name</label>
              <Input
                placeholder="John"
                {...register('firstName')}
                className={errors.firstName ? 'border-rose-500' : ''}
              />
              {errors.firstName && <p className="text-[11px] text-rose-600 mt-1">{errors.firstName.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Last Name</label>
              <Input
                placeholder="Doe"
                {...register('lastName')}
                className={errors.lastName ? 'border-rose-500' : ''}
              />
              {errors.lastName && <p className="text-[11px] text-rose-600 mt-1">{errors.lastName.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
            <Input
              type="email"
              placeholder="john.doe@example.com"
              {...register('email')}
              className={errors.email ? 'border-rose-500' : ''}
            />
            {errors.email && <p className="text-[11px] text-rose-600 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number (Optional)</label>
            <Input
              type="tel"
              placeholder="+1 (555) 000-0000"
              {...register('phoneNumber')}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
            <Input
              type="password"
              placeholder="Min 8 chars with 1 uppercase & 1 number"
              {...register('password')}
              className={errors.password ? 'border-rose-500' : ''}
            />
            {errors.password && <p className="text-[11px] text-rose-600 mt-1">{errors.password.message}</p>}
          </div>

          <Button type="submit" variant="primary" className="w-full py-2.5 text-sm font-bold shadow-lg" disabled={isLoading}>
            {isLoading ? 'Creating Account...' : 'Register'}
          </Button>
        </form>

        <div className="pt-2 text-center text-xs text-slate-500 border-t border-slate-100">
          Already have an account?{' '}
          {onNavigate ? (
            <button onClick={() => onNavigate('login')} className="text-blue-600 font-bold hover:underline">
              Sign In
            </button>
          ) : (
            <a href="/login" className="text-blue-600 font-bold hover:underline">
              Sign In
            </a>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
