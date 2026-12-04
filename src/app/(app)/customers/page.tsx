'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'

import { usePageHeader } from '@/app/(app)/_components/AppShell'
import { useCustomers, useProjects } from '@/app/(app)/_context/CustomersContext'
import SearchBar from '@/components/ui/SearchBar'
import CustomerDomain from '@/domain/Customer'

export default function CustomerPage() {
   usePageHeader('Clientes')

   const projectStore = useProjects()
   const customersStore = useCustomers()
   const [query, setQuery] = useState('')
   const [showBlacklistOnly, setShowBlacklistOnly] = useState(false)

   const customers = useMemo(() => {
      const customersMap: Map<number, CustomerDomain> = new Map()

      customersStore.customers.forEach((customer) => {
         customersMap.set(customer.id, customer)
      })

      return Array
         .from(customersMap.values())
         .map((customer) => {
            const customerProjects = customer.tattooProjects
            const customerSessionsCount = customerProjects.reduce((acc, p) => acc + p.sessions.length, 0)

            return {
               id: customer.id,
               name: customer.name,
               username: customer.username,
               phone_number: customer.phone_number,
               email: customer.email,
               projects: customerProjects.length,
               sessions: customerSessionsCount,
               blacklist: customer.blacklist
            }
         })
   }, [projectStore.projects])

   const filteredCustomers = useMemo(() => {
      const term = query.trim()

      return customers.filter((customer) => {
         if (showBlacklistOnly === true && customer.blacklist !== true) return false
         if (!term) return true

         return matchesCustomer(customer, term)
      })
   }, [customers, query, showBlacklistOnly])

   return (
      <main className='flex min-h-max w-full flex-col gap-4 p-4 md:px-8'>
         <header className='mt-4 flex items-start justify-between gap-4'>
            <div className='flex flex-col gap-1'>
               <h1 className='text-2xl font-bold'>
                  Clientes
               </h1>

               <p className='text-sm text-gray-400'>
                  Clientes registrados en el estudio.
               </p>
            </div>
         </header>

         <SearchBar
            placeholder='Buscar cliente...'
            onChange={(event) => setQuery(event.target.value)}
         />

         <section className='flex flex-wrap gap-2'>
            <FilterChip
               active={showBlacklistOnly === false}
               label='Todos'
               onClick={() => setShowBlacklistOnly(false)}
            />

            <FilterChip
               active={showBlacklistOnly === true}
               label='Blacklist'
               onClick={() => setShowBlacklistOnly(true)}
            />
         </section>

         {(filteredCustomers.length === 0) &&
            <p className='text-sm text-gray-400'>
               {(showBlacklistOnly === true) ? 'No se encontraron clientes en la blacklist.' : 'No se encontraron clientes.'}
            </p>
         }

         <ul className='grid gap-2 md:grid-cols-[repeat(auto-fill,minmax(400px,1fr))]'>
            {filteredCustomers.map((customer) => (
               <li key={customer.id}>
                  <CustomerCard
                     id={customer.id}
                     name={customer.name}
                     phone_number={customer.phone_number}
                     email={customer.email}
                     projects={customer.projects}
                     sessions={customer.sessions}
                     blacklist={customer.blacklist}
                  />
               </li>
            ))}
         </ul>
      </main>
   )
}

interface CustomerCardProps {
   id: number
   name: string
   phone_number: string
   email?: string
   projects: number
   sessions: number
   blacklist: boolean
}

function CustomerCard(props: CustomerCardProps) {
   return (
      <Link
         href={`/customers/${props.id}`}
         className='group flex size-full cursor-pointer flex-col justify-between rounded-md border border-gray-primary bg-black-secondary p-4 shadow-lg transition-all hover:border-white/40'
      >
         <div className='flex items-center justify-between'>
            <section className='flex min-w-0 items-center gap-3'>
               <div className='flex size-10 shrink-0 items-center justify-center rounded-full border border-gray-primary bg-neutral-900 text-white'>
                  <svg className='size-5' viewBox="0 0 24 24" fill="currentColor">
                     <path d="M12 4C10.3431 4 9 5.34315 9 7C9 8.65685 10.3431 10 12 10C13.6569 10 15 8.65685 15 7C15 5.34315 13.6569 4 12 4ZM7 7C7 4.23858 9.23858 2 12 2C14.7614 2 17 4.23858 17 7C17 9.76142 14.7614 12 12 12C9.23858 12 7 9.76142 7 7ZM12.0001 15C8.3441 15 5.5 17.7501 5.5 20.9999C5.5 21.5522 5.05228 21.9999 4.5 21.9999C3.94772 21.9999 3.5 21.5522 3.5 20.9999C3.5 16.5178 7.37176 13 12.0001 13C16.6283 13 20.5 16.5179 20.5 20.9999C20.5 21.5522 20.0523 21.9999 19.5 21.9999C18.9477 21.9999 18.5 21.5522 18.5 20.9999C18.5 17.7502 15.656 15 12.0001 15Z" fill="currentColor" />
                  </svg>
               </div>

               <div className='flex min-w-0 flex-col gap-0.5'>
                  <div className='flex min-w-0 items-center gap-2'>
                     <h1 className='truncate text-base font-semibold text-white'>{props.name}</h1>
                     {props.blacklist && <p className='rounded-md border-gray-primary bg-black-primary px-2 py-1 text-sm'>Blacklist</p>}
                  </div>

                  <p className='truncate text-xs text-gray-400'>
                     {props.phone_number}
                  </p>

                  <p className='truncate text-xs text-gray-400'>
                     {props.email ? props.email : 'Sin email registrado'}
                  </p>
               </div>
            </section>

            <svg className='size-5 shrink-0 text-gray-500 group-hover:opacity-80' fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
               <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
         </div>

         <section className='mt-4 flex items-center gap-2 border-t border-gray-primary/80 pt-4 text-xs text-gray-300'>
            <div className='flex items-center gap-1.5 rounded-md border border-gray-primary/50 bg-neutral-900/80 px-2.5 py-1.5'>
               <span className='font-mono font-semibold text-white'>{props.projects}</span>
               <span className='text-gray-400'>Proyectos</span>
            </div>

            <div className='flex items-center gap-1.5 rounded-md border border-gray-primary/50 bg-neutral-900/80 px-2.5 py-1.5'>
               <span className='font-mono font-semibold text-white'>{props.sessions}</span>
               <span className='text-gray-400'>Sesiones</span>
            </div>
         </section>
      </Link>
   )
}

interface FilterChipProps {
   active: boolean
   label: string
   onClick: () => void
}

function FilterChip(props: FilterChipProps) {
   return (
      <button
         type='button'
         aria-pressed={props.active}
         className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs transition-colors ${props.active === true ? 'border-white/40 bg-gray-primary text-white' : 'border-gray-primary bg-black-secondary text-gray-400 hover:text-white'}`}
         onClick={props.onClick}
      >
         {props.label}
      </button>
   )
}

function matchesCustomer(
   customer: Pick<CustomerDomain, 'name' | 'username' | 'phone_number' | 'email'>,
   query: string
) {
   const term = normalize(query)

   const customerText = normalize(
      `${customer.name} ${customer.username ?? ''} ${customer.phone_number} ${customer.email ?? ''}`
   )

   return customerText.includes(term)
}

function normalize(value: string) {
   return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
}
