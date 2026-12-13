'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'

export default function NewAppointmentBtn() {
   const router = useRouter()
   const pathname = usePathname()
   const searchParams = useSearchParams()

   if (pathname.startsWith('/projects/') || (pathname === '/projects' && searchParams.get('new'))) return null

   return (
      <button
         className="fixed right-4 bottom-20 z-12 flex aspect-square w-12 cursor-pointer items-center justify-center rounded-full border border-gray-primary bg-black-primary shadow-[0_0_10px_#ffffff10] transition-colors duration-200 hover:opacity-80 md:bottom-8"
         onClick={() => router.push('/projects?new=true')}
      >
         <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" width="1em" height="1em">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
         </svg>
      </button>
   )
}
