'use client'

import { eachMonthOfInterval, format, startOfMonth, subMonths } from 'date-fns'
import { es } from 'date-fns/locale'
import { useMemo } from 'react'

import { useArtist } from '@/app/(app)/_context/ArtistContext'
import { useCustomers, useProjects } from '@/app/(app)/_context/CustomersContext'
import type Customer from '@/domain/Customer'
import type TattooProject from '@/domain/TattooProject'
import TattooSession, { Currency, SessionStatus } from '@/domain/TattooSession'
import { formatPrice } from '@/utils/utils'

interface SessionEntry {
   session: TattooSession
   customer?: Customer
   projectId: number
}

interface Earnings {
   currency: Currency
   amount: number
   sessions: number
   monthlyAmounts: number[]
}

export default function EarningGraph() {
   const artist = useArtist()
   const { projects } = useProjects({ artistId: artist?.id })
   const { customers } = useCustomers()
   const today = new Date()

   const months = useMemo(
      () => eachMonthOfInterval({
         start: startOfMonth(subMonths(today, 5)),
         end: startOfMonth(today)
      }),
      [today]
   )

   const sessionEntries = useMemo<SessionEntry[]>(() => {
      const customersByProjectId = new Map<number, Customer>()

      for (const customer of customers) {
         for (const project of customer.tattooProjects) {
            customersByProjectId.set(project.id, customer)
         }
      }

      return projects.flatMap((project: TattooProject) =>
         project.sessions.map((session) => ({
            session,
            customer: customersByProjectId.get(project.id),
            projectId: project.id
         }))
      )
   }, [customers, projects])

   const stats = useMemo(() => {
      const monthIndexByKey = new Map(months.map((month, index) => [month.getTime(), index]))
      const earningsByCurrency = new Map<Currency, Earnings>()
      let finishedCount = 0

      for (const { session } of sessionEntries) {
         if (session.status !== SessionStatus.SUCCESS || session.canceled === true) continue

         const monthIndex = monthIndexByKey.get(startOfMonth(session.starts_at).getTime())

         if (monthIndex === undefined) continue

         finishedCount += 1

         const amount = Math.max(session.price - session.booking_fee, 0)
         const current = earningsByCurrency.get(session.currency) ?? {
            currency: session.currency,
            amount: 0,
            sessions: 0,
            monthlyAmounts: months.map(() => 0)
         }
         const monthlyAmounts = [...current.monthlyAmounts]

         monthlyAmounts[monthIndex] += amount

         earningsByCurrency.set(session.currency, {
            currency: session.currency,
            amount: current.amount + amount,
            sessions: current.sessions + 1,
            monthlyAmounts
         })
      }

      return {
         earnings: [...earningsByCurrency.values()].sort((a, b) => a.currency.localeCompare(b.currency)),
         finishedCount
      }
   }, [months, sessionEntries])

   const chartEarnings = stats.earnings.length > 0
      ? stats.earnings
      : [{ currency: Currency.ARS, amount: 0, sessions: 0, monthlyAmounts: months.map(() => 0) }]

   return (
      <section>
         <div>
            <h2 className='text-lg font-bold'>
               Ganancias mensuales
            </h2>

            <p className='text-sm text-gray-400'>
               {
                  stats.earnings.length === 0
                     ? 'Todavía no hay ganancias registradas en los últimos 6 meses.'
                     : `Se registraron $${formatPrice(stats.earnings.reduce((acc, act) => acc + act.amount, 0))} en los últimos 6 meses.`
               }
            </p>

            <div className='mt-3 rounded-md bg-black-secondary py-3'>
               {chartEarnings.map((earnings) =>
                  <EarningChart key={earnings.currency} months={months} earnings={earnings} />
               )}
            </div>
         </div>
      </section>
   )
}

function EarningChart({ months, earnings }: { months: Date[]; earnings: Earnings }) {
   const width = 640
   const height = 310
   const padding = { top: 32, right: 16, bottom: 36, left: 32 }
   const plotWidth = width - padding.left - padding.right
   const plotHeight = height - padding.top - padding.bottom
   const maxEarnings = Math.max(0, ...earnings.monthlyAmounts)
   const yMax = Math.max(4, Math.ceil(maxEarnings / 4) * 4)
   const ticks = [0, 1, 2, 3, 4].map((index) => (yMax / 4) * index)
   const slotWidth = plotWidth / months.length
   const barWidth = Math.min(56, slotWidth * 0.6)
   const baseline = padding.top + plotHeight

   return (
      <div className='w-full'>
         <svg
            viewBox={`0 0 ${width} ${height}`}
            className='block h-auto w-full'
            role='img'
            aria-label={`Gráfico de ganancias en ${earnings.currency}`}
         >
            {ticks.map((tick) => {
               const y = baseline - (tick / yMax) * plotHeight

               return (
                  <line
                     key={tick}
                     x1={padding.left}
                     x2={width - padding.right}
                     y1={y}
                     y2={y}
                     stroke='#6D6D6D20'
                  />
               )
            })}

            <line
               x1={padding.left}
               x2={width - padding.right}
               y1={baseline}
               y2={baseline}
               stroke='#6D6D6D'
            />
            <line
               x1={padding.left}
               x2={padding.left}
               y1={padding.top}
               y2={baseline}
               stroke='#6D6D6D'
            />

            {months.map((month, index) => {
               const amount = earnings.monthlyAmounts[index] ?? 0
               const barHeight = (amount / yMax) * plotHeight
               const x = padding.left + slotWidth * index + (slotWidth - barWidth) / 2
               const y = baseline - barHeight

               return (
                  <g key={month.getTime()}>
                     <rect
                        x={x}
                        y={y}
                        width={barWidth}
                        height={barHeight}
                        rx={3}
                        className='fill-emerald-500/80 transition-colors hover:fill-emerald-400'
                     >
                        <title>{`${format(month, 'MMMM yyyy', { locale: es })}: ${formatPrice(amount)} ${earnings.currency}`}</title>
                     </rect>

                     {amount > 0 && (
                        <text
                           x={x + barWidth / 2}
                           y={y - 6}
                           textAnchor='middle'
                           className='fill-gray-200 font-mono text-sm'
                        >
                           {formatPrice(amount)}
                        </text>
                     )}

                     <text
                        x={x + barWidth / 2}
                        y={height - 14}
                        textAnchor='middle'
                        className='fill-gray-400 font-mono text-sm capitalize'
                     >
                        {format(month, 'MMM yy', { locale: es })}
                     </text>
                  </g>
               )
            })}
         </svg>
      </div>
   )
}

