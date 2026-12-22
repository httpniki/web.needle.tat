'use server'

import { cookies } from 'next/headers'

import { CustomerObject } from '@/domain/Customer'
import { requireArtist } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

import ActionException from '../utils/exceptions/action-exception'
import { getProjectsByCustomerId } from './project-actions'

interface NewCustomer {
   name: string
   username?: string
   phone_number: string
   email?: string
}

interface CustomerModel {
   id: number
   name: string
   email?: string
   username?: string
   phone_number: string
   created_at: string
   blacklist: boolean
}

export async function createCustomer(body: NewCustomer): Promise<CustomerObject> {
   await requireArtist()

   const cookieStore = await cookies()
   const db = createClient(cookieStore)

   const filters: string[] = []

   if (body.email) filters.push(`email.eq.${body.email}`)
   if (body.username) filters.push(`username.eq.${body.username}`)
   if (body.phone_number) filters.push(`phone_number.eq.${body.phone_number}`)
   if (body.name) filters.push(`name.eq.${body.name}`)

   if (filters.length > 0) {
      const result = await db
         .from('customers')
         .select('id, name, username, phone_number, email')
         .or(filters.join(','))

      if (result.error) {
         const err = new ActionException('Error inesperado al validar el cliente')
         err.name = 'unexpected_error'

         throw err
      }

      if (body.email && result.data.some((customer) => customer.email === body.email)) {
         const err = new ActionException('Ya existe un cliente con este email')
         err.name = 'customer_with_email_exists'
         err.data = { email: body.email }

         throw err
      }

      if (body.username && result.data.some((customer) => customer.username === body.username)) {
         const err = new ActionException('Ya existe un cliente con este nombre de usuario')
         err.name = 'customer_with_username_exists'
         err.data = { username: body.username }

         throw err
      }

      if (body.phone_number && result.data.some((customer) => customer.phone_number === body.phone_number)) {
         const err = new ActionException('Ya existe un cliente con este número de teléfono')
         err.name = 'customer_with_phone_number_exists'
         err.data = { phone_number: body.phone_number }
         throw err
      }

      if (body.name && result.data.some((customer) => customer.name === body.name)) {
         const err = new ActionException('Ya existe un cliente con este nombre')
         err.name = 'customer_with_name_exists'
         err.data = { name: body.name }
         throw err
      }
   }

   const results = await db
      .from('customers')
      .insert(body)
      .select<string, CustomerModel>('*')
      .single()

   if (results.error) {
      const err = new ActionException('Error inesperado al crear el cliente')
      err.name = 'unexpected_error'
      throw err
   }

   return {
      id: results.data.id,
      name: results.data.name,
      username: results.data.username,
      phone_number: results.data.phone_number,
      email: results.data.email,
      tattooProjects: [],
      blacklist: results.data.blacklist,
      created_at: new Date(results.data.created_at)
   }
}

export async function findCustomers(q: string): Promise<CustomerObject[]> {
   const db = createClient(await cookies())

   const results = await db
      .from('customers')
      .select<string, CustomerModel>('*')
      .or(`name.imatch.${q},username.imatch.${q},phone_number.imatch.${q},email.imatch.${q}`)

   if (results.error) {
      const err = new ActionException('Error inesperado al buscar clientes')
      err.name = 'unexpected_error'
      throw err
   }

   return results.data.map((customer) => ({
      id: customer.id,
      name: customer.name,
      username: customer.username,
      phone_number: customer.phone_number,
      email: customer.email,
      tattooProjects: [],
      blacklist: customer.blacklist,
      created_at: new Date(customer.created_at)
   }))
}

export async function findCustomerById(id: number): Promise<CustomerObject> {
   const db = createClient(await cookies())

   const result = await db
      .from('customers')
      .select<string, CustomerModel>('*')
      .eq('id', id)
      .single()

   if (result.error) {
      const err = new ActionException('Error inesperado al buscar el cliente')
      err.name = 'unexpected_error'
      throw err
   }

   if (!result.data) {
      const err = new ActionException('Cliente no encontrado')
      err.name = 'customer_not_found'
      throw err
   }

   return {
      id: result.data.id,
      name: result.data.name,
      username: result.data.username,
      phone_number: result.data.phone_number,
      email: result.data.email,
      tattooProjects: [],
      blacklist: result.data.blacklist,
      created_at: new Date(result.data.created_at)
   }
}

export async function getCustomers(): Promise<CustomerObject[]> {
   const db = createClient(await cookies())

   const results = await db
      .from('customers')
      .select<string, CustomerModel>('*')
      .order('name')

   if (results.error) {
      const err = new ActionException('Error inesperado al obtener los clientes')
      err.name = 'unexpected_error'
      throw err
   }

   return Promise.all(results.data.map(async (customer) => ({
      id: customer.id,
      name: customer.name,
      username: customer.username,
      phone_number: customer.phone_number,
      email: customer.email,
      tattooProjects: await getProjectsByCustomerId(customer.id),
      blacklist: customer.blacklist,
      created_at: new Date(customer.created_at)
   })))
}

export async function deleteCustomer(id: number): Promise<void> {
   await requireOwner()

   const db = createClient(await cookies())

   const results = await db
      .from('customers')
      .delete()
      .eq('id', id)
      .select('id')

   if (results.error) {
      const err = new ActionException('Error inesperado al eliminar el cliente')
      err.name = 'unexpected_error'
      err.data = { id: String(id) }
      throw err
   }

   if (results.data.length === 0) {
      const err = new ActionException('Cliente no encontrado')
      err.name = 'customer_not_found'
      err.data = { id: String(id) }
      throw err
   }
}

export async function updateCustomer(id: number, body: CustomerObject): Promise<CustomerObject> {
   await requireArtist()

   const cookieStore = await cookies()
   const db = createClient(cookieStore)

   const filters: string[] = []

   if (body.email) filters.push(`email.eq.${body.email}`)
   if (body.username) filters.push(`username.eq.${body.username}`)
   if (body.phone_number) filters.push(`phone_number.eq.${body.phone_number}`)

   if (filters.length > 0) {
      const result = await db
         .from('customers')
         .select('id, name, username, phone_number, email, blacklist')
         .neq('id', id)
         .or(filters.join(','))

      if (result.error) {
         const err = new ActionException('Error inesperado al validar el cliente')
         err.name = 'unexpected_error'
         throw err
      }

      if (body.email && result.data.some((customer) => customer.email === body.email)) {
         const err = new ActionException('Ya existe un cliente con este email')
         err.name = 'customer_with_email_exists'
         err.data = { email: body.email }
         throw err
      }

      if (body.username && result.data.some((customer) => customer.username === body.username)) {
         const err = new ActionException('Ya existe un cliente con este nombre de usuario')
         err.name = 'customer_with_username_exists'
         err.data = { username: body.username }
         throw err
      }

      if (body.phone_number && result.data.some((customer) => customer.phone_number === body.phone_number)) {
         const err = new ActionException('Ya existe un cliente con este número de teléfono')
         err.name = 'customer_with_phone_number_exists'
         err.data = { phone_number: body.phone_number }
         throw err
      }

      if (body.name && result.data.some((customer) => customer.name === body.name)) {
         const err = new ActionException('Ya existe un cliente con este nombre')
         err.name = 'customer_with_name_exists'
         err.data = { name: body.name }
         throw err
      }
   }

   const results = await db
      .from('customers')
      .update({
         name: body.name,
         username: body.username,
         phone_number: body.phone_number,
         email: body.email,
         blacklist: body.blacklist
      })
      .eq('id', id)
      .select<string, CustomerModel>('*')

   if (results.error) {
      const err = new ActionException('Error inesperado al actualizar el cliente')
      err.name = 'unexpected_error'
      throw err
   }

   if (!results.data) {
      const err = new ActionException('Cliente no encontrado')
      err.name = 'customer_not_found'
      throw err
   }

   return {
      id: results.data[0].id,
      name: results.data[0].name,
      username: results.data[0].username,
      phone_number: results.data[0].phone_number,
      email: results.data[0].email,
      tattooProjects: [],
      blacklist: results.data[0].blacklist,
      created_at: new Date(results.data[0].created_at)
   }
}

async function requireOwner() {
   const artist = await requireArtist()

   if (artist.app_metadata.role !== 'owner') {
      const err = new ActionException('Solo el owner puede eliminar clientes')
      err.name = 'forbidden'
      throw err
   }

   return artist
}
