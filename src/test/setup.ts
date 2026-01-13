import '@testing-library/jest-dom';

// Mock ResizeObserver for components that use it (e.g., input-otp)
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};
