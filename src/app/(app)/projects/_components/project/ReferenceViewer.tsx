'use client'

import { useEffect, useRef, useState } from 'react'

import RenderModal from '@/components/RenderModal'
import Loader from '@/components/ui/Loader'

export interface ReferenceViewerItem {
   url: string
   file?: File
}

interface Props {
   url: string
   references: ReferenceViewerItem[]
   currentIndex: number
   open: boolean
   onClose: () => void
   onPrev: () => void
   onNext: () => void
   onDelete?: (reference: ReferenceViewerItem) => Promise<void>
}

const MIN_SCALE = 0.5
const MAX_SCALE = 3
const SCALE_STEP = 0.2

function clamp(value: number, min: number, max: number) {
   return Math.min(Math.max(value, min), max)
}

function getDistance(t1: { clientX: number; clientY: number }, t2: { clientX: number; clientY: number }) {
   return Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY)
}

export default function ReferenceViewer(props: Props) {
   const [imageState, setImageState] = useState({
      scale: 1,
      pos: { x: 0, y: 0 }
   })
   const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)
   const [isDeleting, setIsDeleting] = useState(false)
   const [deleteError, setDeleteError] = useState<string | undefined>(undefined)

   const lastDist = useRef(0)
   const imgRef = useRef<HTMLImageElement>(null)
   const startRef = useRef({ x: 0, y: 0, clientX: 0, clientY: 0 })
   const posRef = useRef({ x: 0, y: 0 })

   const currentRef = props.references[props.currentIndex]
   const refNameRegex = /\.(jpg|jpeg|png|webp|wepb)/i
   const transform = `translate3d(${imageState.pos.x}px, ${imageState.pos.y}px, 0) scale(${imageState.scale})`
   const percent = Math.round(imageState.scale * 100)
   const currentRefName = (currentRef?.file?.name ?? currentRef?.url.split('/').find((s) => refNameRegex.test(s))?.split('.')[0]) ?? ''

   useEffect(() => {
      posRef.current = imageState.pos
   }, [imageState.pos])

   useEffect(() => {
      // eslint-disable-next-line
      setImageState(prev => ({ ...prev, scale: 1, pos: { x: 0, y: 0 } }))
      setIsDeleteConfirmOpen(false)
      setDeleteError(undefined)
      lastDist.current = 0
   }, [props.url])

   function zoomIn() {
      setImageState(prev => {
         const next = clamp(prev.scale + SCALE_STEP, MIN_SCALE, MAX_SCALE)
         if (next <= 1) setImageState(p => ({ ...p, pos: { x: 0, y: 0 } }))
         return { ...prev, scale: next }
      })
   }

   function zoomOut() {
      setImageState(prev => {
         const next = clamp(prev.scale - SCALE_STEP, MIN_SCALE, MAX_SCALE)
         if (next <= 1) setImageState(p => ({ ...p, pos: { x: 0, y: 0 } }))
         return { ...prev, scale: next }
      })
   }

   function handleWheel(event: React.WheelEvent<HTMLDivElement>) {
      event.preventDefault()
      const direction = event.deltaY > 0 ? -SCALE_STEP : SCALE_STEP

      setImageState(prev => {
         const next = clamp(prev.scale + direction, MIN_SCALE, MAX_SCALE)
         if (next <= 1) setImageState(p => ({ ...p, pos: { x: 0, y: 0 } }))
         return { ...prev, scale: next }
      })
   }

   function clampPosition(x: number, y: number) {
      const rect = imgRef.current?.getBoundingClientRect()

      if (!rect) return { x: clamp(x, 0, 0), y: clamp(y, 0, 0) }

      const maxX = Math.max(0, (rect.width - window.innerWidth) / 2)
      const maxY = Math.max(0, (rect.height - window.innerHeight) / 2)

      return {
         x: clamp(x, -maxX, maxX),
         y: clamp(y, -maxY, maxY),
      }
   }

   function onMouseDown(event: React.MouseEvent) {
      if (event.button !== 0) return
      if (imageState.scale <= 1) return

      startRef.current = { x: posRef.current.x, y: posRef.current.y, clientX: event.clientX, clientY: event.clientY }

      function onWindowMouseMove(moveEvent: MouseEvent) {
         const next = clampPosition(
            startRef.current.x + (moveEvent.clientX - startRef.current.clientX),
            startRef.current.y + (moveEvent.clientY - startRef.current.clientY),
         )
         setImageState(prev => ({ ...prev, pos: next }))
         posRef.current = next
      }

      function onWindowMouseUp() {
         window.removeEventListener('mousemove', onWindowMouseMove)
         window.removeEventListener('mouseup', onWindowMouseUp)
      }

      window.addEventListener('mousemove', onWindowMouseMove)
      window.addEventListener('mouseup', onWindowMouseUp)
   }

   function onTouchStart(event: React.TouchEvent) {
      const touches = event.touches

      if (touches.length === 1) {
         startRef.current = {
            x: posRef.current.x,
            y: posRef.current.y,
            clientX: touches[0].clientX,
            clientY: touches[0].clientY
         }
      }

      if (touches.length === 2) {
         lastDist.current = getDistance(touches[0], touches[1])
      }
   }

   function onTouchMove(event: React.TouchEvent) {
      event.preventDefault()
      const touches = event.touches

      if (touches.length === 1) {
         const next = clampPosition(
            startRef.current.x + (touches[0].clientX - startRef.current.clientX),
            startRef.current.y + (touches[0].clientY - startRef.current.clientY),
         )
         setImageState(prev => ({ ...prev, pos: next }))
         posRef.current = next
      }

      if (touches.length === 2) {
         const distance = getDistance(touches[0], touches[1])
         const factor = distance / lastDist.current
         setImageState(prev => ({ ...prev, scale: clamp(prev.scale * factor, MIN_SCALE, MAX_SCALE) }))
         lastDist.current = distance
      }
   }

   function onTouchEnd() {
      lastDist.current = 0
   }

   async function confirmDelete() {
      if (props.onDelete === undefined) return

      const reference = currentRef
      if (!reference) return

      setIsDeleteConfirmOpen(false)
      setDeleteError(undefined)
      setIsDeleting(true)

      try {
         await props.onDelete(reference)
      } catch {
         setDeleteError('Error inesperado al eliminar la referencia')
      } finally {
         setIsDeleting(false)
      }
   }

   if (!props.open) return null

   return (
      <RenderModal onClickOutside={props.onClose} className='bg-black'>
         <div
            className='relative flex size-full items-center justify-center overflow-hidden bg-black'
            onWheel={handleWheel}
            onMouseDown={onMouseDown}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            style={{ touchAction: 'none' }}
         >
            {/*eslint-disable-next-line*/}
            <img
               ref={imgRef}
               src={props.url}
               alt='image-view'
               draggable={false}
               onDragStart={(e) => e.preventDefault()}
               className='block max-h-full max-w-full object-contain'
               style={{
                  transform,
                  transformOrigin: 'center center',
                  cursor: imageState.scale > 1 ? 'grab' : 'default',
                  userSelect: 'none',
                  WebkitUserSelect: 'none',
               }}
            />

            <div className='absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2'>
               <button
                  className='flex cursor-pointer items-center justify-center rounded-full bg-black-secondary/80 p-2 transition hover:opacity-90'
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                     e.stopPropagation()
                     zoomOut()
                  }}
               >
                  <svg className='size-5 text-white' xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                     <circle cx="11" cy="11" r="8" />
                     <line x1="21" y1="21" x2="16.65" y2="16.65" />
                     <line x1="8" y1="11" x2="14" y2="11" />
                  </svg>
               </button>

               <p className='flex flex-col items-center justify-center gap-0.5'>
                  <span className='rounded-sm bg-black-secondary/80 px-1.5 py-0.5 text-center text-xs font-medium text-white'>{props.currentIndex + 1}/{props.references.length}</span>
                  <span className='rounded-sm bg-black-secondary/80 px-1.5 py-0.5 text-center text-xs font-medium text-white'>{currentRefName}</span>
                  <span className='rounded-sm bg-black-secondary/80 px-1.5 py-0.5 text-center text-sm font-medium text-white'>{percent}%</span>
               </p>

               <button
                  className='flex cursor-pointer items-center justify-center rounded-full bg-black-secondary/80 p-2 transition hover:opacity-90'
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                     e.stopPropagation()
                     zoomIn()
                  }}
               >
                  <svg className='size-5 text-white' xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                     <circle cx="11" cy="11" r="8" />
                     <line x1="21" y1="21" x2="16.65" y2="16.65" />
                     <line x1="11" y1="8" x2="11" y2="14" />
                     <line x1="8" y1="11" x2="14" y2="11" />
                  </svg>
               </button>
            </div>

            <div className='absolute top-4 right-4 z-10 flex items-center gap-2'>
               {(deleteError !== undefined) &&
                  <p className='max-w-56 rounded-sm bg-black-secondary/80 px-2 py-1 text-right text-sm text-red-400'>
                     {deleteError}
                  </p>
               }

               {(props.onDelete !== undefined) &&
                  <button
                     type='button'
                     aria-label='Eliminar referencia'
                     disabled={isDeleting}
                     className='flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/10 transition hover:opacity-90 disabled:cursor-default disabled:opacity-50'
                     onMouseDown={(e) => e.stopPropagation()}
                     onClick={(e) => {
                        e.stopPropagation()
                        setDeleteError(undefined)
                        setIsDeleteConfirmOpen(true)
                     }}
                  >
                     {(isDeleting === true)
                        ? <Loader size='18px' className='border-white/30 border-t-white' />
                        : <svg className='size-5 text-white' xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                           <path d="M10 11v6" />
                           <path d="M14 11v6" />
                           <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                           <path d="M3 6h18" />
                           <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                     }
                  </button>
               }

               <button
                  className='flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/10 transition hover:opacity-90'
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                     e.stopPropagation()
                     props.onClose()
                  }}
               >
                  <svg className='size-5 text-white' xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                     <line x1="18" y1="6" x2="6" y2="18" />
                     <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
               </button>
            </div>

            <button
               className='absolute top-1/2 left-4 z-10 flex -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black-secondary p-2 transition hover:opacity-90'
               onMouseDown={(e) => e.stopPropagation()}
               onClick={(e) => {
                  e.stopPropagation()
                  props.onPrev()
               }}
            >
               <svg className='size-6 text-white' xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="15" y1="18" x2="9" y2="12" />
                  <line x1="15" y1="6" x2="9" y2="12" />
               </svg>
            </button>

            <button
               className='absolute top-1/2 right-4 z-10 flex -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black-secondary p-2 transition hover:opacity-90'
               onMouseDown={(e) => e.stopPropagation()}
               onClick={(e) => {
                  e.stopPropagation()
                  props.onNext()
               }}
            >
               <svg className='size-6 text-white' xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="9" y1="18" x2="15" y2="12" />
                  <line x1="9" y1="6" x2="15" y2="12" />
               </svg>
            </button>
         </div>

         {(isDeleteConfirmOpen === true) &&
            <div
               className='absolute inset-0 z-20 flex items-center justify-center bg-black/70 p-4'
               onMouseDown={(e) => e.stopPropagation()}
               onClick={(e) => {
                  e.stopPropagation()
                  if (isDeleting !== true) setIsDeleteConfirmOpen(false)
               }}
            >
               <div
                  className='flex w-full max-w-sm flex-col rounded-lg border border-gray-primary bg-black-secondary shadow-2xl'
                  onClick={(e) => e.stopPropagation()}
               >
                  <header className='flex flex-col gap-1 border-b border-gray-primary p-4'>
                     <h2 className='text-lg font-bold'>Eliminar referencia</h2>

                     <p className='text-sm text-gray-400'>
                        Esta acción no se puede deshacer.
                     </p>
                  </header>

                  <p className='p-4 text-sm text-gray-300'>
                     ¿Seguro que querés eliminar esta imagen?
                  </p>

                  <footer className='flex justify-end gap-2 border-t border-gray-primary p-4'>
                     <button
                        type='button'
                        autoFocus
                        disabled={isDeleting}
                        className='cursor-pointer rounded-md border border-gray-primary px-3 py-2 text-sm text-gray-300 transition-colors hover:opacity-85 disabled:cursor-default disabled:opacity-40'
                        onClick={() => setIsDeleteConfirmOpen(false)}
                     >
                        Cancelar
                     </button>

                     <button
                        type='button'
                        disabled={isDeleting}
                        className='cursor-pointer rounded-md border border-red-800 px-3 py-2 text-sm font-semibold text-red-800 transition-colors hover:opacity-85 disabled:cursor-default disabled:opacity-50'
                        onClick={confirmDelete}
                     >
                        Eliminar
                     </button>
                  </footer>
               </div>
            </div>
         }
      </RenderModal>
   )
}
