'use client'

import { format, isSameDay } from 'date-fns'
import Link from 'next/link'
import { useMemo, useState } from 'react'

import Button from '@/components/ui/buttons/Button'
import Customer from '@/domain/Customer'
import TattooProject from '@/domain/TattooProject'
import TattooSession, { SessionStatus } from '@/domain/TattooSession'
import { formatPrice } from '@/utils/utils'

import { useCustomers, useProjects } from '../../_context/CustomersContext'

interface SessionEntry {
   session: TattooSession
   customer?: Customer
   projectId: number
}

export default function Appointments() {
   const [showAll, setShowAll] = useState(false)
   const { projects } = useProjects()
   const { customers } = useCustomers()
   const today = new Date()
   const VISIBLE_LIMIT = 5

   const sessionEntries = useMemo<SessionEntry[]>(() => {
      const customersByProjectId = new Map<number, Customer>()

      for (const customer of customers) {
         for (const project of customer.tattooProjects) {
            customersByProjectId.set(project.id, customer)
         }
      }

      return projects.flatMap((project: TattooProject) =>
         project.sessions.map((session) => ({
            session,
            customer: customersByProjectId.get(project.id),
            projectId: project.id
         }))
      )
   }, [customers, projects])


   const todaySessions = useMemo(
      () => sessionEntries
         .filter(({ session }) => isSameDay(session.starts_at, today))
         .sort((a, b) => a.session.starts_at.getTime() - b.session.starts_at.getTime()),
      [sessionEntries, today]
   )

   const visibleTodaySessions = showAll ? todaySessions : todaySessions.slice(0, VISIBLE_LIMIT)

   return (
      <section className='flex flex-col gap-3 rounded-md bg-black-secondary p-6'>
         <header className='flex items-start justify-between gap-3'>
            <div className='flex min-w-0 flex-col gap-1'>
               <h2 className='text-lg font-bold'>
                  Turnos de hoy
               </h2>

               <p className='text-xs text-gray-400'>
                  {todaySessions.length} {todaySessions.length === 1 ? 'sesión agendada' : 'sesiones agendadas'}
               </p>
            </div>

            <Link
               href='/appointments'
               className='shrink-0 text-xs text-gray-400 underline decoration-transparent transition-colors hover:text-white hover:decoration-white'
            >
               Ver turnos
            </Link>
         </header>

         {(todaySessions.length === 0)
            ? <p className='py-6 text-center text-sm text-gray-400'>
               No hay turnos para hoy.
            </p>
            :
            <>
               <ul className='flex flex-col divide-y divide-gray-primary'>
                  {visibleTodaySessions.map(({ session, customer, projectId }) =>
                     <li key={session.id} className='py-2 first:pt-0 last:pb-0'>
                        <Link
                           href={`/projects?id=${projectId}`}
                           className='flex items-center justify-between gap-3 text-sm transition-colors hover:text-gray-300'
                        >
                           <span className='flex min-w-0 flex-col gap-1'>
                              <span className='truncate font-medium'>
                                 {customer?.name ?? 'Cliente sin nombre'}
                              </span>

                              <span className='flex items-center gap-2 text-xs text-gray-400'>
                                 <span className='font-mono'>
                                    {format(session.starts_at, 'HH:mm')} - {format(session.ends_at, 'HH:mm')}
                                 </span>

                                 <StatusBadge status={session.status} />
                              </span>
                           </span>

                           <span className='shrink-0 font-mono text-sm'>
                              $ {formatPrice(session.price - session.booking_fee)}
                           </span>
                        </Link>
                     </li>
                  )}
               </ul>

               {todaySessions.length > VISIBLE_LIMIT && (
                  <Button
                     variant='outline'
                     className='mt-3 w-full'
                     onClick={() => setShowAll((prev) => !prev)}
                     aria-expanded={showAll}
                  >
                     {showAll ? 'Ver menos' : 'Ver más'}
                  </Button>
               )}
            </>
         }
      </section>
   )
}

function StatusBadge({ status }: { status: SessionStatus }) {
   const styles: Record<SessionStatus, string> = {
      [SessionStatus.PENDING]: 'text-gray-400',
      [SessionStatus.IN_PROGRESS]: 'text-orange-400',
      [SessionStatus.FINISHED]: 'text-emerald-400',
      [SessionStatus.CANCELED]: 'text-red-400'
   }

   const labels: Record<SessionStatus, string> = {
      [SessionStatus.PENDING]: 'Pendiente',
      [SessionStatus.IN_PROGRESS]: 'En progreso',
      [SessionStatus.FINISHED]: 'Finalizado',
      [SessionStatus.CANCELED]: 'Cancelado'
   }

   return (
      <span className={`rounded-xs px-1.5 py-0.5 text-xs ${styles[status]}`}>
         {labels[status]}
      </span>
   )
}
