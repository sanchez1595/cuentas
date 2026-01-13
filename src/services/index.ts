// API services barrel export
// Add new services here as they are created

// Example service (use as a template for new services)
export {
  // Types
  type Example,
  type CreateExampleInput,
  type UpdateExampleInput,
  type ExampleFilters,
  // Query keys
  exampleKeys,
  // Query hooks
  useExamples,
  useExample,
  // Mutation hooks
  useCreateExample,
  useUpdateExample,
  useDeleteExample,
  // Prefetch functions
  prefetchExamples,
  prefetchExample,
  // Service object
  exampleService,
} from './example-service';
