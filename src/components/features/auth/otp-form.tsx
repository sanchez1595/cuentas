'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { otpSchema, type OTPFormData } from '@/lib/validations/auth';
import { authConfig } from '@/config/auth';

interface OTPFormProps {
  email?: string;
}

export function OTPForm({ email = 'tu@email.com' }: OTPFormProps) {
  const [countdown, setCountdown] = useState(authConfig.otp.expirationMinutes * 60);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const canResend = countdown <= 0;

  const form = useForm<OTPFormData>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      code: '',
    },
  });

  const isSubmitting = form.formState.isSubmitting;

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    timerRef.current = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [countdown]);

  function formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  async function onSubmit(_data: OTPFormData) {
    try {
      // TODO: Implement actual OTP verification logic
      toast.success('Código verificado correctamente');
    } catch {
      toast.error('Código inválido o expirado');
    }
  }

  async function handleResendCode() {
    try {
      // TODO: Implement resend logic
      toast.success('Código reenviado');
      setCountdown(authConfig.otp.expirationMinutes * 60);
    } catch {
      toast.error('Error al reenviar el código');
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold">Verifica tu cuenta</h1>
        <p className="text-muted-foreground text-balance text-sm">
          Ingresa el código de {authConfig.otp.length} dígitos enviado a{' '}
          <span className="font-medium text-foreground">{email}</span>
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6">
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem className="flex flex-col items-center">
                <FormControl>
                  <InputOTP
                    maxLength={authConfig.otp.length}
                    value={field.value}
                    onChange={field.onChange}
                  >
                    <InputOTPGroup>
                      {Array.from({ length: authConfig.otp.length }).map((_, index) => (
                        <InputOTPSlot key={index} index={index} />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="text-center text-sm text-muted-foreground">
            {countdown > 0 ? (
              <p>El código expira en {formatTime(countdown)}</p>
            ) : (
              <p>El código ha expirado</p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Verificando...' : 'Verificar código'}
          </Button>

          <div className="text-center text-sm">
            <Button
              type="button"
              variant="link"
              onClick={handleResendCode}
              disabled={!canResend}
              className="p-0 h-auto"
            >
              {canResend ? 'Reenviar código' : `Reenviar en ${formatTime(countdown)}`}
            </Button>
          </div>
        </form>
      </Form>

      <div className="text-center text-sm">
        <Link href={authConfig.routes.login} className="underline underline-offset-4">
          ← Volver al inicio de sesión
        </Link>
      </div>
    </div>
  );
}
