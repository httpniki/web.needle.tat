'use client'

import { addHours, startOfHour } from 'date-fns'
import { type FormEvent, useState } from 'react'

import RenderModal from '@/components/RenderModal'
import Button from '@/components/ui/buttons/Button'
import type { ArtistOption } from '@/domain/artist/Artist'
import { Currency } from '@/domain/TattooSession'

import SessionArtist from '../../_components/project/session/SessionArtist'
import SessionBookingFee from '../../_components/project/session/SessionBookingFee'
import SessionDate from '../../_components/project/session/SessionDate'
import SessionPrice from '../../_components/project/session/SessionPrice'
import SessionTime from '../../_components/project/session/SessionTime'
import SchedulePicker from '../../_components/SchedulePicker'

export interface SessionFormValues {
   artist_id: string
   starts_at: Date
   ends_at: Date
   price: number
   currency: Currency
   booking_fee: number
   observations?: string
}

interface Props {
   artists: ArtistOption[]
   defaultArtistId?: string
   onClose: () => void
   onSave: (values: SessionFormValues) => void
}

export default function AddSessionModal(props: Props) {
   const [showPicker, setShowPicker] = useState<boolean>(false)
   const [values, setValues] = useState<SessionFormValues>(() => {
      const starts_at = startOfHour(new Date())

      return {
         artist_id: props.defaultArtistId ?? props.artists[0]?.id ?? '',
         starts_at,
         ends_at: addHours(starts_at, 1),
         price: 0,
         currency: Currency.ARS,
         booking_fee: 0
      }
   })

   function handleSubmit(event: FormEvent<HTMLFormElement>) {
      event.preventDefault()

      if (values.artist_id === '') return

      props.onSave(values)
   }

   return (
      <RenderModal
         onClickOutside={() => {
            if (showPicker === true) {
               setShowPicker(false)
               return
            }

            props.onClose()
         }}
      >
         {(showPicker === true)
            ? <SchedulePicker
               artistId={values.artist_id}
               initialStartsAt={values.starts_at}
               initialEndsAt={values.ends_at}
               onClose={() => setShowPicker(false)}
               onSelectAppointment={(starts_at, ends_at) => {
                  setValues((prev) => ({ ...prev, starts_at, ends_at }))
                  setShowPicker(false)
               }}
            />
            : <form
               onSubmit={handleSubmit}
               className='flex size-full flex-col bg-black-primary md:h-auto md:max-h-[90vh] md:max-w-lg md:rounded-md md:border md:border-gray-primary'
            >
               <header className='flex items-center justify-between gap-4 border-b border-gray-primary p-5'>
                  <h2 className='text-xl font-bold'>Nueva sesión</h2>

                  <button
                     type='button'
                     className='cursor-pointer transition-opacity hover:opacity-80'
                     onClick={props.onClose}
                  >
                     <svg xmlns='http://www.w3.org/2000/svg' width='1.4em' height='1.4em' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                        <path d='M18 6 6 18M6 6l12 12' />
                     </svg>
                  </button>
               </header>

               <div className='flex flex-1 flex-col gap-4 overflow-y-auto p-5 text-sm'>
                  <SessionArtist
                     artists={props.artists}
                     artist_id={values.artist_id}
                     onChange={(artist_id) => setValues((prev) => ({ ...prev, artist_id }))}
                  />

                  <SessionDate
                     date={values.starts_at}
                     onClick={() => setShowPicker(true)}
                  />

                  <SessionTime
                     starts_at={values.starts_at}
                     ends_at={values.ends_at}
                     onClick={() => setShowPicker(true)}
                  />

                  <SessionPrice
                     currency={values.currency}
                     price={values.price}
                     onChangeCurrency={(currency) => setValues((prev) => ({ ...prev, currency }))}
                     onChangePrice={(price) => setValues((prev) => ({ ...prev, price }))}
                  />

                  <div className='flex items-center gap-4 text-nowrap'>
                     <SessionBookingFee
                        booking_fee={values.booking_fee}
                        onChange={(booking_fee) => setValues((prev) => ({ ...prev, booking_fee }))}
                     />

                     <p>Restante: ${values.price - values.booking_fee}</p>
                  </div>
               </div>

               <footer className='flex items-center justify-end gap-2 border-t border-gray-primary p-5'>
                  <Button variant='outline' onClick={props.onClose}>
                     Cancelar
                  </Button>

                  <Button type='submit' disabled={values.artist_id === ''}>
                     Guardar
                  </Button>
               </footer>
            </form>
         }
      </RenderModal>
   )
}
