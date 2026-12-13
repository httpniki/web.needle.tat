import Link from 'next/link'

export default function ProjectEmptyState() {
   return (
      <main className='flex min-h-[60vh] w-full flex-col items-center justify-center gap-4 p-4 text-center md:px-8'>
         <div className='flex size-16 items-center justify-center rounded-full border border-gray-primary bg-black-secondary text-white/70'>
            <svg className='size-8' viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
               <path d='M20 6H12L10.59 4.59A2 2 0 0 0 9.17 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2Zm0 12H4V8h16v10Zm-8-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z' />
            </svg>
         </div>

         <div>
            <h1 className='text-xl font-bold'>Proyecto no disponible</h1>

            <p className='mt-1 text-sm text-white/70'>
               El proyecto que estás buscando no existe o no tenés acceso a él.
            </p>
         </div>

         <Link
            href='/projects'
            className='rounded-md border border-gray-primary bg-black-secondary px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-80'
         >
            Volver a proyectos
         </Link>
      </main>
   )
}
