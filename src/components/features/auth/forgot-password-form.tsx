'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { forgotPasswordSchema, type ForgotPasswordFormData } from '@/lib/validations/auth';
import { authConfig } from '@/config/auth';

export function ForgotPasswordForm() {
  const [isEmailSent, setIsEmailSent] = useState(false);

  const form = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const isSubmitting = form.formState.isSubmitting;

  async function onSubmit(_data: ForgotPasswordFormData) {
    try {
      // TODO: Implement actual password reset logic
      // await sendPasswordResetEmail(data.email);
      setIsEmailSent(true);
      toast.success('Instrucciones enviadas a tu email');
    } catch {
      toast.error('Error al enviar las instrucciones');
    }
  }

  if (isEmailSent) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-2xl font-bold">Revisa tu email</h1>
          <p className="text-muted-foreground text-balance text-sm">
            Hemos enviado instrucciones para restablecer tu contraseña a{' '}
            <span className="font-medium text-foreground">{form.getValues('email')}</span>
          </p>
        </div>

        <Button variant="outline" onClick={() => setIsEmailSent(false)} className="w-full">
          Enviar de nuevo
        </Button>

        <div className="text-center text-sm">
          <Link href={authConfig.routes.login} className="underline underline-offset-4">
            ← Volver al inicio de sesión
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold">Recupera tu cuenta</h1>
        <p className="text-muted-foreground text-balance text-sm">
          Ingresa tu email y te enviaremos un enlace para restablecer tu contraseña
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="tu@email.com" autoComplete="email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Enviando...' : 'Enviar instrucciones'}
          </Button>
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
