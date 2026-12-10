'use client'

import React, { createContext, useContext, useMemo, useState } from 'react'

import { TattooCalendar } from '@/domain/calendar/Calendar'
import Customer, { CustomerObject } from '@/domain/Customer'
import TattooProject, { TattooProjectObject } from '@/domain/TattooProject'
import TattooReference from '@/domain/TattooReference'
import TattooSession from '@/domain/TattooSession'

type CustomerInput = Customer | CustomerObject
type ProjectInput = TattooProject | TattooProjectObject

interface FindProjectParams {
   sessionId?: number
   projectId?: number
}

interface CustomersStoreState {
   customers: Customer[]
   setCustomers: (customers: CustomerInput[]) => void
}

const CustomersContext = createContext<CustomersStoreState | null>(null)

interface Props {
   children: React.ReactNode
   customers: CustomerObject[]
}


export default function CustomersProvider(props: Props) {
   const [customers, setCustomersState] = useState<Customer[]>(() => props.customers.map(c => c instanceof Customer ? c : new Customer({
      ...c,
      tattooProjects: c.tattooProjects.map(p => p instanceof TattooProject ? p : new TattooProject({
         ...p,
         sessions: p.sessions.map((s) => new TattooSession({ ...s })),
         references: p.references.map((r) => new TattooReference({ ...r }))
      }))
   })))

   function setCustomers(customers: CustomerInput[]) {
      setCustomersState(customers.map(c => c instanceof Customer ? c : new Customer({
         ...c,
         tattooProjects: c.tattooProjects.map(p => p instanceof TattooProject ? p : new TattooProject({
            ...p,
            sessions: p.sessions.map((s) => new TattooSession({ ...s })),
            references: p.references.map((r) => new TattooReference({ ...r }))
         }))
      })))
   }

   return (
      <CustomersContext.Provider value={{ customers, setCustomers }}>
         {props.children}
      </CustomersContext.Provider>
   )
}

function useCustomersContext(): CustomersStoreState {
   const context = useContext(CustomersContext)
   if (!context) throw new Error('CustomersContext not found')

   return context
}

export function useCustomers() {
   const { customers, setCustomers } = useCustomersContext()

   function addCustomer(customer: CustomerInput) {
      const newCustomer = customer instanceof Customer ? customer : new Customer({
         ...customer,
         tattooProjects: customer.tattooProjects.map(p => p instanceof TattooProject ? p : new TattooProject({
            ...p,
            sessions: p.sessions.map((s) => new TattooSession({ ...s })),
            references: p.references.map((r) => new TattooReference({ ...r }))
         }))
      })
      const exists = customers.some((c) => c.id === newCustomer.id)

      setCustomers(exists
         ? customers.map((c) => c.id === newCustomer.id ? newCustomer : c)
         : [...customers, newCustomer])
   }

   function findCustomer(id: number): Customer | undefined {
      return customers.find((c) => c.id === id)
   }

   function findCustomerByProjectId(projectId: number): Customer | undefined {
      return customers.find((c) => c.tattooProjects.some((p) => p.id === projectId))
   }

   return {
      customers,
      setCustomers,
      addCustomer,
      findCustomer,
      findCustomerByProjectId
   }
}

interface ProjectsParams {
   artistId?: string
}

export function useProjects(props?: ProjectsParams) {
   const { customers, setCustomers } = useCustomersContext()

   const projects = useMemo(() => {
      const allProjects = customers.flatMap((customer) => customer.tattooProjects)

      if (props?.artistId === undefined) return allProjects

      return allProjects.filter((project) =>
         project.sessions.some((s) => s.artist_id === props?.artistId),
      )
   }, [customers, props?.artistId])

   const calendar = useMemo(() => {
      const tattooCalendar = new TattooCalendar()
      const allSessions = projects.flatMap((project) => project.sessions)

      const filteredSessions = props?.artistId === undefined
         ? allSessions
         : allSessions.filter((s) => s.artist_id === props?.artistId)

      tattooCalendar.addSessions(filteredSessions)

      return tattooCalendar
   }, [projects, props?.artistId])

   function addProject(customerId: number, project: ProjectInput) {
      const newProject = (project instanceof TattooProject)
         ? project
         : new TattooProject({
            ...project,
            sessions: project.sessions.map((s) => new TattooSession({ ...s })),
            references: project.references.map((r) => new TattooReference({ ...r }))
         })

      setCustomers(customers.map((customer) => {
         if (customer.id !== customerId) return customer

         const customerCopy = customer.clone()
         const exists = customerCopy.tattooProjects.some((p) => p.id === newProject.id)

         customerCopy.tattooProjects = exists
            ? customerCopy.tattooProjects.map((p) => p.id === newProject.id ? newProject : p)
            : [...customerCopy.tattooProjects, newProject]

         return customerCopy
      }))
   }

   function getProjectsByCustomerId(customerId: number): TattooProject[] {
      return customers.find((customer) => customer.id === customerId)?.tattooProjects ?? []
   }

   function findProject(params: FindProjectParams): TattooProject | undefined {
      const { sessionId, projectId } = params

      if (projectId) return projects.find((p) => p.id === projectId)
      if (sessionId) return projects.find((p) => p.hasSession(sessionId))
   }

   return {
      projects,
      calendar,
      addProject,
      getProjectsByCustomerId,
      findProject
   }
}
