import { describe, it, expect } from 'vitest'
import {
  loginSchema,
  signupSchema,
  otpSchema,
  forgotPasswordSchema,
} from './auth'

describe('loginSchema', () => {
  it('validates correct data', () => {
    const result = loginSchema.safeParse({
      email: 'test@example.com',
      password: 'password123',
    })
    expect(result.success).toBe(true)
  })

  it('rejects empty email', () => {
    const result = loginSchema.safeParse({
      email: '',
      password: 'password123',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('El email es requerido')
    }
  })

  it('rejects invalid email format', () => {
    const result = loginSchema.safeParse({
      email: 'invalid-email',
      password: 'password123',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Email inválido')
    }
  })

  it('rejects empty password', () => {
    const result = loginSchema.safeParse({
      email: 'test@example.com',
      password: '',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('La contraseña es requerida')
    }
  })
})

describe('signupSchema', () => {
  const validData = {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    confirmPassword: 'password123',
    acceptTerms: true,
  }

  it('validates correct data', () => {
    const result = signupSchema.safeParse(validData)
    expect(result.success).toBe(true)
  })

  it('rejects empty name', () => {
    const result = signupSchema.safeParse({ ...validData, name: '' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('El nombre es requerido')
    }
  })

  it('rejects name shorter than 2 characters', () => {
    const result = signupSchema.safeParse({ ...validData, name: 'J' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('El nombre debe tener al menos 2 caracteres')
    }
  })

  it('rejects invalid email', () => {
    const result = signupSchema.safeParse({ ...validData, email: 'invalid' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Email inválido')
    }
  })

  it('rejects password shorter than 8 characters', () => {
    const result = signupSchema.safeParse({
      ...validData,
      password: '1234567',
      confirmPassword: '1234567',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('La contraseña debe tener al menos 8 caracteres')
    }
  })

  it('rejects mismatched passwords', () => {
    const result = signupSchema.safeParse({
      ...validData,
      password: 'password123',
      confirmPassword: 'different123',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Las contraseñas no coinciden')
    }
  })

  it('rejects when terms not accepted', () => {
    const result = signupSchema.safeParse({ ...validData, acceptTerms: false })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Debes aceptar los términos y condiciones')
    }
  })
})

describe('otpSchema', () => {
  it('validates correct 6-digit code', () => {
    const result = otpSchema.safeParse({ code: '123456' })
    expect(result.success).toBe(true)
  })

  it('rejects code shorter than 6 digits', () => {
    const result = otpSchema.safeParse({ code: '12345' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('El código debe tener 6 dígitos')
    }
  })

  it('rejects code longer than 6 digits', () => {
    const result = otpSchema.safeParse({ code: '1234567' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('El código debe tener 6 dígitos')
    }
  })

  it('rejects non-numeric characters', () => {
    const result = otpSchema.safeParse({ code: '12345a' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('El código solo debe contener números')
    }
  })
})

describe('forgotPasswordSchema', () => {
  it('validates correct email', () => {
    const result = forgotPasswordSchema.safeParse({ email: 'test@example.com' })
    expect(result.success).toBe(true)
  })

  it('rejects empty email', () => {
    const result = forgotPasswordSchema.safeParse({ email: '' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('El email es requerido')
    }
  })

  it('rejects invalid email format', () => {
    const result = forgotPasswordSchema.safeParse({ email: 'invalid' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Email inválido')
    }
  })
})
