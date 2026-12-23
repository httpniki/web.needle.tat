import type { User } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'

import { getAccountStatus, hasAppAccess, isArtistRole } from '@/lib/roles'
import { createClient } from '@/lib/supabase/server'

const getAuthUser = cache(async (): Promise<User | null> => {
   const supabase = createClient(await cookies())
   const { data: { user }, error } = await supabase.auth.getUser()

   if (error || !user) return null

   return user
})

export const getCurrentArtist = cache(async (): Promise<User | null> => {
   const user = await getAuthUser()

   if (!user) return null
   if (!hasAppAccess(user.app_metadata.role, getAccountStatus(user.app_metadata))) return null

   return user
})

export async function requireArtist(): Promise<User> {
   const artist = await getCurrentArtist()

   if (!artist) {
      const user = await getAuthUser()
      const isBanned = user !== null
         && isArtistRole(user.app_metadata.role)
         && getAccountStatus(user.app_metadata) === 'banned'

      if (isBanned) redirect('/login?error=banned')

      redirect('/login')
   }

   return artist
}
