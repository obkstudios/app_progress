import type { Profile } from "../types/database"

// Lectify has two roles: student (everyone) and contributor (approved by an
// admin flipping profiles.is_contributor = true in the database).
//
// IMPORTANT: checks in the frontend are UX only. They decide which buttons and
// pages to SHOW. Anyone can edit JavaScript in their own browser, so the real
// protection is Row Level Security in Supabase (see supabase/migrations/),
// which refuses recording uploads from non-contributors no matter what the
// UI does.

// --- Testing contributor mode -----------------------------------------------
// To preview the contributor screens without approving your account in the
// database, add this line to a file called `.env.local` next to package.json
// and restart `npm run dev`:
//
//     VITE_DEV_FORCE_CONTRIBUTOR=true
//
// It only works in development (`npm run dev`), never in a production build.
// The database still knows you're NOT a contributor, so uploads will be
// rejected until you run supabase/dev/make_contributor.sql for your email.
export const DEV_FORCE_CONTRIBUTOR =
  import.meta.env.DEV && import.meta.env.VITE_DEV_FORCE_CONTRIBUTOR === "true"

// Returns true if this profile may use contributor features.
export function isContributor(profile: Profile | null) {
  if (!profile) return false
  if (DEV_FORCE_CONTRIBUTOR) return true
  return profile.is_contributor === true
}

// True when the contributor screens are only visible because of test mode.
export function isTestModeContributor(profile: Profile | null) {
  return DEV_FORCE_CONTRIBUTOR && profile?.is_contributor !== true
}
