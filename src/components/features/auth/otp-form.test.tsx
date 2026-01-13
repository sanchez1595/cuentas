import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { OTPForm } from './otp-form'

// Mock sonner
const mockToastSuccess = vi.fn()
const mockToastError = vi.fn()
vi.mock('sonner', () => ({
  toast: {
    success: (...args: unknown[]) => mockToastSuccess(...args),
    error: (...args: unknown[]) => mockToastError(...args),
  },
}))

// Mock auth config
vi.mock('@/config/auth', () => ({
  authConfig: {
    otp: {
      enabled: true,
      length: 6,
      expirationMinutes: 5,
    },
    routes: {
      login: '/login',
    },
  },
}))

describe('OTPForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders OTP form correctly', () => {
    render(<OTPForm />)

    expect(screen.getByRole('heading', { name: /verifica tu cuenta/i })).toBeInTheDocument()
    expect(screen.getByText(/ingresa el código de 6 dígitos/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /verificar código/i })).toBeInTheDocument()
  })

  it('displays custom email when provided', () => {
    render(<OTPForm email="custom@test.com" />)

    expect(screen.getByText('custom@test.com')).toBeInTheDocument()
  })

  it('displays default email when not provided', () => {
    render(<OTPForm />)

    expect(screen.getByText('tu@email.com')).toBeInTheDocument()
  })

  it('shows countdown timer initially', () => {
    render(<OTPForm />)

    // 5 minutes = 5:00
    expect(screen.getByText(/el código expira en 5:00/i)).toBeInTheDocument()
  })

  it('countdown decreases over time', async () => {
    render(<OTPForm />)

    expect(screen.getByText(/el código expira en 5:00/i)).toBeInTheDocument()

    // Advance 1 second
    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(screen.getByText(/el código expira en 4:59/i)).toBeInTheDocument()

    // Advance 59 more seconds (1 minute total)
    act(() => {
      vi.advanceTimersByTime(59000)
    })

    expect(screen.getByText(/el código expira en 4:00/i)).toBeInTheDocument()
  })

  it('shows expired message when countdown reaches zero', async () => {
    render(<OTPForm />)

    // Advance 5 minutes
    act(() => {
      vi.advanceTimersByTime(5 * 60 * 1000)
    })

    expect(screen.getByText(/el código ha expirado/i)).toBeInTheDocument()
  })

  it('resend button is disabled while countdown is active', () => {
    render(<OTPForm />)

    const resendButton = screen.getByRole('button', { name: /reenviar en/i })
    expect(resendButton).toBeDisabled()
  })

  it('resend button is enabled when countdown expires', () => {
    render(<OTPForm />)

    // Advance past countdown
    act(() => {
      vi.advanceTimersByTime(5 * 60 * 1000)
    })

    const resendButton = screen.getByRole('button', { name: /reenviar código/i })
    expect(resendButton).toBeEnabled()
  })

  it('resets countdown when resend is clicked', () => {
    render(<OTPForm />)

    // Expire the countdown
    act(() => {
      vi.advanceTimersByTime(5 * 60 * 1000)
    })

    expect(screen.getByText(/el código ha expirado/i)).toBeInTheDocument()

    const resendButton = screen.getByRole('button', { name: /reenviar código/i })
    expect(resendButton).toBeEnabled()

    // Click the resend button
    act(() => {
      resendButton.click()
    })

    // Toast should be called
    expect(mockToastSuccess).toHaveBeenCalledWith('Código reenviado')

    // Countdown should reset - expiration message should be gone
    expect(screen.queryByText(/el código ha expirado/i)).not.toBeInTheDocument()
    expect(screen.getByText(/el código expira en/i)).toBeInTheDocument()
  })

  it('has link back to login', () => {
    render(<OTPForm />)

    const backLink = screen.getByRole('link', { name: /volver al inicio de sesión/i })
    expect(backLink).toHaveAttribute('href', '/login')
  })
})
