import type { Metadata } from 'next'

import { requireArtist } from '@/lib/auth'

import AccountSettings from './_components/AccountSettings'

export const metadata: Metadata = {
   title: 'Cuenta - Needle.tat'
}

export default async function AccountSettingsPage() {
   const artist = await requireArtist()

   return <AccountSettings email={artist.email ?? 'Sin email'} />
}
