'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'

import ReferenceViewer, { type ReferenceViewerItem } from './ReferenceViewer'

interface Props {
   references: ReferenceViewerItem[]
   onAdd?: (files: File[]) => Promise<void> | void
   onRemove?: (reference: ReferenceViewerItem) => Promise<void> | void
   error?: string
   className?: string
}

interface PendingReference {
   id: string
   previewUrl: string
}

export default function ReferencesPanel(props: Props) {
   const [activeIndex, setActiveIndex] = useState<number | null>(null)
   const [pending, setPending] = useState<PendingReference[]>([])
   const [errorMessage, setErrorMessage] = useState<string | undefined>(undefined)
   const [isAdding, setIsAdding] = useState(false)
   const inputRef = useRef<HTMLInputElement>(null)

   const displayError = props.error ?? errorMessage

   async function handleFiles(fileList: FileList | null) {
      if (fileList === null || props.onAdd === undefined) return

      const files = Array.from(fileList).filter((file) => file.type.startsWith('image/'))
      if (files.length === 0) return

      const previews = files.map((file) => ({
         id: crypto.randomUUID(),
         previewUrl: URL.createObjectURL(file)
      }))

      setErrorMessage(undefined)
      setPending(previews)
      setIsAdding(true)

      try {
         await props.onAdd(files)

         previews.forEach((preview) => URL.revokeObjectURL(preview.previewUrl))
         setPending([])
      } catch {
         previews.forEach((preview) => URL.revokeObjectURL(preview.previewUrl))
         setPending([])
         setErrorMessage('Error inesperado al agregar las referencias')
      } finally {
         setIsAdding(false)
      }
   }

   async function handleDelete(reference: ReferenceViewerItem) {
      if (props.onRemove === undefined) return

      await props.onRemove(reference)
      setActiveIndex(null)
   }

   return (
      <section className={'flex flex-col gap-4 rounded-md border border-gray-primary bg-black-secondary p-5' + (props.className ? ` ${props.className}` : '')}>
         <header className='flex items-center justify-between gap-2'>
            <div className='flex min-w-0 items-center gap-3'>
               <h2 className='font-bold'>Referencias</h2>

               {(displayError !== undefined) && <p className='truncate text-sm text-red-400'>{displayError}</p>}
            </div>

            <div className='flex shrink-0 items-center gap-3'>
               <span className='text-xs text-gray-400'>
                  {props.references.length} {(props.references.length === 1) ? 'imagen' : 'imágenes'}
               </span>

               {(props.onAdd !== undefined) &&
                  <button
                     className='cursor-pointer px-0.5 text-sm text-gray-200 hover:opacity-90'
                     disabled={isAdding}
                     onClick={() => inputRef.current?.click()}
                  >
                     Añadir
                  </button>
               }
            </div>
         </header>

         {(props.onAdd !== undefined) &&
            <input
               ref={inputRef}
               type='file'
               accept='image/*'
               multiple
               className='hidden'
               onChange={(e) => {
                  handleFiles(e.target.files)
                  e.target.value = ''
               }}
            />
         }

         {((props.references.length === 0) && (pending.length === 0))
            ? <div className='flex h-full min-h-40 items-center justify-center rounded-lg border border-dashed border-gray-primary text-sm text-white/40'>
               Sin referencias
            </div>
            : <ul className='grid grid-cols-2 gap-3 sm:grid-cols-3'>
               {props.references.map((reference, index) => (
                  <li
                     key={reference.url}
                     className='relative aspect-square overflow-hidden rounded-lg border border-gray-primary bg-black-primary'
                  >
                     <button
                        type='button'
                        className='size-full cursor-zoom-in transition-opacity hover:opacity-80'
                        onClick={() => setActiveIndex(index)}
                     >
                        <Image
                           src={reference.url}
                           alt={`Referencia ${index + 1}`}
                           fill
                           unoptimized={reference.url.startsWith('blob:')}
                           sizes='(min-width: 640px) 33vw, 50vw'
                           className='object-cover'
                        />
                     </button>
                  </li>
               ))}

               {pending.map((preview) => (
                  <li
                     key={preview.id}
                     className='relative aspect-square overflow-hidden rounded-lg border border-gray-primary bg-black-primary'
                  >
                     <Image
                        src={preview.previewUrl}
                        alt='Subiendo referencia'
                        fill
                        unoptimized
                        sizes='(min-width: 640px) 33vw, 50vw'
                        className='object-cover opacity-40'
                     />
                  </li>
               ))}
            </ul>
         }

         {(activeIndex !== null) &&
            <ReferenceViewer
               url={props.references[activeIndex]?.url ?? ''}
               references={props.references}
               currentIndex={activeIndex}
               open={true}
               onClose={() => setActiveIndex(null)}
               onPrev={() => setActiveIndex((prev) => {
                  if (prev === null) return null
                  return prev === 0 ? props.references.length - 1 : prev - 1
               })}
               onNext={() => setActiveIndex((prev) => {
                  if (prev === null) return null
                  return prev === props.references.length - 1 ? 0 : prev + 1
               })}
               onDelete={(props.onRemove !== undefined) ? handleDelete : undefined}
            />
         }
      </section>
   )
}
