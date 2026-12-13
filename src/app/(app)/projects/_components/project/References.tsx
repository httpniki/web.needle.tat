import { ChangeEvent, DragEvent, useRef, useState } from 'react'

import TattooReference, { TattooReferenceObject } from '@/domain/TattooReference'

import ReferenceViewer from '../ReferenceViewer'

interface Props {
   references: TattooReferenceObject[]
   onAddReference?: (reference: TattooReferenceObject) => void
   onRemoveReference?: (reference: TattooReferenceObject) => void
   loading?: string[]
   errors?: string
   enableEdit?: boolean
}

export default function References(props: Props) {
   const refInputFile = useRef<HTMLInputElement>(null)
   const dragDepth = useRef(0)
   const [preview, setPreview] = useState<string | null>(null)
   const [isPreviewOpen, setIsPreviewOpen] = useState(false)
   const [isDragging, setIsDragging] = useState(false)

   if (preview) {
      if (props.references.length === 0) setPreview(null)
      if (props.references.length > 0 && !props.references.some((ref) => ref.url === preview)) setPreview(props.references[0].url)
   }

   if (!preview && props.references.length > 0) setPreview(props.references[0].url)

   function addFile(file: File) {
      const reference = new TattooReference({
         url: URL.createObjectURL(file),
         file
      })

      props.onAddReference?.(reference.toObject())
   }

   function addImage(event: ChangeEvent<HTMLInputElement>) {
      const file = event.target.files?.[0]
      if (!file) return

      addFile(file)
   }

   function handleDragEnter(event: DragEvent<HTMLElement>) {
      if (!props.enableEdit) return

      event.preventDefault()
      dragDepth.current += 1
      setIsDragging(true)
   }

   function handleDragOver(event: DragEvent<HTMLElement>) {
      if (!props.enableEdit) return

      event.preventDefault()
      event.dataTransfer.dropEffect = 'copy'
   }

   function handleDragLeave() {
      if (!props.enableEdit) return

      dragDepth.current -= 1

      if (dragDepth.current > 0) return

      dragDepth.current = 0
      setIsDragging(false)
   }

   function handleDrop(event: DragEvent<HTMLElement>) {
      if (!props.enableEdit) return

      event.preventDefault()
      dragDepth.current = 0
      setIsDragging(false)

      const file = event.dataTransfer.files[0]
      if (!file) return

      addFile(file)
   }

   function removeReference(reference: TattooReferenceObject) {
      props.onRemoveReference?.(reference)
   }

   return (
      <section
         className={`flex flex-1 flex-col rounded-md border p-6 xl:max-w-2/4 ${isDragging ? 'border-white' : 'border-gray-primary'}`}
         onDragEnter={handleDragEnter}
         onDragOver={handleDragOver}
         onDragLeave={handleDragLeave}
         onDrop={handleDrop}
      >
         {(preview !== null) && <div className='h-86 w-full overflow-hidden'>
            <button
               className='size-full cursor-pointer'
               onClick={() => setIsPreviewOpen(true)}
            >
               {/*eslint-disable-next-line*/}
               <img
                  src={preview}
                  alt='preview'
                  className='m-auto size-full object-contain'
               />
            </button>

            <ReferenceViewer
               url={preview}
               references={props.references}
               currentIndex={props.references.findIndex((ref) => ref.url === preview)}
               open={isPreviewOpen}
               onClose={() => setIsPreviewOpen(false)}
               onPrev={() => {
                  const currentIndex = props.references.findIndex((ref) => ref.url === preview)
                  const prevIndex = currentIndex === 0 ? props.references.length - 1 : currentIndex - 1
                  setPreview(props.references[prevIndex]?.url ?? null)
               }}
               onNext={() => {
                  const currentIndex = props.references.findIndex((ref) => ref.url === preview)
                  const nextIndex = currentIndex === props.references.length - 1 ? 0 : currentIndex + 1
                  setPreview(props.references[nextIndex]?.url ?? null)
               }}
            />
         </div>}

         <div className='flex flex-1 flex-col'>
            <div className='mt-1 flex items-center justify-end'>
               {props.references.length > 0 && props.errors &&
                  <div className='flex gap-2'>
                     <p className='text-sm text-red-700'>{props.errors}</p>
                  </div>
               }
            </div>

            <ul className='flex w-full min-w-0 flex-1 flex-col items-start gap-2'>
               {props.references.length === 0 && props.enableEdit &&
                  <label className='flex size-full cursor-pointer items-center justify-center overflow-hidden border border-gray-primary bg-black-primary p-4 text-nowrap hover:opacity-80'>
                     <input
                        ref={refInputFile}
                        className="hidden"
                        type="file"
                        onChange={addImage}
                     />

                     <span className='flex flex-col items-center gap-1 text-white/50'>
                        <svg xmlns="http://www.w3.org/2000/svg" width="2em" height="2em" viewBox="0 0 1024 1024">
                           <path d="M0 0h1024v1024H0z" fill="none" />
                           <path fill="currentColor" d="M854.6 288.6L639.4 73.4c-6-6-14.1-9.4-22.6-9.4H192c-17.7 0-32 14.3-32 32v832c0 17.7 14.3 32 32 32h640c17.7 0 32-14.3 32-32V311.3c0-8.5-3.4-16.7-9.4-22.7M790.2 326H602V137.8zm1.8 562H232V136h302v216a42 42 0 0 0 42 42h216zM544 472c0-4.4-3.6-8-8-8h-48c-4.4 0-8 3.6-8 8v108H372c-4.4 0-8 3.6-8 8v48c0 4.4 3.6 8 8 8h108v108c0 4.4 3.6 8 8 8h48c4.4 0 8-3.6 8-8V644h108c4.4 0 8-3.6 8-8v-48c0-4.4-3.6-8-8-8H544z" />
                        </svg>

                        <span>
                           Añadir referencia
                        </span>
                     </span>
                  </label>
               }

               {props.references.length === 0 && !props.enableEdit &&
                  <li className='flex min-h-54 items-center justify-center p-4 text-sm text-white/50'>
                     Sin referencias
                  </li>
               }

               {props.references.map((ref, index) => {
                  const refNameRegex = /\.(jpg|jpeg|png|webp|wepb)/i;
                  let refName = ref.url.split('/').find((s) => refNameRegex.test(s))?.split('.')[0]
                  if (!refName) refName = ref.url

                  return (
                     <li key={index} className={'flex w-full min-w-0 justify-between gap-2 text-sm' + (index === 0 ? ' mt-2' : '')}>
                        <button
                           className="w-full cursor-pointer truncate overflow-hidden  text-start hover:opacity-80 disabled:cursor-default disabled:opacity-35"
                           key={index}
                           onClick={() => setPreview(ref.url)}
                           disabled={props.loading?.includes(ref.url)}
                        >
                           {ref.file?.name ?? refName}
                        </button>

                        {props.enableEdit && !(props.loading && props.loading.includes(ref.url)) &&
                           <button
                              className='size-max cursor-pointer rounded-full transition-opacity duration-200 hover:opacity-80 disabled:opacity-35'
                              onClick={() => removeReference(ref)}
                              disabled={props.loading?.includes(ref.url)}
                           >
                              <svg
                                 xmlns="http://www.w3.org/2000/svg"
                                 width="1.2em"
                                 height="1.2em"
                                 viewBox="0 0 24 24"
                                 fill="none"
                                 stroke="currentColor"
                                 strokeWidth="2"
                                 strokeLinecap="round"
                                 strokeLinejoin="round"
                              >
                                 <path d="M10 11v6" />
                                 <path d="M14 11v6" />
                                 <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                                 <path d="M3 6h18" />
                                 <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              </svg>
                           </button>
                        }
                     </li>
                  )
               })}

               {props.enableEdit && props.references.length > 0 &&
                  <label className='mx-auto'>
                     <input
                        ref={refInputFile}
                        className="hidden"
                        type="file"
                        onChange={addImage}
                     />

                     <button
                        className='cursor-pointer px-2 text-center text-sm hover:opacity-80 disabled:cursor-default disabled:opacity-35'
                        onClick={() => refInputFile.current?.click()}
                        disabled={(props.loading && props.loading.length > 0)}
                     >
                        Añadir referencia
                     </button>
                  </label>
               }
            </ul>
         </div>
      </section>
   )
}
