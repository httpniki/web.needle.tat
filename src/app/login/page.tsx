import type { Metadata } from 'next'

import LoginForm from './_components/LoginForm'

export const metadata: Metadata = {
   title: 'Ingresar - Needle.tat'
}

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
   const { error } = await searchParams

   return (
      <main className='flex min-h-screen items-center justify-center bg-black-primary p-4'>
         <section className='flex w-full max-w-sm flex-col gap-8'>
            <header className='flex flex-col items-center gap-2 text-center'>
               <div className='flex gap-2'>
                  <svg xmlns="http://www.w3.org/2000/svg" width="2rem" height="2rem" viewBox="0 0 15 15">
                     <path d="M0 0h15v15H0z" fill="none" />
                     <path fill="currentColor" d="M8.55 2.03a3.006 3.006 0 0 1 4.19-.67c.23.17.28.48.11.7c-.16.23-.47.28-.69.11c-.9-.65-2.15-.45-2.8.45l5.26 3.82c.22.16.27.47.11.69c-.16.23-.47.28-.7.12l-.4-.3l-1.77 2.43l-.4-.3l-.59.81l.81.59c.22.16.27.48.11.7s-.47.27-.7.11L5.84 7.47l-.59.81l.4.29a.5.5 0 0 1 .11.7l-2.35 3.24c-.16.22-.47.27-.7.11l-.4-.3l-.59.81l-1.58 1.33l.77-1.91l.59-.81l-.41-.3a.506.506 0 0 1-.11-.7l2.36-3.23c.16-.23.47-.27.69-.11l.41.29l.59-.81l-1.62-1.17l-.3.4c-.16.22-.47.27-.69.11l-.81-.59a.48.48 0 0 1-.11-.69l1.17-1.62a.49.49 0 0 1 .7-.11l.81.58c.22.17.27.48.11.7L4 4.9l1.61 1.17l2.36-3.23l-.41-.3a.506.506 0 0 1-.11-.7c.16-.22.47-.27.7-.11zm.22 1.39L6.42 6.66l1.22.88l.58-.81l-.4-.29l1.76-2.43zm3.24 2.36l-.81-.59l-1.76 2.43l-.41-.3l-.58.81l1.61 1.18l.59-.81l-.4-.3z" />
                  </svg>

                  <h1 className='text-3xl font-bold'>Needle.tat</h1>
               </div>
               <p className='text-white/60'>Ingresá con tu cuenta de artista o propietario.</p>
            </header>

            <LoginForm />

            {(error === 'invite') &&
               <p role='alert' className='rounded-sm border border-red-500/30 p-3 text-center text-sm text-red-400'>
                  La invitación no es válida o expiró.
               </p>
            }

            {(error === 'banned') &&
               <p role='alert' className='rounded-sm border border-red-500/30 p-3 text-center text-sm text-red-400'>
                  Tu cuenta está suspendida y no tiene acceso a la aplicación.
               </p>
            }
         </section>
      </main>
   )
}
