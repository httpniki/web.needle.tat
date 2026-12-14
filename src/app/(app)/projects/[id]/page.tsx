'use client'

import { useMutation, useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'
import { useRef, useState } from 'react'

import { getArtistOptions } from '@/actions/artist-actions'
import { updateProject } from '@/actions/project-actions'
import { createSession } from '@/actions/session-actions'
import { usePageHeader } from '@/app/(app)/_components/AppShell'
import { useCustomers, useProjects } from '@/app/(app)/_context/CustomersContext'
import TattooSession from '@/domain/TattooSession'

import ReferencesPanel from '../_components/project/ReferencesPanel'
import type { ReferenceViewerItem } from '../_components/project/ReferenceViewer'
import AddSessionModal, { type SessionFormValues } from './_components/AddSessionModal'
import CustomerPanel from './_components/CustomerPanel'
import ProjectEmptyState from './_components/ProjectEmptyState'
import ProjectHero from './_components/ProjectHero'
import SessionsPanel from './_components/SessionsPanel'

export default function ProjectDetailPage() {
   const params = useParams()
   const { findProject, addProject } = useProjects()
   const { findCustomerByProjectId } = useCustomers()

   const { data: artists = [] } = useQuery({
      queryKey: ['artist-options'],
      queryFn: () => getArtistOptions()
   })

   const rawId = params.id
   const idParam = Array.isArray(rawId) ? rawId[0] : rawId
   const projectId = idParam === undefined ? undefined : Number(idParam)

   const project = (projectId === undefined || Number.isNaN(projectId))
      ? undefined
      : findProject({ projectId })

   const customer = project ? findCustomerByProjectId(project.id) : undefined

   usePageHeader(project?.projectName || 'Proyecto')

   const [isAddSessionOpen, setIsAddSessionOpen] = useState<boolean>(false)
   const [pendingSessions, setPendingSessions] = useState<TattooSession[]>([])
   const [addSessionError, setAddSessionError] = useState<string | undefined>(undefined)
   const pendingSessionId = useRef<number>(-1)

   const addSessionMutation = useMutation({
      mutationFn: async (params: { pending: TattooSession; values: SessionFormValues }) => {
         if (projectId === undefined || Number.isNaN(projectId)) throw new Error('project_not_found')

         return await createSession({
            projectId,
            artist_id: params.values.artist_id,
            starts_at: params.values.starts_at,
            ends_at: params.values.ends_at,
            observations: params.values.observations ?? '',
            booking_fee: params.values.booking_fee,
            price: params.values.price,
            currency: params.values.currency
         })
      },
      onSuccess: (created, params) => {
         if (projectId !== undefined && Number.isNaN(projectId) === false) {
            const projectNow = findProject({ projectId })
            const customerNow = findCustomerByProjectId(projectId)

            if (projectNow && customerNow) {
               const projectCopy = projectNow.clone()
               projectCopy.sessions = [...projectCopy.sessions, new TattooSession(created)]

               addProject(customerNow.id, projectCopy)
            }
         }

         setPendingSessions((prev) => prev.filter((session) => session.id !== params.pending.id))
         setAddSessionError(undefined)
      },
      onError: (error, params) => {
         setPendingSessions((prev) => prev.filter((session) => session.id !== params.pending.id))
         setAddSessionError(getAddSessionErrorMessage(error))
      }
   })

   if (!project || !customer) return <ProjectEmptyState />

   const currentProjectId = project.id
   const currentReferenceCount = project.references.length

   async function handleAddReferences(files: File[]) {
      const updatedProject = await updateProject(currentProjectId, { addReferences: files })

      if (updatedProject.references.length < currentReferenceCount + files.length) throw new Error('references_not_saved')

      const updatedCustomer = findCustomerByProjectId(currentProjectId)
      if (updatedCustomer) addProject(updatedCustomer.id, updatedProject)
   }

   async function handleRemoveReference(reference: ReferenceViewerItem) {
      const updatedProject = await updateProject(currentProjectId, { removeReferences: [reference.url] })

      if (updatedProject.references.length >= currentReferenceCount) throw new Error('reference_not_deleted')

      const updatedCustomer = findCustomerByProjectId(currentProjectId)
      if (updatedCustomer) addProject(updatedCustomer.id, updatedProject)
   }

   function handleAddSession(values: SessionFormValues) {
      if (projectId === undefined || Number.isNaN(projectId)) return
      if (values.artist_id === '') return

      const pending = new TattooSession({
         id: pendingSessionId.current,
         artist_id: values.artist_id,
         starts_at: values.starts_at,
         ends_at: values.ends_at,
         price: values.price,
         currency: values.currency,
         booking_fee: values.booking_fee,
         observations: values.observations ?? ''
      })

      pendingSessionId.current -= 1

      setAddSessionError(undefined)
      setIsAddSessionOpen(false)
      setPendingSessions((prev) => [...prev, pending])
      addSessionMutation.mutate({ pending, values })
   }

   return (
      <main className='mx-auto flex min-h-max w-full flex-col gap-4 p-4 md:px-8'>
         <ProjectHero
            project={project}
            customer={customer}
            sessions={project.sessions}
         />

         <div className='grid gap-4 lg:grid-cols-2'>
            <CustomerPanel customer={customer} />

            <ReferencesPanel
               references={project.references}
               onAdd={handleAddReferences}
               onRemove={handleRemoveReference}
            />
         </div>

         <SessionsPanel
            sessions={project.sessions}
            artists={artists}
            pendingSessions={pendingSessions}
            addSessionError={addSessionError}
            onAddSession={() => {
               setAddSessionError(undefined)
               setIsAddSessionOpen(true)
            }}
         />

         {(isAddSessionOpen === true) &&
            <AddSessionModal
               artists={artists}
               defaultArtistId={artists[0]?.id}
               onClose={() => setIsAddSessionOpen(false)}
               onSave={handleAddSession}
            />
         }
      </main>
   )
}

function getAddSessionErrorMessage(error: unknown): string {
   if (error instanceof Error && error.name === 'session_time_conflict') return 'La hora seleccionada ya está ocupada'
   if (error instanceof Error && error.name === 'invalid_artist') return 'La sesión debe tener un tatuador asociado'
   if (error instanceof Error && error.name === 'invalid_date') return 'La fecha de la sesión no es válida'

   return 'Error inesperado al agregar la sesión'
}
