import { useState } from 'react'

import RenderModal from '@/components/RenderModal'
import type { ArtistOption } from '@/domain/artist/Artist'
import { TattooSessionObject } from '@/domain/TattooSession'

import SchedulePicker from '../SchedulePicker'
import SessionArtist from './session/SessionArtist'
import SessionBookingFee from './session/SessionBookingFee'
import SessionDate from './session/SessionDate'
import SessionPrice from './session/SessionPrice'
import SessionTime from './session/SessionTime'

interface Props {
   session: TattooSessionObject
   artists: ArtistOption[]
   canAssignArtist: boolean
   index: number
   onDelete?: (id: number) => void
   onChange?: (changes: Partial<Omit<TattooSessionObject, 'id'>>) => void
   loading?: boolean
   errors?: ({
      field: keyof Omit<TattooSessionObject, 'id'>
      message: string
   })[]
}

export default function Session(props: Props) {
   const [showPicker, setShowPicker] = useState<null | { starts_at: Date, ends_at: Date }>(null)

   return (
      <li id={`session-${props.session.id}`} className='flex-1 basis-full rounded-md border border-gray-primary bg-black-secondary p-5 sm:basis-[calc(50%-12px)] lg:basis-[calc(33.333%-16px)]'>
         <div>
            <div className='flex items-center gap-2'>
               <header className="mb-4 flex w-full items-center justify-between">
                  <h6 className="font-bold text-nowrap">{props.index + 1}° Sesión</h6>

                  <button
                     onClick={() => props.onDelete?.(props.session.id)}
                     className='cursor-pointer transition-opacity duration-200 hover:opacity-80 disabled:cursor-default disabled:opacity-35'
                     disabled={props.loading}
                  >
                     <svg xmlns="http://www.w3.org/2000/svg" width="1.4em" height="1.4em" viewBox="0 0 24 24">
                        <path d="M0 0h24v24H0z" fill="none" />
                        <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m16 16l-4-4m0 0L8 8m4 4l4-4m-4 4l-4 4" />
                     </svg>
                  </button>
               </header>
            </div>

            <div className='flex flex-col gap-3 text-sm'>
               {(props.canAssignArtist === true)
                  ? <SessionArtist
                     artists={props.artists}
                     artist_id={props.session.artist_id}
                     onChange={(artist_id) => props.onChange?.({ artist_id })}
                     error={props.errors?.find(el => el.field === 'artist_id')?.message}
                  />
                  : <p className='text-sm text-white/70'>
                     {props.artists.find((a) => a.id === props.session.artist_id)?.email ?? props.session.artist_id}
                  </p>
               }

               <SessionDate
                  date={props.session.starts_at}
                  error={props.errors?.find(el => el.field === 'starts_at')?.message}
                  onClick={() => setShowPicker({ starts_at: props.session.starts_at, ends_at: props.session.ends_at })}
               />

               <SessionTime
                  starts_at={props.session.starts_at}
                  ends_at={props.session.ends_at}
                  error={props.errors?.find(el => el.field === 'ends_at')?.message}
                  onClick={() => setShowPicker({ starts_at: props.session.starts_at, ends_at: props.session.ends_at })}
               />

               <SessionPrice
                  currency={props.session.currency}
                  price={props.session.price}
                  onChangeCurrency={(currency) => props.onChange?.({ currency })}
                  onChangePrice={(price) => props.onChange?.({ price })}
                  error={props.errors?.find(el => el.field === 'price')?.message}
               />

               <div className='flex items-center gap-4 text-sm text-nowrap'>
                  <SessionBookingFee
                     booking_fee={props.session.booking_fee}
                     onChange={(booking_fee) => props.onChange?.({ booking_fee })}
                     error={props.errors?.find(el => el.field === 'booking_fee')?.message}
                  />

                  <p>Restante: ${props.session.price - props.session.booking_fee}</p>
               </div>
            </div>
         </div>

         {(showPicker) &&
            <RenderModal onClickOutside={() => setShowPicker(null)}>
               <SchedulePicker
                  initialStartsAt={props.session.starts_at}
                  initialEndsAt={props.session.ends_at}
                  editingSessionId={props.session.id}
                  onClose={() => setShowPicker(null)}
                  onSelectAppointment={(starts_at, ends_at) => {
                     props.onChange?.({ starts_at, ends_at })
                     setShowPicker(null)
                  }}
               />
            </RenderModal>
         }
      </li>
   )
}
