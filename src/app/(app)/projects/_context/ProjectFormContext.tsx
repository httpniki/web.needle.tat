'use client'

import { addHours, setHours, setMinutes } from 'date-fns'
import { createContext, useContext, useState } from 'react'

import Customer, { CustomerObject } from '@/domain/Customer'
import TattooProject from '@/domain/TattooProject'
import TattooReference, { TattooReferenceObject } from '@/domain/TattooReference'
import TattooSession, { Currency } from '@/domain/TattooSession'
import { ClassProperties } from '@/types/types'
import DomainException from '@/utils/exceptions/domain-exception'

import { useArtist } from '../../_context/ArtistContext'
import { useProjects } from '../../_context/CustomersContext'
import { useToast } from '../../_context/ToastContext'

type SessionErrField = keyof Omit<ClassProperties<TattooSession>, 'id' | 'artist_id' | 'starts_at' | 'ends_at' | 'canceled'> | 'date'

const SESSION_ERR_FIELD_SET: Record<SessionErrField, boolean> = {
   booking_fee: true,
   currency: true,
   date: true,
   observations: true,
   price: true,
   status: true
}

const SESSION_ERR_FIELD_LIST: SessionErrField[] = Object.keys(SESSION_ERR_FIELD_SET) as SessionErrField[]

type CustomerErrField = keyof Pick<ClassProperties<Customer>, 'name' | 'username' | 'phone_number' | 'email'>

const CUSTOMER_ERR_FIELD_SET: Record<CustomerErrField, boolean> = {
   name: true,
   email: true,
   phone_number: true,
   username: true
}

const CUSTOMER_ERR_FIELD_LIST: CustomerErrField[] = Object.keys(CUSTOMER_ERR_FIELD_SET) as CustomerErrField[]

type ReferenceError = {
   url: string
   message: string
}

type SessionError = {
   session_id: number
   message: string
   field: SessionErrField
}

type CustomerError = {
   field: CustomerErrField
   message: string
}

type StoreState = {
   project: TattooProject
   customer: Customer
   errors: {
      references: {
         state: ReferenceError[]
         setError: (url: string, message: string) => void
      }
      sessions: {
         state: SessionError[]
         setError: (sessionId: number, field: SessionErrField, message: string) => void
      }
      customer: {
         state: CustomerError[]
         setError: (field: CustomerErrField, message: string) => void
      }
   }
}

type StoreActions = {
   setProject: (project: TattooProject) => void
   addSession: (session: TattooSession) => void
   deleteSession: (sessionId: number) => void
   updateSession: (session: TattooSession) => void
   addReference: (reference: TattooReferenceObject) => void
   deleteReference: (reference: TattooReferenceObject) => void
   setCustomer: (customer: CustomerObject) => void
   updateCustomer: (customer: Customer) => void
}

type Store = StoreState & StoreActions

export const ProjectFormContext = createContext<Store | null>(null)

interface ProjectFormProviderProps {
   children: React.ReactNode
   starts_date?: Date
   ends_date?: Date
}

export function ProjectFormProvider({ children, starts_date, ends_date }: ProjectFormProviderProps) {
   const projectsStore = useProjects()
   const artist = useArtist()

   const [initialState] = useState(() => {
      const project = new TattooProject()
      const newSession = new TattooSession()
      const sessionErrors: SessionError[] = []

      if (!artist) throw new Error('Current artist not found')

      newSession.artist_id = artist.id
      newSession.id = 1

      if (starts_date) {
         const isHourOccupied = projectsStore.calendar.isSlotOccupied(starts_date, ends_date)

         newSession.starts_at = starts_date

         if (ends_date) newSession.ends_at = ends_date
         if (isHourOccupied) {
            sessionErrors.push({
               session_id: newSession.id,
               field: 'date',
               message: 'La fecha seleccionada ya está ocupada.'
            })
         }
      }

      project.sessions = [newSession]

      return { project, sessionErrors }
   })

   const [project, setProjectState] = useState(initialState.project)
   const [customer, setCustomerState] = useState(() => new Customer())

   const [referenceErrors, setReferenceErrors] = useState<ReferenceError[]>([])
   const [sessionErrors, setSessionErrors] = useState<SessionError[]>(initialState.sessionErrors)
   const [customerErrors, setCustomerErrors] = useState<CustomerError[]>([])

   function setProject(newProject: TattooProject) {
      setProjectState(newProject)
   }

   function addSession(session: TattooSession) {
      setProjectState((current) => {
         const projectCopy = current.clone()
         projectCopy.sessions = [...projectCopy.sessions, session]

         return projectCopy
      })
   }

   function updateSession(session: TattooSession) {
      setProjectState((current) => {
         const projectCopy = current.clone()

         projectCopy.sessions = projectCopy.sessions.map(s => s.id === session.id ? session : s)

         return projectCopy
      })
   }

   function deleteSession(sessionId: number) {
      setProjectState((current) => {
         const projectCopy = current.clone()

         projectCopy.sessions = projectCopy.sessions.filter(el => el.id !== sessionId)

         return projectCopy
      })
   }

   function addReference(reference: TattooReferenceObject) {
      setProjectState((current) => {
         const projectCopy = current.clone()
         const ref = new TattooReference(reference)

         projectCopy.references.push(ref)

         return projectCopy
      })
   }

   function deleteReference(reference: TattooReferenceObject) {
      setProjectState((current) => {
         const projectCopy = current.clone()

         projectCopy.references = projectCopy.references.filter(ref => ref.url !== reference.url)

         return projectCopy
      })
   }

   function setCustomer(newCustomer: CustomerObject) {
      const cust = new Customer({
         id: newCustomer.id,
         name: newCustomer.name,
         username: newCustomer.username,
         phone_number: newCustomer.phone_number,
         email: newCustomer.email,
         tattooProjects: [],
         blacklist: newCustomer.blacklist,
         created_at: newCustomer.created_at
      })

      setCustomerState(cust)
   }

   function updateCustomer(newCustomer: Customer) {
      setCustomer(newCustomer)
   }

   return (
      <ProjectFormContext.Provider
         value={{
            project,
            customer,
            errors: {
               references: {
                  state: referenceErrors,
                  setError: (url, message) => {
                     setReferenceErrors((current) => {
                        let errors = current.filter(err => err.url === url)

                        if (message.length > 0) errors.push({ url, message })
                        else errors = errors.filter(el => el.url !== url)

                        return errors
                     })
                  }
               },
               sessions: {
                  state: sessionErrors,
                  setError: (sessionId, field, message) => {
                     setSessionErrors((current) => {
                        let errors = current.filter(session => sessionId === session.session_id && field === session.field)

                        if (message.length > 0) errors.push({ session_id: sessionId, message, field })
                        else errors = errors.filter(el => el.field !== field && el.session_id !== sessionId)

                        return [...errors]
                     })
                  }
               },
               customer: {
                  state: customerErrors,
                  setError: (field, message) => {
                     setCustomerErrors((current) => {
                        let errors = current.filter(el => el.field === field)

                        if (message.length > 0) errors.push({ field, message })
                        else errors = errors.filter(el => el.field !== field)

                        return [...errors]
                     })
                  }
               }
            },
            setProject,
            addSession,
            updateSession,
            deleteSession,
            addReference,
            deleteReference,
            setCustomer,
            updateCustomer
         }}
      >
         {children}
      </ProjectFormContext.Provider>
   )
}

export function useCreateProject() {
   const store = useContext(ProjectFormContext)

   if (!store) throw new Error('CreateProjectProvider no encontrado')

   return store
}

export function useProjectActions() {
   const store = useCreateProject()

   async function addReference(reference: TattooReferenceObject) {
      store.addReference(reference)

      store.errors.references.setError('', '')
   }

   async function removeReference(reference: TattooReferenceObject) {
      store.deleteReference(reference)

      if (store.project.references.length - 1 === 0) {
         store.errors.references.setError('', 'El projecto debe tener al menos una referencia')
      }
   }

   return {
      addReference,
      removeReference
   }
}

export function useSessionActions(props: { artist_id: string }) {
   const store = useCreateProject()

   const projectsStore = useProjects({ artistId: props?.artist_id })
   const toast = useToast()

   function addSession(artist_id: string) {
      const newSession = new TattooSession()

      newSession.id = store.project.sessions.length + 1
      newSession.artist_id = artist_id

      const now = new Date()

      let isSlotOcuppied = projectsStore.calendar.isSlotOccupied(now)
      let isHourOcuppied = store.project.isHourOccupied(now)

      while (isSlotOcuppied || isHourOcuppied) {
         const newStartsAt = addHours(newSession.starts_at, 1)
         newSession.starts_at = newStartsAt

         isSlotOcuppied = projectsStore.calendar.isSlotOccupied(newStartsAt)
         isHourOcuppied = store.project.isHourOccupied(newStartsAt)
      }

      store.addSession(newSession)
   }

   function deleteSession(sessionId: number) {
      store.deleteSession(sessionId)
   }

   function updateSession(id: number, changes: Partial<Omit<ClassProperties<TattooSession>, 'id'>>) {
      const session = store.project.sessions.find((s) => s.id === id)

      if (!session) return toast.add({ type: 'error', message: 'Error inesperado al actualizar la sesion' })

      const sessionCopy = session.clone()

      try {
         for (const [key, value] of Object.entries(changes)) {
            switch (key) {
               case 'artist_id':
                  sessionCopy.artist_id = value as string
                  break
               case 'date':
                  let newDate = value as Date
                  newDate = setHours(newDate, sessionCopy.starts_at.getHours())
                  newDate = setMinutes(newDate, sessionCopy.starts_at.getMinutes())
                  sessionCopy.starts_at = newDate
                  break
               case 'starts_at':
                  sessionCopy.starts_at = value as Date
                  break
               case 'ends_at':
                  sessionCopy.ends_at = value as Date
                  break
               case 'observations':
                  sessionCopy.observations = value as string
                  break
               case 'booking_fee':
                  sessionCopy.booking_fee = value as number
                  break
               case 'price':
                  sessionCopy.price = value as number
                  break
               case 'currency':
                  sessionCopy.currency = value as Currency
                  break
            }
         }

         // Clear errors
         for (const [key] of Object.entries(changes)) {
            let k = key as SessionErrField

            if (key === 'starts_at' || key === 'ends_at') k = 'date'

            if (!['starts_at', 'ends_at'].includes(key) && !SESSION_ERR_FIELD_LIST.includes(k)) {
               return toast.add({ message: 'Error inesperado al actualizar la sesion', type: 'error' })
            }

            store.errors.sessions.setError(id, k, '')
         }
      } catch (error: unknown) {
         if (!(error instanceof DomainException)) return toast.add({ title: 'Error', message: 'Error inesperado al actualizar la sesión', type: 'error' })

         if (error instanceof DomainException) {
            let field: SessionErrField = error.field

            if (error.field === 'starts_at' || error.field === 'ends_at') field = 'date'
            if (!['starts_at', 'ends_at'].includes(error.field) && SESSION_ERR_FIELD_LIST.includes(error.field)) field = error.field
            else toast.add({ message: 'Error inesperado al actualizar la sesion', type: 'error' })

            return store.errors.sessions.setError(id, field, error.message)
         }
      }

      store.updateSession(sessionCopy)
   }

   return {
      addSession,
      updateSession,
      deleteSession
   }
}

export function useCustomerActions() {
   const store = useCreateProject()

   const toast = useToast()

   function setCustomer(customer: CustomerObject) {
      store.setCustomer(customer)
   }

   function updateCustomer(changes: Partial<Pick<ClassProperties<Customer>, 'name' | 'phone_number' | 'username' | 'email'>>) {
      let customer = store.customer.clone()

      if (customer.id) {
         const emptyCustomer = new Customer()
         customer = emptyCustomer
      }

      try {
         for (const [key, value] of Object.entries(changes)) {
            switch (key) {
               case 'name':
                  customer.name = value as string
                  break
               case 'username':
                  customer.username = value as string
                  break
               case 'phone_number':
                  customer.phone_number = value as string
                  break
               case 'email':
                  customer.email = value as string
                  break
            }
         }

         store.setCustomer(customer)

         // Clear errors
         for (const [key] of Object.entries(changes)) {
            const k = key as CustomerErrField

            if (!CUSTOMER_ERR_FIELD_LIST.includes(k)) {
               return toast.add({ message: 'Error inesperado al actualizar el cliente', type: 'error' })
            }

            store.errors.customer.setError(k, '')
         }

      } catch (error: unknown) {
         if (!(error instanceof DomainException)) return toast.add({ title: 'Error', message: 'Error inesperado al actualizar el cliente', type: 'error' })

         if (error instanceof DomainException) {
            let field: CustomerErrField = error.field

            if (!CUSTOMER_ERR_FIELD_LIST.includes(error.field)) {
               return toast.add({ message: 'Error inesperado al actualizar el cliente', type: 'error' })
            }

            return store.errors.customer.setError(field, error.message)
         }
      }
   }

   return {
      setCustomer,
      updateCustomer
   }
}
