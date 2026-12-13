'use client'

import { useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'

import { getArtistOptions } from '@/actions/artist-actions'
import { updateProject } from '@/actions/project-actions'
import { usePageHeader } from '@/app/(app)/_components/AppShell'
import { useCustomers, useProjects } from '@/app/(app)/_context/CustomersContext'

import ReferencesPanel from '../_components/project/ReferencesPanel'
import type { ReferenceViewerItem } from '../_components/project/ReferenceViewer'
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
         />
      </main>
   )
}
