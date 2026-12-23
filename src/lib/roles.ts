import type { ArtistAccountStatus, ArtistRole } from '@/domain/artist/Artist'

export function isArtistRole(role: unknown): role is ArtistRole {
   return role === 'artist' || role === 'owner'
}

export function getAccountStatus(metadata: Record<string, unknown> | undefined): ArtistAccountStatus {
   return metadata?.account_status === 'banned' ? 'banned' : 'active'
}

export function hasAppAccess(role: unknown, status: ArtistAccountStatus): boolean {
   return isArtistRole(role) && status === 'active'
}
