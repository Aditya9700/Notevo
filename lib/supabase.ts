// import { createClient as createSupabaseClient } from '@supabase/supabase-js'

// const supabaseUrl =
// 	process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.VITE_SUPABASE_URL
// const supabaseAnonKey =
// 	process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY

// if (!supabaseUrl || !supabaseAnonKey) {
// 	throw new Error(
// 		'Missing Supabase env vars. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env.local file.'
// 	)
// }

// export const createClient = () => createSupabaseClient(supabaseUrl, supabaseAnonKey)
// export const supabase = createClient()

// // Optional compatibility aliases:
// export const createClientInstance = () => supabase

// export const createServerClient = () => supabase

import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

let client: ReturnType<typeof createClientComponentClient> | null = null

export const createClient = () => {
  if (!client) {
    client = createClientComponentClient({
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
      supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    })
  }
  return client
}

export const createServerClient = createClient