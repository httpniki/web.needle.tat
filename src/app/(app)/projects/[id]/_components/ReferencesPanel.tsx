'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'

import { updateProject } from '@/actions/project-actions'
import { useCustomers, useProjects } from '@/app/(app)/_context/CustomersContext'
import type TattooReference from '@/domain/TattooReference'

import ReferenceViewer, { type ReferenceViewerItem } from '../../_components/ReferenceViewer'

interface Props {
   projectId: number
   references: TattooReference[]
}

interface PendingReference {
   id: string
   previewUrl: string
}

export default function ReferencesPanel({ projectId, references }: Props) {
   const [activeIndex, setActiveIndex] = useState<number | null>(null)
   const [pending, setPending] = useState<PendingReference[]>([])
   const [errorMessage, setErrorMessage] = useState<string | undefined>(undefined)
   const [isUploading, setIsUploading] = useState(false)
   const inputRef = useRef<HTMLInputElement>(null)

   const { addProject } = useProjects()
   const { findCustomerByProjectId } = useCustomers()

   async function handleFiles(fileList: FileList | null) {
      if (fileList === null) return

      const files = Array.from(fileList).filter((file) => file.type.startsWith('image/'))
      if (files.length === 0) return

      const previews = files.map((file) => ({
         id: crypto.randomUUID(),
         previewUrl: URL.createObjectURL(file)
      }))

      setErrorMessage(undefined)
      setPending(previews)
      setIsUploading(true)

      try {
         const updatedProject = await updateProject(projectId, { addReferences: files })

         if (updatedProject.references.length < references.length + files.length) {
            throw new Error('references_not_saved')
         }

         const customer = findCustomerByProjectId(projectId)

         if (customer) addProject(customer.id, updatedProject)

         previews.forEach((preview) => URL.revokeObjectURL(preview.previewUrl))
         setPending([])
      } catch {
         previews.forEach((preview) => URL.revokeObjectURL(preview.previewUrl))
         setPending([])
         setErrorMessage('Error inesperado al agregar las referencias')
      } finally {
         setIsUploading(false)
      }
   }

   async function handleDelete(reference: ReferenceViewerItem) {
      const updatedProject = await updateProject(projectId, { removeReferences: [reference.url] })

      if (updatedProject.references.length >= references.length) {
         throw new Error('reference_not_deleted')
      }

      const customer = findCustomerByProjectId(projectId)

      if (customer) addProject(customer.id, updatedProject)

      setActiveIndex(null)
   }

   return (
      <section className='flex flex-col gap-4 rounded-md border border-gray-primary bg-black-secondary p-6'>
         <header className='flex items-center justify-between gap-2'>
            <div className='flex min-w-0 items-center gap-3'>
               <h2 className='font-bold'>Referencias</h2>

               {(errorMessage !== undefined) &&
                  <p className='truncate text-sm text-red-400'>{errorMessage}</p>
               }
            </div>

            <div className='flex shrink-0 items-center gap-3'>
               <span className='text-xs text-gray-400'>
                  {references.length} {(references.length === 1) ? 'imagen' : 'imágenes'}
               </span>

               <button
                  className='cursor-pointer px-0.5 text-sm text-gray-200 hover:opacity-90'
                  disabled={isUploading}
                  onClick={() => inputRef.current?.click()}
               >
                  Añadir
               </button>
            </div>
         </header>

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

         {((references.length === 0) && (pending.length === 0))
            ? <div className='flex min-h-40 items-center justify-center rounded-lg border border-dashed border-gray-primary text-sm text-white/40'>
               Sin referencias
            </div>
            : <ul className='grid grid-cols-2 gap-3 sm:grid-cols-3'>
               {references.map((reference, index) => (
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
               url={references[activeIndex]?.url ?? ''}
               references={references}
               currentIndex={activeIndex}
               open={true}
               onClose={() => setActiveIndex(null)}
               onPrev={() => setActiveIndex((prev) => {
                  if (prev === null) return null
                  return prev === 0 ? references.length - 1 : prev - 1
               })}
               onNext={() => setActiveIndex((prev) => {
                  if (prev === null) return null
                  return prev === references.length - 1 ? 0 : prev + 1
               })}
               onDelete={handleDelete}
            />
         }
      </section>
   )
}
