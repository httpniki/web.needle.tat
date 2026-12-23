'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import { requireArtist } from '@/lib/auth'
import { getAccountStatus, hasAppAccess, isArtistRole } from '@/lib/roles'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

export interface LoginState {
   error?: string
}

export interface SetPasswordState {
   error?: string
}

export interface ChangePasswordState {
   error?: string
   success?: boolean
}

export async function login(_previousState: LoginState, formData: FormData): Promise<LoginState> {
   const email = String(formData.get('email') ?? '').trim()
   const password = String(formData.get('password') ?? '')

   if (!email || !password) {
      return { error: 'Ingresá tu email y contraseña.' }
   }

   const supabase = createClient(await cookies())
   const { data, error } = await supabase.auth.signInWithPassword({ email, password })

   if (error || !data.user) {
      if (error?.code === 'user_banned' || error?.message.toLowerCase().includes('banned') === true) {
         return { error: 'Tu cuenta está suspendida y no tiene acceso a la aplicación.' }
      }

      return { error: 'Email o contraseña incorrectos.' }
   }

   const status = getAccountStatus(data.user.app_metadata)

   if (!hasAppAccess(data.user.app_metadata.role, status)) {
      await supabase.auth.signOut()

      if (isArtistRole(data.user.app_metadata.role) && status === 'banned') {
         return { error: 'Tu cuenta está suspendida y no tiene acceso a la aplicación.' }
      }

      return { error: 'Esta cuenta no tiene acceso a la aplicación.' }
   }

   redirect('/')
}

export async function setPassword(_previousState: SetPasswordState, formData: FormData): Promise<SetPasswordState> {
   const artist = await requireArtist()

   const password = String(formData.get('password') ?? '')
   const confirmation = String(formData.get('confirmation') ?? '')

   if (password.length < 6) {
      return { error: 'La contraseña debe tener al menos 6 caracteres.' }
   }

   if (password !== confirmation) {
      return { error: 'Las contraseñas no coinciden.' }
   }

   const supabase = createClient(await cookies())
   const { error } = await supabase.auth.updateUser({ password })

   if (error) {
      return { error: 'No se pudo actualizar la contraseña. Intentá de nuevo.' }
   }

   const admin = createAdminClient()

   const { error: metadataError } = await admin.auth.admin.updateUserById(artist.id, {
      app_metadata: {
         ...artist.app_metadata,
         password_set: true
      }
   })

   if (metadataError) {
      return { error: 'La contraseña se guardó, pero no se pudo completar la configuración. Intentá de nuevo.' }
   }

   redirect('/')
}

export async function changePassword(_previousState: ChangePasswordState, formData: FormData): Promise<ChangePasswordState> {
   const artist = await requireArtist()
   const email = artist.email?.trim()
   const currentPassword = String(formData.get('currentPassword') ?? '')
   const password = String(formData.get('password') ?? '')
   const confirmation = String(formData.get('confirmation') ?? '')

   if (!email)
      return { error: 'No se pudo obtener el email de tu cuenta.' }

   if (!currentPassword)
      return { error: 'Ingresá tu contraseña actual.' }

   if (password.length < 6)
      return { error: 'La nueva contraseña debe tener al menos 6 caracteres.' }

   if (password !== confirmation)
      return { error: 'Las contraseñas nuevas no coinciden.' }

   if (password === currentPassword)
      return { error: 'La nueva contraseña debe ser diferente a la actual.' }

   const supabase = createClient(await cookies())
   const { error: signInError } = await supabase.auth.signInWithPassword({ email, password: currentPassword })

   if (signInError)
      return { error: 'La contraseña actual es incorrecta.' }

   const { error } = await supabase.auth.updateUser({ password })

   if (error)
      return { error: 'No se pudo actualizar la contraseña. Intentá de nuevo.' }

   return { success: true }
}

export async function logout(): Promise<void> {
   const supabase = createClient(await cookies())
   await supabase.auth.signOut()

   redirect('/login')
}
