'use client'

import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

import { updateCustomer as updateCustomerAction } from '@/actions/customer-actions'
import { createProject } from '@/actions/project-actions'
import Button from '@/components/ui/buttons/Button'
import Loader from '@/components/ui/Loader'
import type { ArtistOption } from '@/domain/artist/Artist'
import CustomerDomain from '@/domain/Customer'
import type { TattooSessionObject } from '@/domain/TattooSession'

import { usePageHeader } from '../../_components/AppShell'
import { useArtist } from '../../_context/ArtistContext'
import { useCustomers, useProjects } from '../../_context/CustomersContext'
import { useToast } from '../../_context/ToastContext'
import { useCreateProject, useCustomerActions, useProjectActions, useSessionActions } from '../_context/CreateProjectContext'
import Customer from './project/Customer'
import ProjectDetails from './project/ProjectDetails'
import References from './project/References'
import Session from './project/Session'
import Sessions from './project/Sessions'

interface Props {
   artists: ArtistOption[]
}

export default function NewProjectView(props: Props) {
   usePageHeader('Nuevo proyecto')

   const artist = useArtist()
   const store = useCreateProject()

   const customerActions = useCustomerActions()
   const sessionActions = useSessionActions({ artist_id: artist?.id ?? '' })
   const projectActions = useProjectActions()

   const router = useRouter()
   const toast = useToast()

   const customerStore = useCustomers()
    const projectStore = useProjects({ artistId: artist?.id })

   const blacklistMutation = useMutation({
      mutationFn: async (blacklisted: boolean) => {
         if (!store.customer.id) throw new Error('Customer not found')

         const customer = store.customer.toObject()
         customer.blacklist = blacklisted

         customerStore.addCustomer(customer)
         store.setCustomer(customer)

         return await updateCustomerAction(customer.id, customer)
      }
   })

   const submitMutation = useMutation({
      mutationFn: async () => await createProject({
         customer: store.customer.toObject(),
         project: store.project.toObject()
      }),
      onSuccess: ({ project, customer }) => {
         customerStore.addCustomer(customer)
         projectStore.addProject(customer.id, project)

         toast.add({ title: 'Proyecto agregado', message: 'El proyecto se ha agregado correctamente', type: 'success' })
         router.push(`/projects?id=${project.id}`)
      },
      onError: (err) => {
         if (err.name === 'session_time_conflict') return toast.add({ title: 'Error', message: 'La hora de inicio de la sesión ya está ocupada', type: 'error' })

         toast.add({ title: 'Error', message: 'Error inesperado al agregar el proyecto', type: 'error' })
      }
   })

   const disableSubmit = (() => {
      let disabled = false
      const emptyCustomer = new CustomerDomain()

      if (submitMutation.isPending) disabled = true

      if (store.errors.customer.state.length > 0 || store.errors.sessions.state.length > 0) disabled = true
      if (store.project.sessions.length === 0) disabled = true
      if (store.project.references.length === 0) disabled = true

      for (const key in store.customer) {
         const k = key as keyof typeof store.customer
         const v = store.customer[k]

         if (!['email', 'phone_number', 'name'].includes(k)) continue
         if (v === emptyCustomer[k]) disabled = true
      }

      return disabled
   })()

   return (
      <form onSubmit={(e) => e.preventDefault()} className="flex w-full flex-col gap-6">
         <header className="mt-4 flex items-start justify-between gap-4">
            <div className='flex flex-col gap-1'>
               <h1 className='text-2xl font-bold'>
                  Nuevo proyecto
               </h1>

               <p className='text-sm text-gray-400'>
                  Crea un nuevo proyecto y agenda su primera sesión.
               </p>
            </div>

            <div className='flex items-center gap-2'>
               <Button
                  variant='filled'
                  className='w-min text-nowrap'
                  onClick={() => router.back()}
                  disabled={submitMutation.isPending}
               >
                  Cancelar
               </Button>

               <Button
                  variant='filled'
                  className='w-min text-nowrap'
                  onClick={() => submitMutation.mutate()}
                  disabled={disableSubmit}
               >
                  Agregar
               </Button>
            </div>
         </header>

         {(submitMutation.isPending || submitMutation.isSuccess) && <Loader size='24px' className='mx-auto my-24' />}

         {(!submitMutation.isPending && !submitMutation.isSuccess) &&
            <>
               <ProjectDetails
                  projectName={store.project.projectName}
                  defaultView='Input'
                  onChange={(value) => {
                     const projectCopy = store.project.clone()
                     projectCopy.projectName = value
                     store.setProject(projectCopy)
                  }}
               />

               <div className='flex h-max w-full flex-col gap-6 xl:flex-row'>
                  <Customer
                     customer={store.customer}
                     onChange={(key, value) => customerActions.updateCustomer({ [key]: value })}
                     onSelectCustomer={(customer) => customerActions.setCustomer(customer)}
                     enableEdit={false}
                     enableCustomerSearch={true}
                     view='Input'
                     errors={store.errors.customer.state}
                     blacklist={{
                        value: store.customer.blacklist,
                        onChange: (blacklist) => blacklistMutation.mutate(blacklist),
                        isLoading: blacklistMutation.isPending,
                        isSuccess: blacklistMutation.isSuccess,
                        error: blacklistMutation.isError ? 'Error al actualizar el cliente' : undefined
                     }}
                  />

                  <References
                     references={store.project.references}
                     onAddReference={(reference) => projectActions.addReference(reference)}
                     onRemoveReference={(reference) => projectActions.removeReference(reference)}
                     errors={store.errors.references.state[0]?.message}
                     enableEdit
                  />
               </div>

               <Sessions
                  onAddSession={(session) => sessionActions.addSession(session.artist_id)}
                  defaultArtistId={props.artists[0]?.id}
                  enableEdit
               >
                  {store.project.sessions.map((session, index) => (
                     <Session
                        key={session.id}
                        session={session}
                        artists={props.artists}
                        canAssignArtist={artist?.app_metadata.role === 'owner'}
                        index={index}
                        onDelete={(id) => sessionActions.deleteSession(id)}
                        onChange={(changes) => sessionActions.updateSession(session.id, changes)}
                        enableEdit
                        defaultView='Input'
                        errors={store.errors.sessions.state
                           .filter((error) => error.session_id === session.id)
                           .map(({ field, message }) => ({
                              field: (field === 'date' ? 'starts_at' : field) as keyof Omit<TattooSessionObject, 'id'>,
                              message
                           }))
                        }
                     />
                  ))}
               </Sessions>
            </>
         }
      </form>
   )
}
