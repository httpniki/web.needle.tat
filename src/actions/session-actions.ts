'use server'

import { cookies } from 'next/headers'

import { Currency, SessionStatus, TattooSessionObject } from '@/domain/TattooSession'
import { requireArtist } from '@/lib/auth'
import { getAccountStatus, hasAppAccess, isArtistRole } from '@/lib/roles'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

import ServerActionException from '../utils/exceptions/action-exception'

interface NewSession {
   projectId: number
   artist_id: string
   starts_at: Date
   ends_at: Date
   observations?: string
   booking_fee?: number
   price: number
   currency: 'EUR' | 'USD' | 'ARS'
   canceled?: boolean
}

interface SessionModel {
   id: number
   project_id: string
   artist_id: string
   starts_at: Date
   ends_at: Date
   observations: string
   booking_fee: number
   status: SessionStatus
   canceled: boolean
   price: number
   currency: Currency
   created_at: string
}

export async function createSession(newSession: NewSession): Promise<TattooSessionObject> {
   const currentArtist = await requireArtist()

   if (!newSession.artist_id) {
      const err = new ServerActionException('La sesión debe tener un tatuador asociado')
      err.name = 'invalid_artist'
      throw err
   }

   if (currentArtist.app_metadata.role !== 'owner' && newSession.artist_id !== currentArtist.id) {
      const err = new ServerActionException('Solo podés asignar sesiones a tu propio usuario')
      err.name = 'forbidden'
      throw err
   }

   await assertAssignableArtist(newSession.artist_id)

   const db = createClient(await cookies())

   if (newSession.starts_at instanceof Date && isNaN(newSession.starts_at.getTime())) {
      const err = new Error('Fecha de inicio inválida')
      err.name = 'invalid_date'
      throw err
   }

   if (newSession.ends_at instanceof Date && isNaN(newSession.ends_at.getTime())) {
      const err = new Error('Hora final inválida')
      err.name = 'invalid_date'
      throw err
   }

   const conflicts = await hasSessionConflict(newSession.starts_at, newSession.ends_at, newSession.artist_id)

   if (conflicts.length > 0) {
      const err = new ServerActionException('La hora seleccionada ya contiene una sesión pendiente')
      err.name = 'session_time_conflict'
      throw err
   }

   const result = await db
      .from('sessions')
      .insert({
         project_id: newSession.projectId,
         artist_id: newSession.artist_id,
         starts_at: newSession.starts_at,
         ends_at: newSession.ends_at,
         observations: newSession.observations,
         price: newSession.price,
         currency: newSession.currency,
         booking_fee: newSession.booking_fee,
         canceled: newSession.canceled ?? false
      })
      .select<string, SessionModel>('*')
      .single()

   if (result.error || !result.data) {
      const err = new Error('Error inesperado al crear la sesión')
      err.name = 'unexpected_error'
      throw err
   }

   return {
      id: result.data.id,
      artist_id: result.data.artist_id,
      starts_at: result.data.starts_at,
      ends_at: result.data.ends_at,
      observations: result.data.observations,
      status: result.data.status,
      canceled: result.data.canceled,
      booking_fee: result.data.booking_fee,
      price: result.data.price,
      currency: result.data.currency
   }
}

export async function hasSessionConflict(startsAt: Date, endsAt: Date, artistId: string, excludeSessionId?: string): Promise<TattooSessionObject[]> {
   await requireArtist()

   if (!artistId) {
      const err = new ServerActionException('La sesión debe tener un tatuador asociado')
      err.name = 'invalid_artist'
      throw err
   }

   const db = createAdminClient()

   if (isNaN(startsAt.getTime()) || isNaN(endsAt.getTime())) {
      const err = new ServerActionException('Fechas de sesión inválidas para la validación')
      err.name = 'invalid_date'
      throw err
   }

   let query = db
      .from('sessions')
      .select('*')
      .eq('artist_id', artistId)
      .lt('starts_at', endsAt.toISOString()) // El inicio existente debe ser menor al nuevo fin
      .gt('ends_at', startsAt.toISOString()) // El fin existente debe ser mayor al nuevo inicio

   if (excludeSessionId) query = query.neq('id', excludeSessionId)

   const { data, error } = await query.limit(1)

   if (error) {
      const err = new ServerActionException('Error inesperado al validar la disponibilidad del horario')
      err.name = 'unexpected_error'
      throw err
   }

   return data.map((session) => ({
      id: session.id,
      artist_id: session.artist_id,
      starts_at: session.starts_at,
      ends_at: session.ends_at,
      booking_fee: session.booking_fee,
      observations: session.observations,
      status: session.status,
      canceled: session.canceled,
      price: session.price,
      currency: session.currency
   }))
}

export default async function findSessionById(id: string): Promise<TattooSessionObject> {
   await requireArtist()

   const db = createClient(await cookies())

   const { data, error } = await db
      .rpc('get_session_by_id', { s_id: id })
      .overrideTypes<SessionModel[]>()

   if (error || !data || 'Error' in data) {
      const exception = new ServerActionException('Error inesperado al buscar la sesión')
      exception.name = 'unexpected_error'
      throw exception
   }

   if (!data || data.length === 0) {
      const exception = new ServerActionException('Sesión no encontrada')
      exception.name = 'session_not_found'
      throw exception
   }

   const session = data[0]

   return {
      id: session.id,
      artist_id: session.artist_id,
      starts_at: session.starts_at,
      ends_at: session.ends_at,
      observations: session.observations,
      status: session.status,
      canceled: session.canceled,
      price: session.price,
      booking_fee: session.booking_fee,
      currency: session.currency
   }
}

export async function findSessionsByProjectId(projectId: number): Promise<TattooSessionObject[]> {
   await requireArtist()

   const db = createClient(await cookies())

   const { data, error } = await db
      .rpc('get_sessions_by_project_id', { p_id: projectId })
      .overrideTypes<SessionModel[]>()

   if (error || !data || 'Error' in data) {
      const exception = new ServerActionException('Error inesperado al buscar las sesiones')
      exception.name = 'unexpected_error'
      throw exception
   }

   return data.map((session) => ({
      id: session.id,
      artist_id: session.artist_id,
      starts_at: session.starts_at,
      ends_at: session.ends_at,
      observations: session.observations,
      status: session.status,
      canceled: session.canceled,
      price: session.price,
      booking_fee: session.booking_fee,
      currency: session.currency
   }))
}

export async function updateSession(session: TattooSessionObject): Promise<TattooSessionObject> {
   const currentArtist = await requireArtist()
   console.log(session)

   if (!session.artist_id) {
      const err = new ServerActionException('La sesión debe tener un tatuador asociado')
      err.name = 'invalid_artist'
      throw err
   }

   const currentSession = await findSessionById(String(session.id))

   if (currentArtist.app_metadata.role !== 'owner' && session.artist_id !== currentArtist.id) {
      const err = new ServerActionException('Solo podés asignar sesiones a tu propio usuario')
      err.name = 'forbidden'
      throw err
   }

   if (session.artist_id !== currentSession.artist_id) {
      await assertAssignableArtist(session.artist_id)
   }

   const db = createClient(await cookies())
   const { id, ...payload } = session

   const startsAt = new Date(session.starts_at)
   const endsAt = new Date(session.ends_at)

   if (isNaN(startsAt.getTime())) {
      const err = new ServerActionException('Fecha de inicio inválida')
      err.name = 'invalid_date'
      throw err
   }

   if (isNaN(endsAt.getTime())) {
      const err = new ServerActionException('Hora final inválida')
      err.name = 'invalid_date'
      throw err
   }

   if (Object.keys(payload).length === 0) {
      const err = new ServerActionException('No se detectaron cambios con respecto al estado actual de la sesión')
      err.name = 'no_changes'
      throw err
   }

   const conflicts = await hasSessionConflict(
      startsAt,
      endsAt,
      session.artist_id,
      String(id)
   )

   if (conflicts.length > 0) {
      const err = new ServerActionException('El horario seleccionado ya está ocupado')
      err.name = 'session_time_conflict'
      throw err
   }

   const { data, error } = await db
      .from('sessions')
      .update(payload)
      .eq('id', id)
      .select<string, SessionModel>('*')
      .single()

   if (error || !data) {
      console.log(error, data)
      const err = new ServerActionException('Error inesperado al actualizar la sesión')
      err.name = 'unexpected_error'
      throw err
   }

   return {
      id: data.id,
      artist_id: data.artist_id,
      starts_at: data.starts_at,
      ends_at: data.ends_at,
      observations: data.observations,
      status: data.status,
      canceled: data.canceled,
      booking_fee: data.booking_fee,
      price: data.price,
      currency: data.currency
   }
}

export async function deleteSession(id: TattooSessionObject['id']): Promise<void> {
   await requireArtist()

   const db = createClient(await cookies())

   const { data: sessionData, error: sessionError } = await db
      .rpc('get_session_by_id', { s_id: id })
      .overrideTypes<SessionModel[]>()

   if (sessionError || !sessionData || 'Error' in sessionData) {
      const exception = new ServerActionException('Error inesperado al buscar la sesión')
      exception.name = 'unexpected_error'
      throw exception
   }

   if (!sessionData || sessionData.length === 0) {
      const exception = new ServerActionException('Sesión no encontrada')
      exception.name = 'session_not_found'
      throw exception
   }

   const { count: projectSessionCount, error: projectSessionError } = await createAdminClient()
      .from('sessions')
      .select('id', { count: 'exact', head: true })
      .eq('project_id', Number(sessionData[0].project_id))

   if (projectSessionError) {
      const err = new ServerActionException('Error inesperado al validar las sesiones del proyecto')
      err.name = 'unexpected_error'
      throw err
   }

   if ((projectSessionCount ?? 0) <= 1) {
      const err = new ServerActionException('No se puede eliminar la única sesión del proyecto')
      err.name = 'cannot_delete_last_session'
      throw err
   }

   const { error } = await db
      .from('sessions')
      .delete()
      .eq('id', id)

   if (error) {
      const err = new ServerActionException('Error inesperado al eliminar la sesión')
      err.name = 'unexpected_error'
      throw err
   }
}

async function assertAssignableArtist(artistId: string): Promise<void> {
   const admin = createAdminClient()
   const { data, error } = await admin.auth.admin.getUserById(artistId)

   if (error || !data.user || !isArtistRole(data.user.app_metadata.role)) {
      const err = new ServerActionException('El tatuador seleccionado no es válido')
      err.name = 'invalid_artist'
      throw err
   }

   const status = getAccountStatus(data.user.app_metadata)

   if (!hasAppAccess(data.user.app_metadata.role, status)) {
      const err = new ServerActionException('No se puede asignar una sesión a un artista suspendido')
      err.name = 'artist_banned'
      throw err
   }
}
