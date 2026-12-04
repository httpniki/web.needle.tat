'use client'

import { format } from 'date-fns'
import { es } from 'date-fns/locale'

import { usePageHeader } from '@/app/(app)/_components/AppShell'

import Appointments from './_components/dashboard/Appointments'
import EarningGraph from './_components/dashboard/EarningGraph'
import LowStock from './_components/dashboard/LowStock'
import SessionStats from './_components/dashboard/SessionStats'

export default function Home() {
   usePageHeader('Inicio')
   const today = new Date()

   return (
      <main className='flex h-min w-full flex-col gap-6 p-4 pb-8 md:px-8'>
         <header className='mt-4 flex flex-col gap-1'>
            <h1 className='text-2xl font-bold'>
               Inicio
            </h1>

            <p className='text-sm text-gray-400'>
               Resumen de {format(today, 'EEEE d \'de\' MMMM', { locale: es })}
            </p>
         </header>

         <div className='grid gap-4 lg:grid-cols-2'>
            <Appointments />

            <EarningGraph />

            <SessionStats />

            <div className='lg:col-span-2'>
               <LowStock />
            </div>
         </div>
      </main>
   )
}

