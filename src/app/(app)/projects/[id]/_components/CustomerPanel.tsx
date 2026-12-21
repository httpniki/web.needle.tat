'use client'

import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import Link from 'next/link'

import type Customer from '@/domain/Customer'

import CustomerContextMenu from './CustomerContextMenu'

interface Props {
   customer: Customer
}

export default function CustomerPanel({ customer }: Props) {
   return (
      <section className='flex flex-col gap-4 rounded-md border border-gray-primary bg-black-secondary p-5'>
         <header className='flex items-center justify-between gap-2'>
            <h2 className='font-bold'>Cliente</h2>

            <div className='flex items-center gap-3'>
               <Link
                  href={`/customers/${customer.id}`}
                  className='text-sm text-gray-400 transition-opacity hover:opacity-80'
               >
                  Ver perfil
               </Link>

               <CustomerContextMenu customer={customer} />
            </div>
         </header>

         <dl className='flex flex-col gap-3 text-sm'>
            <div className='flex items-center justify-between gap-4'>
               <dt className='text-white/50'>Nombre</dt>
               <dd className='truncate text-right font-medium'>{customer.name}</dd>
            </div>

            <div className='flex items-center justify-between gap-4'>
               <dt className='text-white/50'>Usuario</dt>
               <dd className='truncate text-right'>
                  {(customer.username !== undefined && customer.username !== '') ? customer.username : '—'}
               </dd>
            </div>

            <div className='flex items-center justify-between gap-4'>
               <dt className='text-white/50'>Teléfono</dt>
               <dd className='truncate text-right'>{customer.phone_number}</dd>
            </div>

            <div className='flex items-center justify-between gap-4'>
               <dt className='text-white/50'>Email</dt>
               <dd className='truncate text-right'>
                  {(customer.email !== undefined && customer.email !== '') ? customer.email : '—'}
               </dd>
            </div>

            <div className='flex items-center justify-between gap-4'>
               <dt className='text-white/50'>Registrado</dt>
               <dd className='text-right'>{format(customer.created_at, 'd \'de\' MMMM yyyy', { locale: es })}</dd>
            </div>
         </dl>
      </section>
   )
}
