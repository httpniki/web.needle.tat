'use client'

import { useEffect, useState } from 'react'

interface Props {
   duration?: number
}

export default function ErrorIcon({ duration = 0 }: Props) {
   const [isVisible, setIsVisible] = useState(true)

   useEffect(() => {
      if (duration === 0) return

      const timer = setTimeout(() => setIsVisible(false), duration)

      return () => clearTimeout(timer)
   }, [duration])

   if (isVisible !== true) return null

   return (
      <svg
         fill='none'
         width='1em'
         height='1em'
         viewBox='0 0 24 24'
         xmlns='http://www.w3.org/2000/svg'
         stroke='#ef4444'
         strokeWidth='2'
         aria-hidden='true'
      >
         <path strokeLinecap='round' strokeLinejoin='round' d='M6 18 18 6M6 6l12 12' />
      </svg>
   )
}
