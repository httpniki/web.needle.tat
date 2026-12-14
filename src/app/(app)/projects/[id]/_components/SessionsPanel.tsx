'use client'

import { useMutation } from '@tanstack/react-query'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { useState } from 'react'

import { deleteSession, updateSession } from '@/actions/session-actions'
import DeleteSessionModal from '@/app/(app)/_components/DeleteSessionModal'
import { useCustomers, useProjects } from '@/app/(app)/_context/CustomersContext'
import { useToast } from '@/app/(app)/_context/ToastContext'
import RenderModal from '@/components/RenderModal'
import ContextMenu, { Button as ContextMenuButton } from '@/components/ui/ContextMenu'
import Loader from '@/components/ui/Loader'
import SuccessCheckIcon from '@/components/ui/SuccessCheckIcon'
import type { ArtistOption } from '@/domain/artist/Artist'
import TattooSession, { SessionStatus, sortSessionsByProximity, TattooSessionObject } from '@/domain/TattooSession'
import { formatPrice } from '@/utils/utils'

import SchedulePicker from '../../_components/SchedulePicker'

interface Props {
   sessions: TattooSession[]
   artists: ArtistOption[]
   pendingSessions?: TattooSession[]
   addSessionError?: string
   onAddSession?: () => void
}

const STATUS_STYLES: Record<SessionStatus, { label: string; className: string }> = {
   [SessionStatus.PENDING]: {
      label: 'Pendiente',
      className: 'border-gray-500/40 text-gray-300'
   },
   [SessionStatus.IN_PROGRESS]: {
      label: 'En progreso',
      className: 'border-orange-400/40 text-orange-400'
   },
   [SessionStatus.SUCCESS]: {
      label: 'Finalizado',
      className: 'text-green-400'
   }
}

export default function SessionsPanel(props: Props) {
   const [pickerSessionId, setPickerSessionId] = useState<number | null>(null)
   const [updatedSessionId, setUpdatedSessionId] = useState<number | null>(null)
   const [contextMenu, setContextMenu] = useState<{ x: number, y: number, sessionId: number } | null>(null)
   const [sessionToDelete, setSessionToDelete] = useState<TattooSession | null>(null)

   const { findProject, addProject } = useProjects()
   const { findCustomerByProjectId } = useCustomers()
   const toast = useToast()

   function replaceSession(session: TattooSessionObject) {
      const project = findProject({ sessionId: session.id })
      const customer = project ? findCustomerByProjectId(project.id) : undefined

      if (project && customer) {
         const projectCopy = project.clone()

         projectCopy.sessions = projectCopy.sessions.map((item) => item.id === session.id ? new TattooSession(session) : item)

         addProject(customer.id, projectCopy)
      }
   }

   const updateMutation = useMutation({
      mutationFn: async (params: { session: TattooSession; starts_at: Date; ends_at: Date }) =>
         await updateSession({
            ...params.session.toObject(),
            starts_at: params.starts_at,
            ends_at: params.ends_at
         }),
      onSuccess: (session) => {
         replaceSession(session)
         setUpdatedSessionId(session.id)
      }
   })

   const cancelMutation = useMutation({
      mutationFn: async (session: TattooSession) => {
         const sessionObject = session.toObject()
         sessionObject.canceled = session.canceled !== true

         return await updateSession(sessionObject)
      },
      onSuccess: (session) => {
         replaceSession(session)
      },
      onError: (error) => {
         toast.add({ title: 'Error', message: getUpdateErrorMessage(error), type: 'error' })
      }
   })

   const deleteMutation = useMutation({
      mutationFn: async (session: TattooSession) => await deleteSession(session.id),
      onSuccess: (_, session) => {
         const project = findProject({ sessionId: session.id })
         const customer = project ? findCustomerByProjectId(project.id) : undefined

         if (project && customer) {
            const projectCopy = project.clone()
            projectCopy.sessions = projectCopy.sessions.filter((item) => item.id !== session.id)

            addProject(customer.id, projectCopy)
         }

         setSessionToDelete(null)
         toast.add({ title: 'Sesión eliminada', message: 'La sesión se eliminó correctamente', type: 'success' })
      },
      onError: (error) => {
         toast.add({ title: 'Error', message: getDeleteErrorMessage(error), type: 'error' })
      }
   })

   const pendingSessions = props.pendingSessions ?? []
   const pendingSessionIds = new Set(pendingSessions.map((session) => session.id))

   const orderedSessions = sortSessionsByProximity([...props.sessions, ...pendingSessions])

   const pickerSession = (pickerSessionId === null)
      ? undefined
      : props.sessions.find((session) => session.id === pickerSessionId)

   const contextSession = (contextMenu === null)
      ? undefined
      : props.sessions.find((session) => session.id === contextMenu.sessionId)

   const isContextActionPending = updateMutation.isPending === true
      || cancelMutation.isPending === true
      || deleteMutation.isPending === true

   const updateErrorMessage = (updateMutation.isError === true)
      ? getUpdateErrorMessage(updateMutation.error)
      : undefined

   const errorMessage = (props.addSessionError !== undefined)
      ? props.addSessionError
      : updateErrorMessage

   return (
      <section className='flex flex-col gap-4 rounded-md border border-gray-primary bg-black-secondary p-5'>
         <header className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
            <div className='flex min-w-0 flex-wrap items-center gap-3'>
               <h2 className='font-bold'>Sesiones</h2>

               {(errorMessage !== undefined) &&
                  <p className='truncate text-sm text-red-400'>{errorMessage}</p>
               }
            </div>

            <div className='flex items-center justify-between gap-3 sm:justify-end'>
               <span className='text-xs text-gray-400'>
                  {orderedSessions.length} en total
               </span>

               {(props.onAddSession !== undefined) &&
                  <button
                     className='cursor-pointer text-sm text-nowrap text-gray-200 transition hover:opacity-90'
                     onClick={props.onAddSession}
                  >
                     Añadir sesión
                  </button>
               }
            </div>
         </header>

         {(orderedSessions.length === 0)
            ? <p className='text-sm text-white/50'>Este proyecto todavía no tiene sesiones.</p>
            : <ol className='flex flex-col gap-2'>
               {orderedSessions.map((session, index) => {
                  const status = (session.canceled === true)
                     ? { label: 'Cancelado', className: 'border-red-400/40 text-red-400' }
                     : STATUS_STYLES[session.status]
                  const remaining = session.price - session.booking_fee
                  const isUpdating = updateMutation.isPending === true && updateMutation.variables?.session.id === session.id
                  const isPending = pendingSessionIds.has(session.id)

                  return (
                     <li
                        key={session.id}
                        className={'flex flex-col gap-3 rounded-lg border border-gray-primary bg-black-primary p-4 transition-opacity sm:flex-row sm:items-center sm:justify-between' + (isPending ? ' opacity-50' : '')}
                        onContextMenu={(event) => {
                           if (isPending === true) return

                           event.preventDefault()
                           setContextMenu({ x: event.clientX, y: event.clientY, sessionId: session.id })
                        }}
                     >
                        <div className='flex min-w-0 items-start gap-3'>
                           <span className='flex size-8 shrink-0 items-center justify-center rounded-full border border-gray-primary font-mono text-sm text-white/70'>
                              {index + 1}
                           </span>

                           <div className='flex min-w-0 flex-col gap-1'>
                              <p className='font-medium capitalize'>
                                 {format(session.starts_at, 'EEEE d \'de\' MMMM yyyy', { locale: es })}
                              </p>

                              <div className='flex items-center gap-2'>
                                 <p className='text-sm text-gray-400'>
                                    {format(session.starts_at, 'HH:mm')} – {format(session.ends_at, 'HH:mm')}
                                 </p>

                                 {(isPending === true) &&
                                    <Loader size='14px' className='border-white/30 border-t-white' />
                                 }

                                 {(isPending === false && updatedSessionId === session.id) &&
                                    <SuccessCheckIcon duration={3000} />
                                 }

                                 {(isPending === false && isUpdating === true) &&
                                    <Loader size='14px' className='border-white/30 border-t-white' />
                                 }
                              </div>

                              <p className='text-sm text-white/70'>
                                 Tatuador: {props.artists.find((artist) => artist.id === session.artist_id)?.email ?? 'Sin tatuador'}
                              </p>
                           </div>
                        </div>

                        <div className='flex items-center gap-4 sm:flex-col sm:items-end sm:gap-1'>
                           <span className={`rounded-full text-xs ${status.className}`}>
                              {status.label}
                           </span>

                           <p className='font-mono text-sm'>
                              {formatPrice(session.price)} {session.currency}
                           </p>

                           <p className='text-xs text-white/50'>
                              Seña {formatPrice(session.booking_fee)} · Restante {formatPrice(remaining)}
                           </p>
                        </div>
                     </li>
                  )
               })}
            </ol>
         }

         {(contextMenu !== null && contextSession !== undefined) &&
            <ContextMenu
               positionX={contextMenu.x}
               positionY={contextMenu.y}
               onClickOutside={() => setContextMenu(null)}
            >
               <ContextMenuButton
                  disabled={isContextActionPending === true}
                  onClick={() => {
                     updateMutation.reset()
                     setUpdatedSessionId(null)
                     setPickerSessionId(contextSession.id)
                     setContextMenu(null)
                  }}
               >
                  Reprogramar
               </ContextMenuButton>

               <ContextMenuButton
                  disabled={isContextActionPending === true}
                  onClick={() => cancelMutation.mutate(contextSession)}
               >
                  {(contextSession.canceled === true) ? 'Restaurar sesión' : 'Cancelar sesión'}
               </ContextMenuButton>

               <ContextMenuButton
                  disabled={isContextActionPending === true}
                  className='text-red-400'
                  onClick={() => {
                     setSessionToDelete(contextSession)
                     setContextMenu(null)
                  }}
               >
                  Eliminar sesión
               </ContextMenuButton>
            </ContextMenu>
         }

         {(pickerSession !== undefined) &&
            <RenderModal onClickOutside={() => setPickerSessionId(null)}>
               <SchedulePicker
                  initialStartsAt={pickerSession.starts_at}
                  initialEndsAt={pickerSession.ends_at}
                  editingSessionId={pickerSession.id}
                  onClose={() => setPickerSessionId(null)}
                  onSelectAppointment={(starts_at, ends_at) => {
                     updateMutation.mutate({ session: pickerSession, starts_at, ends_at })
                     setPickerSessionId(null)
                  }}
               />
            </RenderModal>
         }

         {(sessionToDelete !== null) &&
            <DeleteSessionModal
               session={sessionToDelete}
               isDeleting={deleteMutation.isPending === true}
               onClose={() => setSessionToDelete(null)}
               onConfirm={() => deleteMutation.mutate(sessionToDelete)}
            />
         }
      </section>
   )
}

function getUpdateErrorMessage(error: unknown): string {
   if (error instanceof Error && error.name === 'session_time_conflict') {
      return 'La hora seleccionada ya está ocupada'
   }

   return 'Error inesperado al actualizar la sesión'
}

function getDeleteErrorMessage(error: unknown): string {
   if (error instanceof Error && error.name === 'cannot_delete_last_session') {
      return 'No se puede eliminar la única sesión del proyecto'
   }

   if (error instanceof Error && error.name === 'session_not_found') {
      return 'Sesión no encontrada'
   }

   return 'Error inesperado al eliminar la sesión'
}
