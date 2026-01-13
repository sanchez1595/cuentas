# Next.js Enterprise Template

A production-ready Next.js 16 template with TypeScript, shadcn/ui, NextAuth.js v5, TanStack Query, and comprehensive tooling for building modern web applications.

## Features

- **Next.js 16** - Latest App Router with React 19
- **TypeScript** - Full type safety throughout
- **shadcn/ui** - Beautiful, accessible UI components
- **NextAuth.js v5** - Authentication with Google & GitHub OAuth
- **TanStack Query** - Data fetching and caching
- **next-themes** - Dark mode support
- **next-intl** - Internationalization (ES, EN, PT)
- **Zod** - Schema validation
- **React Hook Form** - Form handling
- **Sonner** - Toast notifications
- **Tailwind CSS v4** - Utility-first styling
- **Vitest** - Unit testing
- **ESLint + Prettier** - Code quality

## Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd marketing_hub
npm install
```

### 2. Environment Setup

```bash
cp .env.example .env.local
```

Edit `.env.local` with your values:

```env
# Required
AUTH_SECRET=your-secret-here  # Generate: openssl rand -base64 32
DATABASE_URL=postgresql://...

# OAuth (optional)
AUTH_GOOGLE_ID=...
AUTH_GOOGLE_SECRET=...
AUTH_GITHUB_ID=...
AUTH_GITHUB_SECRET=...
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (protected)/        # Authenticated routes
│   ├── api/                # API routes
│   ├── login/              # Auth pages
│   ├── signup/
│   ├── forgot-password/
│   └── verify/
├── components/
│   ├── features/           # Feature-specific components
│   │   └── auth/           # Authentication forms
│   ├── layout/             # Layout components (sidebar, nav)
│   ├── providers/          # Context providers
│   └── ui/                 # shadcn/ui components
├── config/                 # Configuration files
│   ├── auth.ts             # Auth routes & options
│   ├── navigation.ts       # Sidebar navigation
│   └── site.ts             # Site metadata
├── hooks/                  # Custom React hooks
├── i18n/                   # Internationalization
│   ├── config.ts           # Locales configuration
│   ├── request.ts          # Server-side locale detection
│   └── messages/           # Translation files
├── lib/                    # Utility functions
│   ├── actions/            # Server actions
│   ├── api-client.ts       # API client with interceptors
│   ├── seo.ts              # SEO utilities
│   ├── utils.ts            # General utilities
│   └── validations/        # Zod schemas
├── services/               # API services with TanStack Query
├── stores/                 # State management
└── types/                  # TypeScript types
```

## Authentication

The template uses NextAuth.js v5 with:

- **Credentials** - Email/password login
- **Google OAuth** - Social login
- **GitHub OAuth** - Social login

### Protected Routes

Routes under `(protected)/` require authentication. The middleware redirects unauthenticated users to `/login`.

### Adding OAuth Providers

1. Get credentials from the provider
2. Add to `.env.local`:
   ```env
   AUTH_GOOGLE_ID=your-client-id
   AUTH_GOOGLE_SECRET=your-client-secret
   ```
3. Callback URL: `{your-domain}/api/auth/callback/google`

## Internationalization (i18n)

Supports Spanish (default), English, and Portuguese.

### Using Translations

```tsx
'use client';
import { useTranslations } from 'next-intl';

export function MyComponent() {
  const t = useTranslations('common');
  return <h1>{t('loading')}</h1>;
}
```

### Adding a Language

1. Create `src/i18n/messages/{locale}.json`
2. Add locale to `src/i18n/config.ts`

## API Client & Data Fetching

### Using the API Client

```typescript
import { apiClient } from '@/lib/api-client';

// GET request
const data = await apiClient.get<User[]>('/users');

// POST request
const user = await apiClient.post<User>('/users', { name: 'John' });
```

### TanStack Query Hooks

```typescript
import { useExamples, useCreateExample } from '@/services';

function MyComponent() {
  const { data, isLoading } = useExamples({ page: 1 });
  const createMutation = useCreateExample();

  const handleCreate = () => {
    createMutation.mutate({ title: 'New Item' });
  };
}
```

### Creating a New Service

Copy `src/services/example-service.ts` as a template:

1. Define types for your entity
2. Create query key factory
3. Create API functions
4. Create query/mutation hooks
5. Export from `src/services/index.ts`

## Dark Mode

Toggle is in the user menu (sidebar footer). Uses `next-themes` with class strategy.

### Using Theme in Components

```tsx
import { useTheme } from 'next-themes';

function MyComponent() {
  const { theme, setTheme } = useTheme();
  return <button onClick={() => setTheme('dark')}>Dark Mode</button>;
}
```

## SEO

### Page Metadata

```typescript
import { generateMetadata } from '@/lib/seo';

export const metadata = generateMetadata({
  title: 'Dashboard',
  description: 'View your analytics',
});
```

### JSON-LD Structured Data

```tsx
import { generateOrganizationSchema } from '@/lib/seo';

<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: JSON.stringify(generateOrganizationSchema()),
  }}
/>;
```

## Testing

```bash
# Run tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Scripts

| Script              | Description                    |
| ------------------- | ------------------------------ |
| `npm run dev`       | Start development server       |
| `npm run build`     | Build for production           |
| `npm run start`     | Start production server        |
| `npm run lint`      | Run ESLint                     |
| `npm run format`    | Format code with Prettier      |
| `npm run test`      | Run tests                      |
| `npm run test:run`  | Run tests once                 |
| `npm run type-check`| Run TypeScript compiler check  |

## Adding UI Components

```bash
# Add a shadcn/ui component
npx shadcn@latest add button
npx shadcn@latest add dialog
npx shadcn@latest add table
```

## Environment Variables

See `.env.example` for all available variables:

| Variable                | Description                    | Required |
| ----------------------- | ------------------------------ | -------- |
| `AUTH_SECRET`           | NextAuth secret key            | Yes      |
| `DATABASE_URL`          | PostgreSQL connection string   | Yes      |
| `NEXT_PUBLIC_APP_URL`   | Application URL                | No       |
| `AUTH_GOOGLE_ID`        | Google OAuth client ID         | No       |
| `AUTH_GOOGLE_SECRET`    | Google OAuth secret            | No       |
| `AUTH_GITHUB_ID`        | GitHub OAuth client ID         | No       |
| `AUTH_GITHUB_SECRET`    | GitHub OAuth secret            | No       |

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import in Vercel
3. Add environment variables
4. Deploy

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
CMD ["npm", "start"]
```

## License

MIT
