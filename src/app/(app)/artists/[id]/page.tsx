import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { getPublicArtistProfile } from '@/actions/artist-actions'

interface Props {
   params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
   const { id } = await params

   try {
      const profile = await getPublicArtistProfile(id)
      return { title: `${profile.email} - Needle.tat` }
   } catch {
      return { title: 'Artista - Needle.tat' }
   }
}

export default async function ArtistProfilePage({ params }: Props) {
   const { id } = await params
   const profile = await getPublicArtistProfile(id).catch(() => null)

   if (profile === null) notFound()

   return (
      <main className='w-full p-4 md:px-8'>
         <article>
            <header className='mt-4 flex items-start justify-between gap-4'>
               <section className='flex w-full min-w-0 items-center gap-4'>
                  <svg width="1.6em" height="1.6em" viewBox="0 0 24 24" fill="currentColor">
                     <path d="M12 4C10.3431 4 9 5.34315 9 7C9 8.65685 10.3431 10 12 10C13.6569 10 15 8.65685 15 7C15 5.34315 13.6569 4 12 4ZM7 7C7 4.23858 9.23858 2 12 2C14.7614 2 17 4.23858 17 7C17 9.76142 14.7614 12 12 12C9.23858 12 7 9.76142 7 7ZM12.0001 15C8.3441 15 5.5 17.7501 5.5 20.9999C5.5 21.5522 5.05228 21.9999 4.5 21.9999C3.94772 21.9999 3.5 21.5522 3.5 20.9999C3.5 16.5178 7.37176 13 12.0001 13C16.6283 13 20.5 16.5179 20.5 20.9999C20.5 21.5522 20.0523 21.9999 19.5 21.9999C18.9477 21.9999 18.5 21.5522 18.5 20.9999C18.5 17.7502 15.656 15 12.0001 15Z" fill="currentColor" />
                  </svg>

                  <div className='flex w-full min-w-0 flex-col gap-1'>
                     <div className='flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center'>
                        <h1 className='truncate text-xl font-bold'>{profile.email}</h1>

                        <div className='flex min-w-0 items-center gap-2'>
                           <span className='w-fit rounded-sm border border-gray-primary px-2 py-1 text-xs font-bold tracking-wide text-white/80 uppercase'>
                              {profile.role}
                           </span>

                           {(profile.invitationStatus === 'pending') &&
                              <span className='w-fit rounded-sm border border-gray-primary px-2 py-1 text-xs tracking-wide text-white/60'>
                                 Invitación pendiente
                              </span>
                           }

                           {(profile.status === 'banned') &&
                              <span className='w-fit rounded-sm border border-red-500/40 px-2 py-1 text-xs font-bold tracking-wide text-red-400 uppercase'>
                                 Suspendido
                              </span>
                           }
                        </div>
                     </div>

                     <p className='truncate text-sm text-gray-400'>
                        Artista del estudio
                     </p>
                  </div>
               </section>
            </header>

            <hr className='my-6 border-gray-primary' />

            <section className='flex justify-between gap-8'>
               <div className='size-max'>
                  <p className='text-sm text-white/70'>Proyectos asociados</p>
                  <p>{profile.projectsCount}</p>
               </div>

               <div className='size-max'>
                  <p className='text-sm text-white/70'>Sesiones completadas</p>
                  <p>{profile.completedSessionsCount}</p>
               </div>

               <div className='size-max'>
                  <p className='text-sm text-white/70'>Próxima sesión</p>
                  <p>
                     {(profile.nextSessionDate !== null)
                        ? format(profile.nextSessionDate, 'd \'de\' MMMM yyyy · HH:mm', { locale: es })
                        : 'Sin sesión'
                     }
                  </p>
               </div>
            </section>

            <section className='mt-6'>
               <h2 className='mb-4 text-lg font-bold'>Proyectos del artista</h2>

               {(profile.projects.length === 0) &&
                  <p className='text-sm text-white/50'>
                     Este artista todavía no tiene proyectos asociados.
                  </p>
               }

               {(profile.projects.length > 0) &&
                  <ul className='grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'>
                     {profile.projects.map((project) => {
                        const cover = project.references[0] ?? project.images[0]
                        const projectName = project.projectName !== '' ? project.projectName : 'Proyecto sin nombre'

                        return (
                           <li key={project.id}>
                              <Link
                                 href={`/projects/${project.id}`}
                                 className='flex h-full flex-col overflow-hidden rounded-lg border border-gray-primary bg-black-primary transition-colors hover:border-white/20'
                              >
                                 {(cover !== undefined) &&
                                    <div className='relative aspect-video w-full overflow-hidden'>
                                       <Image
                                          src={cover}
                                          alt={`Referencia de ${projectName}`}
                                          fill
                                          sizes='(max-width: 640px) 100vw, 320px'
                                          className='object-cover'
                                       />
                                    </div>
                                 }

                                 <div className='flex flex-1 flex-col gap-2 p-4'>
                                    <div className='flex flex-wrap items-center gap-2'>
                                       <h3 className='min-w-0 flex-1 truncate font-semibold'>
                                          {projectName}
                                       </h3>

                                       {(project.bodyPart !== '') &&
                                          <span className='rounded-full border border-gray-primary px-2 py-0.5 text-xs text-white/70'>
                                             {project.bodyPart}
                                          </span>
                                       }
                                    </div>

                                    <p className='text-sm text-gray-400'>
                                       {project.sessionsCount} {project.sessionsCount === 1 ? 'sesión' : 'sesiones'}
                                    </p>
                                 </div>
                              </Link>
                           </li>
                        )
                     })}
                  </ul>
               }
            </section>
         </article>
      </main>
   )
}
