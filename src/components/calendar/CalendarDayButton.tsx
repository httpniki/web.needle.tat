import { DayButton, DayButtonProps } from '@daypicker/react'

import { SessionStatus } from '@/domain/TattooSession'

type Props = DayButtonProps & {
   sessions: {
      customer_name: string
      session_start_at: Date
      session_end_at: Date
      session_status: SessionStatus
      session_canceled: boolean
   }[]
}

export default function CalendarDayButton(props: Props) {
   const { sessions, ...buttonProps } = props

   return (
      <DayButton
         {...buttonProps}
         className={
            'flex size-full cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden p-2 text-center font-normal outline-none md:p-3 touch-manipulation'
            + (props.sessions.length > 0 ? '' : '')
         }
      >
         <span className={buttonProps.modifiers.selected ? ' font-bold' : ''}>
            {buttonProps.day.date.getDate()}
         </span>

         {(false) &&
            <ul className='hidden size-full gap-1 lg:flex lg:flex-col'>
               {sessions.map((session) => {
                  const startHours = session.session_start_at.getHours() < 10 ? '0' + session.session_start_at.getHours() : session.session_start_at.getHours()
                  const startMinutes = session.session_start_at.getMinutes() < 10 ? '0' + session.session_start_at.getMinutes() : session.session_start_at.getMinutes()

                  return (
                     <li key={session.session_start_at.toString()}
                        className={
                           'flex gap-1 2xl:gap-2 text-nowrap ellipsis w-full rounded-xs text-sm px-1 pt-0.5 items-center' +
                           (session.session_canceled === true ? ' bg-red-800' : '') +
                           (session.session_canceled === false && session.session_status === SessionStatus.PENDING ? ' bg-gray-600' : '') +
                           (session.session_canceled === false && session.session_status === SessionStatus.IN_PROGRESS ? ' bg-orange-700' : '') +
                           (session.session_canceled === false && session.session_status === SessionStatus.SUCCESS ? ' bg-green-900' : '')
                        }
                     >
                        <span className='text-start'>
                           {startHours + ':' + startMinutes}
                        </span>

                        -

                        <span className='inline-block max-w-32 overflow-hidden text-start text-ellipsis lg:w-min'>
                           {session.customer_name}
                        </span>
                     </li>
                  )
               })}
            </ul>
         }

         {(props.sessions.length > 0) &&
            <ul className='mt-1 flex w-full flex-wrap items-center justify-center gap-1 overflow-hidden'>
               {sessions.map((session) => {
                  return (
                     <li
                        key={session.session_start_at.toString()}
                        className={
                           'size-2 rounded-full' +
                           (session.session_canceled === true ? ' bg-red-800' : '') +
                           (session.session_canceled === false && session.session_status === SessionStatus.PENDING ? ' bg-gray-400' : '') +
                           (session.session_canceled === false && session.session_status === SessionStatus.IN_PROGRESS ? ' bg-orange-600' : '') +
                           (session.session_canceled === false && session.session_status === SessionStatus.SUCCESS ? ' bg-green-400' : '')
                        }
                     />
                  )
               })}
            </ul>
         }
      </DayButton>
   )
}

