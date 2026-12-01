'use client'

import { useActionState, useEffect, useState } from 'react'

import { changePassword, type ChangePasswordState } from '@/actions/auth-actions'
import { usePageHeader } from '@/app/(app)/_components/AppShell'
import { useToast } from '@/app/(app)/_context/ToastContext'
import RenderModal from '@/components/RenderModal'
import Button from '@/components/ui/buttons/Button'
import Loader from '@/components/ui/Loader'

const initialState: ChangePasswordState = {}

const inputClassName = 'rounded-md border border-gray-primary bg-black-secondary px-3 py-2 text-sm text-white outline-none transition-colors focus:border-white/40 disabled:opacity-50'

interface Props {
   email: string
}

export default function AccountSettings({ email }: Props) {
   usePageHeader('Cuenta')

   const [isModalOpen, setIsModalOpen] = useState(false)
   const { add } = useToast()

   function handleSuccess() {
      setIsModalOpen(false)
      add({
         title: 'Contraseña actualizada',
         message: 'Tu contraseña se cambió correctamente.',
         type: 'success'
      })
   }

   return (
      <main className='flex w-full flex-col gap-6 p-4 pb-8 md:px-8'>
         <header className='mt-4 flex flex-col gap-1'>
            <h1 className='text-2xl font-bold'>
               Cuenta
            </h1>

            <p className='text-sm text-gray-400'>
               Administrá la configuración de tu cuenta.
            </p>
         </header>

         <section className='flex flex-col gap-6 rounded-md bg-black-secondary p-6'>
            <div className='flex flex-col gap-1'>
               <span className='text-xs text-gray-400'>
                  Email
               </span>

               <p className='text-sm break-all text-white'>
                  {email}
               </p>
            </div>

            <div className='flex flex-col gap-2'>
               <h2 className='text-lg font-bold'>
                  Contraseña
               </h2>

               <p className='text-sm text-gray-400'>
                  Cambiá la contraseña con la que accedés a la aplicación.
               </p>

               <Button
                  variant='filled'
                  className='mt-2 w-fit'
                  onClick={() => setIsModalOpen(true)}
               >
                  Cambiar contraseña
               </Button>
            </div>
         </section>

         {(isModalOpen === true) && <ChangePasswordModal
            onClose={() => setIsModalOpen(false)}
            onSuccess={handleSuccess}
         />}
      </main>
   )
}

function ChangePasswordModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
   const [state, formAction, isPending] = useActionState(changePassword, initialState)

   useEffect(() => {
      if (state.success === true) onSuccess()
   }, [onSuccess, state.success])

   return (
      <RenderModal onClickOutside={onClose}>
         <div className='flex size-full flex-col gap-4 bg-black-primary p-4 md:h-auto md:w-full md:max-w-md md:rounded-lg md:border md:border-gray-primary md:p-6 md:shadow-2xl'>
            <header className='flex flex-col gap-1 border-b border-gray-primary pb-4 md:border-0 md:pb-0'>
               <h2 className='text-lg font-bold'>
                  Cambiar contraseña
               </h2>

               <p className='text-sm text-gray-400'>
                  Ingresá tu contraseña actual y elegí una nueva.
               </p>
            </header>

            {(Boolean(state.error) === true) &&
               <p role='alert' className='text-sm text-red-400'>
                  * {state.error}
               </p>
            }

            <form action={formAction} className='flex flex-1 flex-col gap-4 md:flex-none'>
               <label className='flex flex-col gap-1.5 text-sm text-white/70'>
                  Contraseña actual
                  <input
                     name='currentPassword'
                     type='password'
                     autoComplete='current-password'
                     required
                     disabled={isPending}
                     className={inputClassName}
                  />
               </label>

               <label className='flex flex-col gap-1.5 text-sm text-white/70'>
                  Nueva contraseña
                  <input
                     name='password'
                     type='password'
                     autoComplete='new-password'
                     minLength={6}
                     required
                     disabled={isPending}
                     className={inputClassName}
                  />
               </label>

               <label className='flex flex-col gap-1.5 text-sm text-white/70'>
                  Repetir nueva contraseña
                  <input
                     name='confirmation'
                     type='password'
                     autoComplete='new-password'
                     minLength={6}
                     required
                     disabled={isPending}
                     className={inputClassName}
                  />
               </label>

               <div className='mt-auto flex flex-col gap-2 pt-4 md:mt-2'>
                  <Button
                     type='submit'
                     variant='filled'
                     className='w-full'
                     disabled={isPending}
                  >
                     {(isPending === true) && <Loader size={18} className='border-white/30 border-t-white' />}

                     {(isPending === true) ? 'Guardando...' : 'Guardar contraseña'}
                  </Button>

                  <Button
                     variant='outline'
                     className='w-full'
                     onClick={onClose}
                     disabled={isPending}
                  >
                     Cancelar
                  </Button>
               </div>
            </form>
         </div>
      </RenderModal>
   )
}
