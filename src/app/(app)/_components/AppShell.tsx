'use client'

import { type ReadonlyURLSearchParams, usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

import Navbar from './Navbar'
import Topbar, { type AccountSummary, type PathItem } from './Topbar'

const NAVBAR_HIDDEN_KEY = 'navbar-hidden'

function getPathItems(pathname: string, searchParams: ReadonlyURLSearchParams): PathItem[] {
   if (pathname === '/') return []

   const rawSegments = pathname.split('/').filter((segment) => segment !== '')
   const items: PathItem[] = [{ label: 'inicio', href: '/' }]

   rawSegments.forEach((rawSegment, index) => {
      items.push({
         label: decodeURIComponent(rawSegment),
         href: `/${rawSegments.slice(0, index + 1).join('/')}`
      })
   })

   const activeQueryEntries = [...searchParams.entries()]
      .filter(([, value]) => value !== '' && value !== 'false')

   activeQueryEntries.forEach(([key], index) => {
      const cumulativeQuery = new URLSearchParams(activeQueryEntries.slice(0, index + 1)).toString()
      const basePath = rawSegments.length === 0 ? '/' : pathname
      const separator = basePath.includes('?') ? '&' : '?'

      items.push({
         label: key,
         href: `${basePath}${separator}${cumulativeQuery}`
      })
   })

   return items
}

interface AppShellProps {
   children: React.ReactNode
   account: AccountSummary
}

export default function AppShell({ children, account }: AppShellProps) {
   const [hidden, setHidden] = useState(false)
   const pathname = usePathname()
   const searchParams = useSearchParams()
   const path = getPathItems(pathname, searchParams)

   useEffect(() => {
      const stored = localStorage.getItem(NAVBAR_HIDDEN_KEY)
      if (stored === null) return

      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHidden(stored === 'true')
   }, [])

   function toggleNavbar() {
      const nextHidden = !hidden

      setHidden(nextHidden)
      localStorage.setItem(NAVBAR_HIDDEN_KEY, String(nextHidden))
   }

   return (
      <div className='flex min-h-0 flex-1 flex-col-reverse bg-black-primary md:flex-row'>
         <Navbar hidden={hidden} isOwner={account.role === 'owner'} />

         <div className='flex min-h-0 min-w-0 flex-1 flex-col bg-black-primary'>
            <Topbar hidden={hidden} path={path} account={account} onToggle={toggleNavbar} />

            <div className='relative flex min-h-0 min-w-0 flex-1 overflow-y-auto'>
               {children}
            </div>
         </div>
      </div>
   )
}
