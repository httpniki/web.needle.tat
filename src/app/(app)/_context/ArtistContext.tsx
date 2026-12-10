'use client'

import type { User } from '@supabase/supabase-js'
import { createContext, useContext, useState } from 'react'

type ArtistContextValue = {
   artist: User | null
   setArtist: (artist: User | null) => void
}

const ArtistContext = createContext<ArtistContextValue | null>(null)

interface Props {
   children: React.ReactNode
   artist: User | null
}

export default function ArtistProvider(props: Props) {
   const [artist, setArtist] = useState<User | null>(props.artist)

   return (
      <ArtistContext.Provider value={{ artist, setArtist }}>
         {props.children}
      </ArtistContext.Provider>
   )
}

export function useArtist() {
   const context = useContext(ArtistContext)

   if (!context) throw new Error('ArtistContext not found')

      return context.artist
}
