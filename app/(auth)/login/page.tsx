'use client';

import { useState } from 'react';

import {
  Button,
  Card,
  Checkbox,
  Description,
  FieldError,
  Input,
  Label,
  Link,
  TextField,
} from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';

import {
  loginSchema,
  type LoginFormValues,
} from '@/lib/validators/auth.validator';
import { useLogin } from '@/lib/hooks/useLogin.hook';
import { UIButton } from '@/components/ui/Button';
import Logo from '@/components/Logo';

/**
 * Sign-in form.
 *
 * Validation is react-hook-form + zod; fields are HeroUI primitives; the
 * mutation lives in `useLogin` so this component only owns presentation and
 * navigation. Colours come from the theme tokens, so light and dark both work.
 */
export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState('');
  const login = useLogin();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
    defaultValues: { username: '', password: '', remember: false },
  });

  const onSubmit = handleSubmit((values) => {
    login.mutate(values, {
      onSuccess: () => router.push('/profile'),
    });
  });

  const errorMessage =
    login.error instanceof Error ? login.error.message : notice;

  return (
    <section className="flex w-full max-w-md flex-col gap-8">
      <div className="flex justify-center">
        <Logo />
      </div>

      <Card className="border border-border bg-background p-7 shadow-xl sm:p-9">
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-primary">Welcome back</p>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Sign in to your account
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Pick up where you left off. Your workspace is waiting.
          </p>
        </div>

        <Button
          type="button"
          variant="secondary"
          className="h-11 w-full border border-border"
          onPress={() => setNotice('Google sign-in is ready to be connected.')}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-4.5 w-4.5"
            aria-hidden="true"
          >
            <path
              fill="#4285F4"
              d="M21.35 12.23c0-.72-.06-1.42-.18-2.09H12v3.96h5.24a4.48 4.48 0 0 1-1.94 2.94v2.45h3.14c1.84-1.69 2.91-4.18 2.91-7.26Z"
            />
            <path
              fill="#34A853"
              d="M12 21.75c2.63 0 4.84-.87 6.45-2.36l-3.14-2.45c-.87.58-1.98.93-3.31.93-2.54 0-4.7-1.71-5.48-4.01H3.28v2.53A9.75 9.75 0 0 0 12 21.75Z"
            />
            <path
              fill="#FBBC05"
              d="M6.52 13.86a5.86 5.86 0 0 1 0-3.72V7.61H3.28a9.75 9.75 0 0 0 0 8.78l3.24-2.53Z"
            />
            <path
              fill="#EA4335"
              d="M12 6.13c1.43 0 2.71.49 3.72 1.48l2.79-2.79C16.84 3.21 14.63 2.25 12 2.25a9.75 9.75 0 0 0-8.72 5.36l3.24-2.53Z"
            />
          </svg>
          Continue with Google
        </Button>

        <div className="my-6 flex items-center gap-4 text-[11px] font-medium tracking-[0.16em] text-muted uppercase">
          <span className="h-px flex-1 bg-border" />
          or continue with email
          <span className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <TextField
            name="username"
            isInvalid={Boolean(errors.username)}
            fullWidth
          >
            <Label htmlFor="username">Username</Label>
            <Input
              {...register('username')}
              id="username"
              type="text"
              autoComplete="username"
              placeholder="Enter your username"
            />
            <Description>Your account username.</Description>
            <FieldError>{errors.username?.message}</FieldError>
          </TextField>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-primary"
              >
                Forgot password?
              </Link>
            </div>

            <div className="relative">
              <TextField
                name="password"
                isInvalid={Boolean(errors.password)}
                fullWidth
              >
                <Input
                  {...register('password')}
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="pr-16"
                />
                <Description>At least 6 characters.</Description>
                <FieldError>{errors.password?.message}</FieldError>
              </TextField>

              <UIButton
                type="button"
                variant="ghost"
                size="sm"
                onPress={() => setShowPassword((visible) => !visible)}
                className="absolute top-1/2 right-1 -translate-y-1/2"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
                <span className="sr-only">
                  {showPassword ? 'Hide' : 'Show'}
                </span>
              </UIButton>
            </div>
          </div>

          <Controller
            name="remember"
            control={control}
            render={({ field }) => (
              <Checkbox
                isSelected={Boolean(field.value)}
                onChange={field.onChange}
                onBlur={field.onBlur}
                name="remember"
              >
                <Checkbox.Content>
                  <Checkbox.Control>
                    <Checkbox.Indicator />
                  </Checkbox.Control>
                  <span className="text-sm text-muted">
                    Remember me for 30 days
                  </span>
                </Checkbox.Content>
              </Checkbox>
            )}
          />

          <UIButton
            type="submit"
            loading={login.isPending}
            className="h-11 w-full bg-primary text-sm font-semibold text-primary-foreground"
          >
            Sign in
          </UIButton>

          {errorMessage ? (
            <p
              role="status"
              className="text-center text-xs leading-5 text-danger"
            >
              {errorMessage}
            </p>
          ) : null}
        </form>

        <p className="mt-7 text-center text-sm text-muted">
          Don’t have an account?{' '}
          <Link href="/signup" className="font-medium text-primary">
            Create one
          </Link>
        </p>
      </Card>

      <p className="text-center text-xs leading-5 text-muted">
        By continuing, you agree to our{' '}
        <Link href="/terms" className="font-medium text-foreground">
          Terms
        </Link>{' '}
        and{' '}
        <Link href="/privacy" className="font-medium text-foreground">
          Privacy Policy
        </Link>
        .
      </p>
    </section>
  );
}
