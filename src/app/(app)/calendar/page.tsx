'use client'

import { isSameMonth } from 'date-fns'
import { useRouter } from 'next/navigation'
import { ComponentProps, useEffect, useState } from 'react'

import { deleteSession, updateSession } from '@/actions/session-actions'
import { usePageHeader } from '@/app/(app)/_components/AppShell'
import DeleteSessionModal from '@/app/(app)/_components/DeleteSessionModal'
import { useCustomers, useProjects } from '@/app/(app)/_context/CustomersContext'
import { useToast } from '@/app/(app)/_context/ToastContext'
import Calendar from '@/components/Calendar'
import Schedule from '@/components/Schedule'
import ContextMenu, { Button } from '@/components/ui/ContextMenu'
import TattooSession, { SessionStatus, TattooSessionObject } from '@/domain/TattooSession'

import { useArtist } from '../_context/ArtistContext'

interface ContextMenu {
   position: { x: number, y: number }
   session_id?: TattooSessionObject['id']
   date?: { starts_at: Date, ends_at: Date }
}

export default function CalendarPage() {
   const artist = useArtist()

   usePageHeader('Calendario')

   const { projects, calendar, addProject, findProject } = useProjects({ artistId: artist?.id ?? '' })
   const { findCustomerByProjectId } = useCustomers()
   const router = useRouter()
   const toast = useToast()

   const [view, setView] = useState<'Calendar' | 'Schedule'>('Calendar')
   const [contextMenu, setContextMenu] = useState<ContextMenu | null>(null)
   const [mousePosition, setMousePosition] = useState<{ x: number, y: number }>({ x: 0, y: 0 })
   const [updatingSessionId, setUpdatingSessionId] = useState<number | null>(null)
   const [sessionToDelete, setSessionToDelete] = useState<TattooSession | null>(null)
   const [isDeleting, setIsDeleting] = useState(false)
   const [date, setDate] = useState<{ calendar: Date, schedule: Date }>({
      calendar: new Date(),
      schedule: new Date(),
   })

   const contextMenuSession = (contextMenu?.session_id === undefined)
      ? undefined
      : findProject({ sessionId: contextMenu.session_id })?.sessions.find((session) => session.id === contextMenu.session_id)

   useEffect(() => {
      const onMouseMove = (event: MouseEvent) => {
         setMousePosition({
            x: event.clientX,
            y: event.clientY
         })
      }

      window.addEventListener('mousemove', onMouseMove)
      return () => window.removeEventListener('mousemove', onMouseMove)
   }, [])


   function getDaySessions(date: Date): ComponentProps<typeof Schedule>['sessions'] {
      let daySessions: TattooSession[] = []

      try {
         daySessions = calendar.getDaySessions(date)
      } catch (_err: unknown) {
         daySessions = []
      }

      return daySessions.map((session) => {
         const project = findProject({ sessionId: session.id })

         if (!project) throw new Error(`Project with session ${session.id} not found`)

         const customer = findCustomerByProjectId(project.id)

         if (!customer) throw new Error(`Customer for project ${project.id} not found`)

         return {
            session,
            customer: {
               name: customer.name,
               username: customer.username
            },
            projectId: project.id
         }
      })
   }

   function getMonthSessions(date: Date) {
      const s = projects.reduce((acc, project) => {
         const customer = findCustomerByProjectId(project.id)

         if (!customer) return acc

         project.sessions.forEach((session) => {
            const { starts_at, ends_at } = session

            if (!isSameMonth(starts_at, date)) return

            acc.push({
               customer_name: customer.name,
               session_start_at: session.starts_at,
               session_end_at: ends_at,
               session_status: session.status,
               session_canceled: session.canceled
            })
         })

         return acc
      }, [] as { customer_name: string, session_start_at: Date, session_end_at: Date, session_status: SessionStatus, session_canceled: boolean }[])

      return s.sort((a, b) => a.session_start_at.getTime() - b.session_start_at.getTime())
   }

   async function handleDeleteSession(session: TattooSession) {
      const projectDomain = findProject({ sessionId: session.id })

      if (!projectDomain) {
         toast.add({ title: 'Error', message: 'No se encontró el proyecto de la sesión', type: 'error' })
         return
      }

      const customer = findCustomerByProjectId(projectDomain.id)

      if (!customer) {
         toast.add({ title: 'Error', message: 'No se encontró el cliente del proyecto', type: 'error' })
         return
      }

      setIsDeleting(true)

      try {
         await deleteSession(session.id)

         const project = projectDomain.clone()
         project.sessions = project.sessions.filter((item) => item.id !== session.id)

         addProject(customer.id, project)
         setSessionToDelete(null)
         toast.add({ title: 'Sesión eliminada', message: 'La sesión se eliminó correctamente', type: 'success' })
      } catch (error) {
         if (error instanceof Error && error.name === 'cannot_delete_last_session') {
            toast.add({ title: 'Error', message: 'No se puede eliminar la única sesión del proyecto', type: 'error' })
            return
         }

         if (error instanceof Error && error.name === 'session_not_found') {
            toast.add({ title: 'Error', message: 'Sesión no encontrada', type: 'error' })
            return
         }

         toast.add({ title: 'Error', message: 'Error inesperado al eliminar la sesión', type: 'error' })
      } finally {
         setIsDeleting(false)
      }
   }

   return (
      <main className="flex size-full min-h-0 flex-1 flex-row">
         {(view === 'Schedule') &&
            <Schedule
               sessions={getDaySessions(date.schedule)}
               date={date.schedule}
               onClickCaption={() => setView('Calendar')}
               onNextDay={(date) => setDate((prev) => ({ ...prev, schedule: date }))}
               onPreviousDay={(date) => setDate((prev) => ({ ...prev, schedule: date }))}
               onSelectEnd={(starts_at, ends_at) => {
                  setContextMenu({
                     position: { x: mousePosition.x, y: mousePosition.y },
                     date: { starts_at, ends_at }
                  })
               }}
               onRightClick={(event, session_id) => {
                  event.preventDefault()

                  setContextMenu({
                     position: { x: event.clientX, y: event.clientY },
                     session_id: session_id
                  })
               }}
            />
         }

         {(view === 'Schedule' && contextMenu && contextMenu.date) &&
            <ContextMenu
               positionX={contextMenu.position.x}
               positionY={contextMenu.position.y}
               onClickOutside={() => setContextMenu(null)}
            >
               <Button
                  onClick={() => {
                     if (!contextMenu.date) return
                     const url = `/projects?new=true&starts_date=${contextMenu.date.starts_at.toISOString()}&ends_date=${contextMenu.date.ends_at.toISOString()}`
                     router.push(url)
                  }}
               >
                  Añadir cita
               </Button>
            </ContextMenu>
         }

         {(view === 'Schedule' && contextMenu && contextMenu.session_id) &&
            <ContextMenu
               positionX={contextMenu.position.x}
               positionY={contextMenu.position.y}
               onClickOutside={() => setContextMenu(null)}
            >
               <Button
                  onClick={() => {
                     if (!contextMenu.session_id) throw new Error('No se encontró el id de la sesión')

                     const project_id = findProject({ sessionId: contextMenu.session_id })?.id
                     if (!project_id) throw new Error('No se encontró el id del proyecto')

                     router.push(`/projects/${project_id}`)
                  }}
               >
                  Ver proyecto
               </Button>

               <Button
                  disabled={updatingSessionId === contextMenu.session_id}
                  onClick={async () => {
                     if (!contextMenu.session_id) return toast.add({ title: 'Error', message: 'No se encontró la sesión', type: 'error' })

                     const projectDomain = findProject({ sessionId: contextMenu.session_id })
                     if (!projectDomain) return toast.add({ title: 'Error', message: 'No se encontró el proyecto ' + contextMenu.session_id, type: 'error' })

                     const customer = findCustomerByProjectId(projectDomain.id)
                     if (!customer) return toast.add({ title: 'Error', message: 'No se encontró el cliente del proyecto ' + projectDomain.id, type: 'error' })

                     const project = projectDomain.toObject()
                     const session = project.sessions.find((s) => s.id === contextMenu.session_id)

                     if (!session) return toast.add({ title: 'Error', message: 'No se encontró la sesión ' + contextMenu.session_id, type: 'error' })

                     session.canceled = session.canceled !== true
                     setUpdatingSessionId(contextMenu.session_id)

                     try {
                        await updateSession(session)
                        addProject(customer.id, project)
                     } catch (error) {
                        if (error instanceof Error && error.name === 'session_time_conflict') {
                           toast.add({ title: 'Error', message: 'El horario seleccionado ya está ocupado', type: 'error' })
                        } else {
                           toast.add({ title: 'Error', message: 'Error inesperado al actualizar la sesión', type: 'error' })
                        }
                     } finally {
                        setUpdatingSessionId(null)
                     }
                  }}
               >
                  {(contextMenuSession?.canceled === true) ? 'Restaurar sesión' : 'Cancelar sesión'}
               </Button>

               <Button
                  className='text-red-400'
                  disabled={isDeleting === true || contextMenuSession === undefined}
                  onClick={() => {
                     if (contextMenuSession === undefined) return

                     setSessionToDelete(contextMenuSession)
                     setContextMenu(null)
                  }}
               >
                  Eliminar sesión
               </Button>
            </ContextMenu>
         }

         {(sessionToDelete !== null) &&
            <DeleteSessionModal
               session={sessionToDelete}
               isDeleting={isDeleting === true}
               onClose={() => {
                  if (isDeleting === true) return
                  setSessionToDelete(null)
               }}
               onConfirm={() => {
                  void handleDeleteSession(sessionToDelete)
               }}
            />
         }

         <div className={'flex-1' + (view === 'Calendar' ? ' flex' : ' size-full max-h-124 max-w-124 hidden xl:flex')}>
            <Calendar
               sessions={getMonthSessions(date.calendar)}
               date={date.calendar}
               onNextMonth={(date) => setDate((prev) => ({ ...prev, calendar: date }))}
               onPreviousMonth={(date) => setDate((prev) => ({ ...prev, calendar: date }))}
               onClickDate={(date) => {
                  if (!date) return
                  setDate((prev) => ({ ...prev, schedule: date }))
                  setView('Schedule')
               }}
            />
         </div>
      </main>
   )
}
