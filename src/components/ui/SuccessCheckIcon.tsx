import { useEffect, useState } from 'react'

interface Props {
   duration?: number
}

export default function SuccessCheckIcon(props: Props) {
   const [isVisible, setIsVisible] = useState(true)
   const duration = props.duration ?? 0

   useEffect(() => {
      if(duration === 0) return

      const timer = setTimeout(() => setIsVisible(false), duration)

      return () => clearTimeout(timer)
   }, [props.duration])

   if (isVisible !== true) return null

   return (
      <svg fill="#ffffff" width='1em' height='1em' viewBox="-3.5 0 19 19" xmlns="http://www.w3.org/2000/svg" stroke="#ffffff">
         <g>
            <path d="M4.63 15.638a1.028 1.028 0 0 1-.79-.37L.36 11.09a1.03 1.03 0 1 1 1.58-1.316l2.535 3.043L9.958 3.32a1.029 1.029 0 0 1 1.783 1.03L5.52 15.122a1.03 1.03 0 0 1-.803.511.89.89 0 0 1-.088.004z" />
         </g>
      </svg>
   )
}

