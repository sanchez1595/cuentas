import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import { LoginForm } from './login-form'

// Spanish messages for testing
const messages = {
  auth: {
    login: {
      title: 'Inicia sesion en tu cuenta',
      subtitle: 'Ingresa tu email para acceder a tu cuenta',
      email: 'Email',
      emailPlaceholder: 'tu@email.com',
      password: 'Contrasena',
      forgotPassword: 'Olvidaste tu contrasena?',
      submit: 'Iniciar sesion',
      submitting: 'Iniciando sesion...',
      noAccount: 'No tienes una cuenta?',
      signUp: 'Registrate',
      successMessage: 'Inicio de sesion exitoso',
      errorInvalidCredentials: 'Credenciales invalidas',
      errorGeneric: 'Error al iniciar sesion',
    },
  },
}

// Wrapper component with i18n provider
function TestWrapper({ children }: { children: React.ReactNode }) {
  return (
    <NextIntlClientProvider messages={messages} locale="es">
      {children}
    </NextIntlClientProvider>
  )
}

// Mock next/navigation
const mockPush = vi.fn()
const mockRefresh = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
}))

// Mock next-auth/react
const mockSignIn = vi.fn()
vi.mock('next-auth/react', () => ({
  signIn: (...args: unknown[]) => mockSignIn(...args),
}))

// Mock sonner
const mockToastSuccess = vi.fn()
const mockToastError = vi.fn()
vi.mock('sonner', () => ({
  toast: {
    success: (...args: unknown[]) => mockToastSuccess(...args),
    error: (...args: unknown[]) => mockToastError(...args),
  },
}))

// Helper to get the submit button (type="submit", not OAuth buttons)
function getSubmitButton() {
  const buttons = screen.getAllByRole('button')
  return buttons.find((btn) => btn.getAttribute('type') === 'submit')!
}

describe('LoginForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders login form correctly', () => {
    render(<LoginForm />, { wrapper: TestWrapper })

    expect(screen.getByRole('heading', { name: /inicia sesion/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/contrasena/i)).toBeInTheDocument()
    expect(getSubmitButton()).toBeInTheDocument()
    expect(screen.getByText(/olvidaste tu contrasena/i)).toBeInTheDocument()
    expect(screen.getByText(/registrate/i)).toBeInTheDocument()
  })

  it('shows validation errors for empty fields', async () => {
    const user = userEvent.setup()
    render(<LoginForm />, { wrapper: TestWrapper })

    await user.click(getSubmitButton())

    await waitFor(() => {
      expect(screen.getByText(/el email es requerido/i)).toBeInTheDocument()
    })
  })

  it('shows validation error for empty password', async () => {
    const user = userEvent.setup()
    render(<LoginForm />, { wrapper: TestWrapper })

    const emailInput = screen.getByLabelText(/email/i)
    await user.type(emailInput, 'test@example.com')

    await user.click(getSubmitButton())

    await waitFor(() => {
      expect(screen.getByText(/la contrase.a es requerida/i)).toBeInTheDocument()
    })
  })

  it('submits form with valid data', async () => {
    mockSignIn.mockResolvedValueOnce({ error: null })
    const user = userEvent.setup()
    render(<LoginForm />, { wrapper: TestWrapper })

    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/contrasena/i)

    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'password123')

    await user.click(getSubmitButton())

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith('credentials', {
        email: 'test@example.com',
        password: 'password123',
        redirect: false,
      })
    })

    await waitFor(() => {
      expect(mockToastSuccess).toHaveBeenCalledWith('Inicio de sesion exitoso')
      expect(mockPush).toHaveBeenCalledWith('/dashboard')
      expect(mockRefresh).toHaveBeenCalled()
    })
  })

  it('shows error toast on invalid credentials', async () => {
    mockSignIn.mockResolvedValueOnce({ error: 'CredentialsSignin' })
    const user = userEvent.setup()
    render(<LoginForm />, { wrapper: TestWrapper })

    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/contrasena/i)

    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'wrongpassword')

    await user.click(getSubmitButton())

    await waitFor(() => {
      expect(mockToastError).toHaveBeenCalledWith('Credenciales invalidas')
    })

    expect(mockPush).not.toHaveBeenCalled()
  })

  it('shows error toast on exception', async () => {
    mockSignIn.mockRejectedValueOnce(new Error('Network error'))
    const user = userEvent.setup()
    render(<LoginForm />, { wrapper: TestWrapper })

    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/contrasena/i)

    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'password123')

    await user.click(getSubmitButton())

    await waitFor(() => {
      expect(mockToastError).toHaveBeenCalledWith('Error al iniciar sesion')
    })
  })

  it('disables submit button while submitting', async () => {
    mockSignIn.mockImplementation(() => new Promise((resolve) => setTimeout(resolve, 100)))
    const user = userEvent.setup()
    render(<LoginForm />, { wrapper: TestWrapper })

    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/contrasena/i)

    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'password123')

    await user.click(getSubmitButton())

    await waitFor(() => {
      expect(getSubmitButton()).toBeDisabled()
      expect(getSubmitButton()).toHaveTextContent(/iniciando sesion/i)
    })
  })
})
