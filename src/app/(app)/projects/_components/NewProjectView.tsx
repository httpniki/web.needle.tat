'use client'

import { useMutation } from '@tanstack/react-query'
import { addHours, setHours, setMinutes } from 'date-fns'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'

import { updateCustomer as updateCustomerAction } from '@/actions/customer-actions'
import { createProject } from '@/actions/project-actions'
import Button from '@/components/ui/buttons/Button'
import Loader from '@/components/ui/Loader'
import type { ArtistOption } from '@/domain/artist/Artist'
import CustomerDomain, { CustomerObject } from '@/domain/Customer'
import TattooProject from '@/domain/TattooProject'
import TattooReference, { TattooReferenceObject } from '@/domain/TattooReference'
import TattooSession, { Currency, TattooSessionObject } from '@/domain/TattooSession'
import { ClassProperties } from '@/types/types'
import DomainException from '@/utils/exceptions/domain-exception'
import { isKeyOf } from '@/utils/utils'

import { usePageHeader } from '../../_components/AppShell'
import { useCustomers, useProjects } from '../../_context/CustomersContext'
import { useToast } from '../../_context/ToastContext'
import Customer from './project/Customer'
import ProjectDetails from './project/ProjectDetails'
import References from './project/References'
import Session from './project/Session'
import Sessions from './project/Sessions'

type ErrorState = {
   customer: {
      [K in keyof Omit<ClassProperties<CustomerDomain>, 'id'>]?: string
   }
   project: {
      [K in keyof Omit<ClassProperties<TattooProject>, 'id' | 'sessions' | 'references'>]?: string
   }
   sessions: ({
      [K in keyof Omit<ClassProperties<TattooProject['sessions'][number]>, 'id'>]?: string
   } & { id: number })[]
   references?: string
}

interface Props {
   artists: ArtistOption[]
   canAssignArtist: boolean
   starts_date?: Date
   ends_date?: Date
}

export default function NewProjectView(props: Props) {
   usePageHeader('Nuevo proyecto')

   const [project, setProject] = useState<TattooProject>(() => {
      const project = new TattooProject()
      const newSession = new TattooSession()
      const defaultArtistId = props.artists[0]?.id

      newSession.id = 1
      if (defaultArtistId) newSession.artist_id = defaultArtistId

      if (props.starts_date) newSession.starts_at = props.starts_date
      if (props.ends_date) newSession.ends_at = props.ends_date

      project.sessions = [newSession]

      return project
   })

   const [customer, setCustomer] = useState<CustomerDomain>(() => new CustomerDomain())

   const [errors, setErrors] = useState<ErrorState>({
      customer: {},
      project: {},
      sessions: []
   })

   const router = useRouter()
   const toast = useToast()
   const { calendar } = useProjects()
   const customerStore = useCustomers()

   const [loading, startTransition] = useTransition()

   const blacklistQuery = useMutation({
      mutationFn: async (blacklisted: boolean) => {
         if (!customer.id) throw new Error('Customer not found')

         const customerObject = customer.toObject()
         customerObject.blacklist = blacklisted
         
         customerStore.addCustomer(customerObject)
         
         setCustomer((current) => {
            const currentCopy = current.clone()
            currentCopy.blacklist = blacklisted
            return currentCopy
         })

         return await updateCustomerAction(customerObject.id, customerObject)
      }
   })

   function setSessionError(id: number, field: keyof typeof errors['sessions'][number], message: string) {
      let sessionErr = errors.sessions.find((s) => s.id === id)

      if (sessionErr) sessionErr[field as keyof Omit<typeof sessionErr, 'id'>] = message
      if (!sessionErr) sessionErr = { id, [field]: message }

      const updateSessions = errors.sessions.filter((s) => s.id !== id)
      updateSessions.push(sessionErr)

      setErrors({ ...errors, sessions: updateSessions })
   }

   function updateCustomer<K extends keyof Omit<CustomerObject, 'id'>>(key: K, value: NonNullable<CustomerObject[K]>) {
      let customerCopy = customer.clone()

      if (customerCopy.id) {
         const emptyCustomer = new CustomerDomain()
         customerCopy = emptyCustomer
      }

      try {
         switch (key) {
            case 'name':
               customerCopy.name = value as string
               break
            case 'username':
               customerCopy.username = value as string
               break
            case 'phone_number':
               customerCopy.phone_number = value as string
               break
            case 'email':
               customerCopy.email = value as string
               break
         }
      } catch (error: unknown) {
         if (!(error instanceof DomainException)) return toast.add({ title: 'Error', message: 'Error inesperado al actualizar el cliente', type: 'error' })

         if (error instanceof DomainException && isKeyOf(error.field, errors.customer)) {
            const customerErrors = { ...errors.customer }
            customerErrors[error.field] = error.message
            setErrors({ ...errors, customer: customerErrors })
            return
         }
      }

      setCustomer(customerCopy)
   }

   function selectCustomer(customer: CustomerObject) {
      if (!customer) return

      setCustomer(new CustomerDomain({
         id: customer.id,
         name: customer.name,
         username: customer.username,
         phone_number: customer.phone_number,
         email: customer.email,
         tattooProjects: [],
         blacklist: customer.blacklist,
         created_at: customer.created_at
      }))
   }

   async function addSession(session: TattooSessionObject) {
      if (!project) return toast.add({ title: 'Error', message: 'Proyecto no encontrado', type: 'error' })

      const newSession = new TattooSession(session)
      const projectCopy = project.clone()

      let isSlotOcuppied = calendar.isSlotOccupied(session.starts_at)
      let isHourOcuppied = project.isHourOccupied(session.starts_at)

      while (isSlotOcuppied || isHourOcuppied) {
         const newStartsAt = addHours(newSession.starts_at, 1)
         newSession.starts_at = newStartsAt

         isSlotOcuppied = calendar.isSlotOccupied(newStartsAt)
         isHourOcuppied = projectCopy.isHourOccupied(newStartsAt)
      }

      projectCopy.sessions.push(newSession)
      setProject(projectCopy)
   }

   async function removeSession(id: number) {
      if (!project) return toast.add({ title: 'Error', message: 'Proyecto no encontrado', type: 'error' })

      const projectCopy = project.clone()
      projectCopy.sessions = projectCopy.sessions.filter((s) => s.id !== id)

      setProject(projectCopy)
      if (errors.sessions.some((e) => e.id === id)) setErrors({ ...errors, sessions: errors.sessions.filter((s) => s.id !== id) })
   }

   async function updateSession(id: number, changes: Partial<TattooSessionObject>) {
      if (!project) return toast.add({ title: 'Error', message: 'Proyecto no encontrado', type: 'error' })

      const projectCopy = project.clone()
      const session = projectCopy.sessions.find((s) => s.id === id)

      if (!session) return toast.add({ title: 'Error', message: 'Sesión no encontrada', type: 'error' })

      for (const [key, value] of Object.entries(changes)) {
         try {
            switch (key) {
               case 'artist_id':
                  session.artist_id = value as string
                  break
               case 'date':
                  let newDate = value as Date
                  newDate = setHours(newDate, session.starts_at.getHours())
                  newDate = setMinutes(newDate, session.starts_at.getMinutes())
                  session.starts_at = newDate
                  break
               case 'starts_at':
                  session.starts_at = value as Date
                  break
               case 'ends_at':
                  session.ends_at = value as Date
                  break
               case 'observations':
                  session.observations = value as string
                  break
               case 'booking_fee':
                  session.booking_fee = value as number
                  break
               case 'price':
                  session.price = value as number
                  break
               case 'currency':
                  session.currency = value as Currency
                  break
            }
         } catch (error: unknown) {
            if (!(error instanceof DomainException)) return toast.add({ title: 'Error', message: 'Error inesperado al actualizar la sesión', type: 'error' })
            if (error instanceof DomainException) return setSessionError(id, error.field, error.message)
         }
      }

      projectCopy.sessions = projectCopy.sessions.map(s => s.id === session.id ? session : s)
      setProject(projectCopy)
   }

   async function addReference(reference: TattooReferenceObject) {
      if (!project) return toast.add({ title: 'Error', message: 'Proyecto no encontrado', type: 'error' })
      if (!reference.file) return toast.add({ title: 'Error', message: 'Archivo no encontrado', type: 'error' })

      const projectCopy = project.clone()
      const ref = new TattooReference(reference)

      projectCopy.references.push(ref)

      setProject(projectCopy)
   }

   async function removeReference(reference: TattooReferenceObject) {
      if (!project) return toast.add({ title: 'Error', message: 'Proyecto no encontrado', type: 'error' })
      if (!reference.url) return toast.add({ title: 'Error', message: 'URL no encontrada', type: 'error' })

      const projectCopy = project.clone()
      const ref = projectCopy.references.find((r) => r.url === reference.url)

      if (!ref) return toast.add({ title: 'Error', message: 'Referencia no encontrada', type: 'error' })

      projectCopy.references = projectCopy.references.filter((r) => r.url !== reference.url)
      setProject(projectCopy)
   }

   const disableSubmit = (() => {
      let disabled = false
      const emptyCustomer = new CustomerDomain()

      if (loading) disabled = true

      for (const key in errors) {
         const k = key as keyof typeof errors

         if (k === 'customer') {
            for (const key in errors.customer) {
               const k = key as keyof typeof errors.customer
               if (errors.customer[k]) disabled = true
            }
         }

         if (k === 'project') {
            for (const key in errors.project) {
               const k = key as keyof typeof errors.project
               if (errors.project[k]) disabled = true
            }
         }

         if (k === 'sessions') {
            errors.sessions.forEach((session) => {
               for (const key in session) {
                  if (key === 'id') continue
                  const k = key as keyof typeof session
                  if (session[k]) disabled = true
               }
            })
         }
      }

      if (project.sessions.length === 0) disabled = true
      if (project.sessions.some((session) => !session.artist_id)) disabled = true
      if (project.references.length === 0) disabled = true

      for (const key in customer) {
         const k = key as keyof typeof customer
         const v = customer[k]

         if (['_id', '_username', '_email'].includes(k)) continue

         if (v === emptyCustomer[k]) disabled = true
      }

      return disabled
   })()

   function submitForm() {
      if (disableSubmit) return

      startTransition(async () => {
         await createProject({ customer: customer.toObject(), project: project.toObject() })
            .then(({ customer }) => customerStore.addCustomer(customer))
            .catch((err) => {
               if (err.name === 'session_time_conflict') {
                  return toast.add({ title: 'Error', message: 'La hora de inicio de la sesión ya está ocupada', type: 'error' })
               }
               toast.add({ title: 'Error', message: 'Error inesperado al agregar el proyecto', type: 'error' })
            })
      })
   }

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
                  disabled={loading}
               >
                  Cancelar
               </Button>

               <Button
                  variant='filled'
                  className='w-min text-nowrap'
                  onClick={submitForm}
                  disabled={disableSubmit}
               >
                  Agregar
               </Button>
            </div>
         </header>

         {(loading) && <Loader size='24px' className='mx-auto my-24' />}

         {(!loading) &&
            <>
               <ProjectDetails
                  projectName={project.projectName}
                  defaultView='Input'
                  onChange={(value) => {
                     const projectCopy = project.clone()
                     projectCopy.projectName = value
                     setProject(projectCopy)
                  }}
               />

               <div className='flex h-max w-full flex-col gap-6 xl:flex-row'>
                  <Customer
                     customer={customer}
                     onChange={(key, value) => { updateCustomer(key, value) }}
                     onSelectCustomer={(customer) => selectCustomer(customer)}
                     enableEdit={false}
                     enableCustomerSearch={true}
                     view='Input'
                     errors={Object.keys(errors.customer).map(key => {
                        const k = key as keyof typeof errors.customer
                        const v = errors.customer[k]

                        if (!v) return null
                        if (k !== 'name' && k !== 'username' && k !== 'phone_number' && k !== 'email') return null

                        return { field: k, message: v }
                     }).filter(el => el !== null)}
                     blacklist={{
                        value: customer.blacklist,
                        onChange: (blacklist) => blacklistQuery.mutate(blacklist),
                        isLoading: blacklistQuery.isPending,
                        isSuccess: blacklistQuery.isSuccess,
                        error: blacklistQuery.isError ? 'Error al actualizar el cliente' : undefined
                     }}
                  />

                  <References
                     references={project.references}
                     onAddReference={(reference) => addReference(reference)}
                     onRemoveReference={(reference) => removeReference(reference)}
                     errors={errors.references}
                     enableEdit
                  />
               </div>

               <Sessions
                  onAddSession={(session) => addSession(session)}
                  defaultArtistId={props.artists[0]?.id}
                  enableEdit
               >
                  {project.sessions.map((session, index) => (
                     <Session
                        key={session.id}
                        session={session}
                        artists={props.artists}
                        canAssignArtist={props.canAssignArtist}
                        index={index}
                        onDelete={(id) => removeSession(id)}
                        onChange={(changes) => updateSession(session.id, changes)}
                        enableEdit
                        defaultView='Input'
                        errors={(errors.sessions.some(el => el.id === session.id))
                           ? Object.keys(errors.sessions.find(el => el.id === session.id) ?? {}).map(key => {
                              const k = key as keyof ErrorState['sessions'][number]
                              const v = errors.sessions.find(el => el.id === session.id)?.[k]

                              if (!v || k === 'id' || typeof v === 'number') return null

                              return { field: k, message: v }
                           }).filter(el => el !== null)
                           : []
                        }
                     />
                  ))}
               </Sessions>
            </>
         }
      </form>
   )
}
