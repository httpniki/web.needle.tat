import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import RenderModal from '@/components/RenderModal'

interface Props {
   positionX: number
   positionY: number
   children: React.ReactNode
   onClickOutside?: () => void
}

export default function ContextMenu(props: Props) {
   const menuRef = useRef<HTMLDivElement>(null)
   const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 768)
   const [desktopTop, setDesktopTop] = useState(props.positionY)

   useEffect(() => {
      const onResize = () => setIsDesktop(window.innerWidth >= 768)

      window.addEventListener('resize', onResize)
      return () => window.removeEventListener('resize', onResize)
   }, [])

   useLayoutEffect(() => {
      if (isDesktop !== true || menuRef.current === null) return

      const menuHeight = menuRef.current.getBoundingClientRect().height
      const top = Math.max(0, Math.min(props.positionY, window.innerHeight - menuHeight))

      setDesktopTop(top)
   }, [isDesktop, props.positionY, props.children])

   return (
      <RenderModal
         onClickOutside={() => props.onClickOutside?.()}
         className='md:bg-black/0'
      >
         <div
            ref={menuRef}
            id='context-menu'
            style={isDesktop ? { left: props.positionX, top: desktopTop } : undefined}
            className={'absolute inset-x-0 bottom-0 flex flex-col gap-2 rounded-lg border border-gray-primary bg-black-secondary py-2 md:inset-x-auto md:bottom-auto'}
         >
            {props.children}
         </div>
      </RenderModal>
   )
}

interface ButtonProps {
   children: React.ReactNode
   onClick?: () => void
   disabled?: boolean
   className?: string
}

export function Button(props: ButtonProps) {
   return (
      <button
         className={'w-full cursor-pointer touch-manipulation px-4 py-3 text-start text-nowrap transition-all hover:bg-neutral-900/50 disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent md:py-0.5' + (props.className ? ` ${props.className}` : '')}
         onClick={props.onClick}
         disabled={props.disabled}
      >
         {props.children}
      </button>
   )
}
