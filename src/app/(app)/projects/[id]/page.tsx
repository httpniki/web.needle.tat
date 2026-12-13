'use client'

import { useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'

import { getArtistOptions } from '@/actions/artist-actions'
import { usePageHeader } from '@/app/(app)/_components/AppShell'
import { useCustomers, useProjects } from '@/app/(app)/_context/CustomersContext'

import CustomerPanel from './_components/CustomerPanel'
import ProjectEmptyState from './_components/ProjectEmptyState'
import ProjectHero from './_components/ProjectHero'
import ReferencesPanel from './_components/ReferencesPanel'
import SessionsPanel from './_components/SessionsPanel'

export default function ProjectDetailPage() {
   const params = useParams()
   const { findProject } = useProjects()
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

   return (
      <main className='mx-auto flex min-h-max w-full flex-col gap-4 p-4 md:px-8'>
         <ProjectHero
            project={project}
            customer={customer}
            sessions={project.sessions}
         />

         <div className='grid gap-4 lg:grid-cols-2'>
            <CustomerPanel customer={customer} />

            <ReferencesPanel projectId={project.id} references={project.references} />
         </div>

         <SessionsPanel
            sessions={project.sessions}
            artists={artists}
         />
      </main>
   )
}
