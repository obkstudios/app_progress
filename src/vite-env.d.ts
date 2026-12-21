// Tells TypeScript which environment variables exist (see .env.example).
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_ANON_KEY: string
  readonly VITE_DEV_FORCE_CONTRIBUTOR?: string
  readonly VITE_USE_MOCK_TOPICS?: string
}
