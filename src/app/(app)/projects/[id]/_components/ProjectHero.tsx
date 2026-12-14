import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import Image from 'next/image'
import Link from 'next/link'

import type Customer from '@/domain/Customer'
import type TattooProject from '@/domain/TattooProject'
import type TattooSession from '@/domain/TattooSession'
import { SessionStatus } from '@/domain/TattooSession'

interface Props {
   project: TattooProject
   customer: Customer
   sessions: TattooSession[]
}

export default function ProjectHero(props: Props) {
   const finishedCount = props.sessions.filter((session) => session.status === SessionStatus.SUCCESS && session.canceled === false).length
   const nextSession = props.sessions
      .filter((session) => session.status === SessionStatus.PENDING && session.canceled === false)
      .sort((a, b) => a.starts_at.getTime() - b.starts_at.getTime())[0]
   const cover = props.project.references[0]?.url

   return (
      <section className='overflow-hidden rounded-md border border-gray-primary bg-black-secondary'>
         <div className='flex flex-col gap-6 p-5 md:flex-row md:items-center md:justify-between'>
            <div className='flex min-w-0 flex-col gap-3'>
               <Link
                  href='/projects'
                  className='flex w-min items-center gap-0.5 text-sm text-gray-400 transition-opacity hover:opacity-80'
               >
                  <svg width='1.4em' height='1.4em' viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
                     <path d='M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z' />
                  </svg>
                  Proyectos
               </Link>

               <div className='flex flex-wrap items-center gap-2'>
                  <h1 className='min-w-0 truncate text-2xl font-bold'>
                     {props.project.projectName || 'Proyecto sin nombre'}
                  </h1>

                  {(props.project.bodyPart !== '') &&
                     <span className='rounded-full border border-gray-primary bg-black-primary px-3 py-1 text-xs text-white/70'>
                        {props.project.bodyPart}
                     </span>
                  }

                  {(props.customer.blacklist === true) &&
                     <span className='rounded-full border border-red-400/40 px-3 py-1 text-xs text-red-400'>
                        Blacklist
                     </span>
                  }
               </div>

               <p className='text-sm text-gray-400'>
                  Proyecto de{' '}
                  <Link href={`/customers/${props.customer.id}`} className='text-white/80 transition-opacity hover:opacity-80'>
                     {props.customer.name}
                  </Link>
               </p>

               <dl className='mt-1 flex flex-wrap gap-6 text-sm'>
                  <div>
                     <dt className='text-white/50'>Sesiones</dt>
                     <dd className='font-mono text-lg'>{props.sessions.length}</dd>
                  </div>

                  <div>
                     <dt className='text-white/50'>Finalizadas</dt>
                     <dd className='font-mono text-lg'>{finishedCount}</dd>
                  </div>

                  <div>
                     <dt className='text-white/50'>Próximo turno</dt>
                     <dd className='text-lg'>
                        {(nextSession !== undefined)
                           ? format(nextSession.starts_at, 'd \'de\' MMM yyyy', { locale: es })
                           : 'Sin turno'
                        }
                     </dd>
                  </div>
               </dl>
            </div>

            {(cover !== undefined) &&
               <div className='relative size-40 shrink-0 overflow-hidden rounded-lg border border-gray-primary bg-black-primary md:size-44'>
                  <Image
                     src={cover}
                     alt={`Referencia de ${props.project.projectName || 'proyecto'}`}
                     fill
                     sizes='176px'
                     className='object-cover'
                  />
               </div>
            }
         </div>
      </section>
   )
}
