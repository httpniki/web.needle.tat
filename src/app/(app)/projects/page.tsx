import type { Metadata } from 'next'

import { getArtistOptions } from '@/actions/artist-actions'
import { getProject } from '@/actions/project-actions'

import ProjectForm from './_components/ProjectForm'
import ProjectsView from './_components/ProjectsView'
import { ProjectFormProvider } from './_context/ProjectFormContext'

interface SearchParams {
   new?: 'true' | 'false'
   starts_date?: string
   ends_date?: string
   id?: string
   update?: 'true' | 'false'
}

interface Props {
   searchParams: Promise<SearchParams>
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
   const paramsObj = await searchParams

   if (paramsObj.new === 'true') return { title: 'Nuevo projecto - Needle.tat' }

   if (paramsObj.id) {
      return await getProject({ projectId: paramsObj.id })
         .then((res) => ({ title: res.projectName || 'Projecto - Needle.tat' }))
         .catch(() => ({ title: 'Projecto - Needle.tat' }))
   }

   return { title: 'Projectos - Needle.tat' }
}

export default async function ProjectsPage(props: Props) {
   const paramsObj = await props.searchParams
   const artists = await getArtistOptions()

   if (paramsObj.new === 'true') {
      return (
         <PageWrapper>
            <ProjectFormProvider
               starts_date={paramsObj.starts_date ? new Date(paramsObj.starts_date) : undefined}
               ends_date={paramsObj.ends_date ? new Date(paramsObj.ends_date) : undefined}
            >
               <ProjectForm artists={artists} />
            </ProjectFormProvider>
         </PageWrapper >
      )
   }

   return (
      <PageWrapper>
         <ProjectsView />
      </PageWrapper>
   )
}

function PageWrapper({ children }: { children: React.ReactNode }) {
   return (
      <main className='h-max w-full p-4 md:px-8'>
         {children}
      </main>
   )
}
