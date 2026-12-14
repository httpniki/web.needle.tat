'use client'

import { subDays, subMonths, subYears } from 'date-fns'
import { useMemo, useState } from 'react'

import InputSelect from '@/components/ui/InputSelect'
import { SessionStatus } from '@/domain/TattooSession'

import { useCustomers, useProjects } from '../../_context/CustomersContext'

type Range = 'week' | 'month' | 'year'

const RANGE_OPTIONS = [
   { value: 'week', label: 'Últimos 7 días' },
   { value: 'month', label: 'Último mes' },
   { value: 'year', label: 'Último año' }
]

export default function SessionStats() {
   const { projects } = useProjects()
   const { customers } = useCustomers()
   const [range, setRange] = useState<Range>('week')

   const stats = useMemo(() => {
      let newCustomers = 0
      let canceledSessions = 0
      let completedSessions = 0
      let completedProjects = 0

      const now = new Date()
      const start = range === 'week'
         ? subDays(now, 7)
         : range === 'month'
            ? subMonths(now, 1)
            : subYears(now, 1)

      for (const customer of customers) {
         if (isInRange(customer.created_at, start, now)) newCustomers += 1
      }

      for (const project of projects) {
         const sessions = project.sessions
         const finishedSessions = sessions.filter((session) => session.status === SessionStatus.SUCCESS && session.canceled === false)

         canceledSessions += sessions.filter((session) => session.canceled === true && isInRange(session.starts_at, start, now)).length
         completedSessions += finishedSessions.filter((session) => isInRange(session.starts_at, start, now)).length

         if (sessions.length === 0 || sessions.some((session) => session.status !== SessionStatus.SUCCESS || session.canceled === true)) continue

         const completedAt = Math.max(...sessions.map((session) => session.starts_at.getTime()))
         if (completedAt >= start.getTime() && completedAt <= now.getTime()) completedProjects += 1
      }

      return {
         newCustomers,
         canceledSessions,
         completedSessions,
         completedProjects
      }
   }, [customers, projects, range])

   return (
      <section className='flex flex-col gap-4 lg:col-span-2'>
         <header className='flex flex-col gap-3 md:flex-row md:items-center md:justify-between'>
            <div className='flex min-w-0 flex-col gap-1'>
               <h2 className='text-lg font-bold'>
                  Resumen de sesiones
               </h2>

               <p className='text-xs text-gray-400'>
                  Actividad y clientes nuevos en el período seleccionado.
               </p>
            </div>

            <div className='w-full shrink-0 md:w-48'>
               <InputSelect
                  options={RANGE_OPTIONS}
                  value={range}
                  onChange={(value) => {
                     if (value === 'week' || value === 'month' || value === 'year') setRange(value)
                  }}
               />
            </div>
         </header>

         <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
            <StatCard
               label='Clientes nuevos'
               value={stats.newCustomers}
            />

            <StatCard
               label='Sesiones canceladas'
               value={stats.canceledSessions}
            />

            <StatCard
               label='Proyectos completados'
               value={stats.completedProjects}
            />

            <StatCard
               label='Sesiones completadas'
               value={stats.completedSessions}
            />
         </div>
      </section>
   )
}

interface StatCardProps {
   label: string
   value: number
}

function StatCard(props: StatCardProps) {
   return (
      <div className='flex flex-col gap-1 rounded-md border border-gray-primary/60 bg-black-secondary p-3'>
         <span className='text-xs text-gray-400'>
            {props.label}
         </span>

         <span className='font-mono text-2xl font-bold'>
            {props.value}
         </span>
      </div >
   )
}

function isInRange(date: Date, start: Date, end: Date) {
   return date.getTime() >= start.getTime() && date.getTime() <= end.getTime()
}
