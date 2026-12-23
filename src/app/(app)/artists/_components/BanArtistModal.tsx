import RenderModal from '@/components/RenderModal'
import Loader from '@/components/ui/Loader'
import Artist from '@/domain/artist/Artist'

interface Props {
   artist: Artist
   isProcessing: boolean
   onConfirm: () => void
   onClose: () => void
}

export default function BanArtistModal({ artist, isProcessing, onConfirm, onClose }: Props) {
   const isBanned = artist.isBanned()

   return (
      <RenderModal onClickOutside={onClose}>
         <div className='mx-4 flex w-full max-w-sm flex-col rounded-lg border border-gray-primary bg-black-secondary shadow-2xl'>
            <header className='flex flex-col gap-1 border-b border-gray-primary p-4'>
               <h2 className='text-lg font-bold'>
                  {isBanned ? 'Reactivar artista' : 'Suspender artista'}
               </h2>

               <p className='text-sm text-gray-400'>
                  {isBanned
                     ? 'El artista podrá volver a iniciar sesión y acceder a la aplicación.'
                     : 'El artista perderá el acceso inmediatamente y no podrá ver ni modificar contenido.'
                  }
               </p>
            </header>

            <p className='p-4 text-sm text-gray-300'>
               {isBanned
                  ? <>¿Seguro que querés reactivar a <span className='font-semibold text-white'>{artist.email}</span>?</>
                  : <>¿Seguro que querés suspender a <span className='font-semibold text-white'>{artist.email}</span>? Sus datos se conservarán y podrás reactivarlo cuando quieras.</>
               }
            </p>

            <footer className='flex justify-end gap-2 border-t border-gray-primary p-4'>
               <button
                  type='button'
                  autoFocus
                  disabled={isProcessing}
                  className='cursor-pointer rounded-md border border-gray-primary px-3 py-2 text-sm text-gray-300 transition-colors hover:opacity-85 disabled:cursor-default disabled:opacity-40'
                  onClick={onClose}
               >
                  Cancelar
               </button>

               <button
                  type='button'
                  disabled={isProcessing}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold transition-colors hover:opacity-85 disabled:cursor-default disabled:opacity-50 ${isBanned ? 'border-green-700 text-green-500' : 'border-orange-500 text-orange-500'}`}
                  onClick={onConfirm}
               >
                  {isProcessing ? <Loader size='16px' /> : isBanned ? 'Reactivar' : 'Suspender'}
               </button>
            </footer>
         </div>
      </RenderModal>
   )
}
