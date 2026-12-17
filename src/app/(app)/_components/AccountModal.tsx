import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef } from 'react'

import { logout } from '@/actions/auth-actions'
import RenderModal from '@/components/RenderModal'
import Button from '@/components/ui/buttons/Button'

interface Props {
   id: string
   email: string
   role: string
   onClose: () => void
   position: {
      x: number,
      y: number
   }
}

export default function AccountModal({ id, email, role, onClose, position }: Props) {
   const ref = useRef<HTMLDivElement | null>(null)
   const router = useRouter()

   return (
      <RenderModal
         className='bg-black/0'
         onClickOutside={onClose}
      >
         <div
            className='flex size-full flex-col bg-black-primary md:absolute md:size-auto md:h-max md:w-full md:max-w-sm md:rounded-lg md:border md:border-gray-primary md:shadow-2xl'
            ref={ref}
            style={{
               top: position.y,
               right: 0
            }}
         >
            <header className='flex items-start justify-between gap-4 border-b border-gray-primary p-4 md:border-0 md:px-6 md:pt-6'>
               <div className='flex flex-col gap-1'>
                  <h2 className='text-lg font-bold'>
                     Mi cuenta
                  </h2>
               </div>
            </header>

            <div className='flex flex-1 flex-col gap-5 p-4 md:px-6 md:py-5'>
               <div className='flex flex-col gap-1'>
                  <span className='text-xs text-gray-400'>
                     Email
                  </span>

                  <p className='text-sm break-all text-white'>
                     {email}
                  </p>
               </div>

               <div className='flex flex-col gap-1'>
                  <span className='text-xs text-gray-400'>
                     Rol
                  </span>

                  <span className='w-fit rounded-sm border border-gray-primary px-2 py-1 text-xs font-bold tracking-wide text-white uppercase'>
                     {role}
                  </span>
               </div>
            </div>

            <footer className='flex flex-col gap-2 border-t border-gray-primary p-4 md:border-0 md:px-6 md:pb-6'>
               <Link
                  href={`/artists/${id}`}
                  className='flex w-full items-center justify-center gap-2 rounded-md border border-gray-primary px-3 py-2 text-sm text-gray-300 transition-colors hover:bg-gray-primary hover:text-white'
                  onClick={onClose}
               >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" width="16" height="16">
                     <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.5 20.25a7.5 7.5 0 0 1 15 0" />
                  </svg>

                  Mi perfil
               </Link>

               <Button
                  className='flex w-full items-center justify-center gap-2'
                  variant='outline'
                  onClick={() => router.push('/settings/account')}
               >
                  <svg aria-hidden="true" height="16" viewBox="0 0 16 16" width="16" fill='white'>
                     <path d="M8 0a8.2 8.2 0 0 1 .701.031C9.444.095 9.99.645 10.16 1.29l.288 1.107c.018.066.079.158.212.224.231.114.454.243.668.386.123.082.233.09.299.071l1.103-.303c.644-.176 1.392.021 1.82.63.27.385.506.792.704 1.218.315.675.111 1.422-.364 1.891l-.814.806c-.049.048-.098.147-.088.294.016.257.016.515 0 .772-.01.147.038.246.088.294l.814.806c.475.469.679 1.216.364 1.891a7.977 7.977 0 0 1-.704 1.217c-.428.61-1.176.807-1.82.63l-1.102-.302c-.067-.019-.177-.011-.3.071a5.909 5.909 0 0 1-.668.386c-.133.066-.194.158-.211.224l-.29 1.106c-.168.646-.715 1.196-1.458 1.26a8.006 8.006 0 0 1-1.402 0c-.743-.064-1.289-.614-1.458-1.26l-.289-1.106c-.018-.066-.079-.158-.212-.224a5.738 5.738 0 0 1-.668-.386c-.123-.082-.233-.09-.299-.071l-1.103.303c-.644.176-1.392-.021-1.82-.63a8.12 8.12 0 0 1-.704-1.218c-.315-.675-.111-1.422.363-1.891l.815-.806c.05-.048.098-.147.088-.294a6.214 6.214 0 0 1 0-.772c.01-.147-.038-.246-.088-.294l-.815-.806C.635 6.045.431 5.298.746 4.623a7.92 7.92 0 0 1 .704-1.217c.428-.61 1.176-.807 1.82-.63l1.102.302c.067.019.177.011.3-.071.214-.143.437-.272.668-.386.133-.066.194-.158.211-.224l.29-1.106C6.009.645 6.556.095 7.299.03 7.53.01 7.764 0 8 0Zm-.571 1.525c-.036.003-.108.036-.137.146l-.289 1.105c-.147.561-.549.967-.998 1.189-.173.086-.34.183-.5.29-.417.278-.97.423-1.529.27l-1.103-.303c-.109-.03-.175.016-.195.045-.22.312-.412.644-.573.99-.014.031-.021.11.059.19l.815.806c.411.406.562.957.53 1.456a4.709 4.709 0 0 0 0 .582c.032.499-.119 1.05-.53 1.456l-.815.806c-.081.08-.073.159-.059.19.162.346.353.677.573.989.02.03.085.076.195.046l1.102-.303c.56-.153 1.113-.008 1.53.27.161.107.328.204.501.29.447.222.85.629.997 1.189l.289 1.105c.029.109.101.143.137.146a6.6 6.6 0 0 0 1.142 0c.036-.003.108-.036.137-.146l.289-1.105c.147-.561.549-.967.998-1.189.173-.086.34-.183.5-.29.417-.278.97-.423 1.529-.27l1.103.303c.109.029.175-.016.195-.045.22-.313.411-.644.573-.99.014-.031.021-.11-.059-.19l-.815-.806c-.411-.406-.562-.957-.53-1.456a4.709 4.709 0 0 0 0-.582c-.032-.499.119-1.05.53-1.456l.815-.806c.081-.08.073-.159.059-.19a6.464 6.464 0 0 0-.573-.989c-.02-.03-.085-.076-.195-.046l-1.102.303c-.56.153-1.113.008-1.53-.27a4.44 4.44 0 0 0-.501-.29c-.447-.222-.85-.629-.997-1.189l-.289-1.105c-.029-.11-.101-.143-.137-.146a6.6 6.6 0 0 0-1.142 0ZM11 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM9.5 8a1.5 1.5 0 1 0-3.001.001A1.5 1.5 0 0 0 9.5 8Z"></path>
                  </svg>
                  Ajustes
               </Button>

               <Button
                  variant='outline'
                  className='w-full md:hidden'
                  onClick={onClose}
               >
                  Cerrar
               </Button>

               <Button
                  type='submit'
                  variant='filled'
                  className='w-full'
                  onClick={logout}
               >
                  <svg viewBox="0 0 16 16" width="16" height="16" fill="white">
                     <path d="M2 2.75C2 1.784 2.784 1 3.75 1h2.5a.75.75 0 0 1 0 1.5h-2.5a.25.25 0 0 0-.25.25v10.5c0 .138.112.25.25.25h2.5a.75.75 0 0 1 0 1.5h-2.5A1.75 1.75 0 0 1 2 13.25Zm10.44 4.5-1.97-1.97a.749.749 0 0 1 .326-1.275.749.749 0 0 1 .734.215l3.25 3.25a.75.75 0 0 1 0 1.06l-3.25 3.25a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l1.97-1.97H6.75a.75.75 0 0 1 0-1.5Z"></path>
                  </svg>

                  Cerrar sesión
               </Button>
            </footer>
         </div>
      </RenderModal>
   )
}
