'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'

import Button from '@/components/ui/buttons/Button'
import { Product } from '@/domain/inventory/Product'

import { useInventory } from '../../_context/InventoryContext'

export default function LowStock() {
   const [showAllLowStock, setShowAllLowStock] = useState(false)
   const { products } = useInventory()
   const VISIBLE_LIMIT = 5

   const lowStockProducts = useMemo(
      () => products
         .filter((product) => product.isLowStock())
         .sort((a, b) => a.stock - b.stock || a.name.localeCompare(b.name)),
      [products]
   )

   const visibleLowStockProducts = showAllLowStock ? lowStockProducts : lowStockProducts.slice(0, VISIBLE_LIMIT)

   return (
      <section className='flex flex-col gap-3 rounded-md bg-black-secondary p-6'>
         <header className='flex items-start justify-between gap-3'>
            <div className='flex min-w-0 flex-col gap-1'>
               <h2 className='text-lg font-bold'>
                  Productos con bajo stock
               </h2>

               <p className='text-xs text-gray-400'>
                  {lowStockProducts.length} {lowStockProducts.length === 1 ? 'producto por reponer' : 'productos por reponer'}
               </p>
            </div>

            <Link
               href='/inventory'
               className='shrink-0 text-xs text-gray-400 underline decoration-transparent transition-colors hover:text-white hover:decoration-white'
            >
               Ver inventario
            </Link>
         </header>

         {lowStockProducts.length === 0
            ? <EmptyState message='Todos los productos tienen stock suficiente.' />
            :
            <>
               <ul className='flex flex-col divide-y divide-gray-primary'>
                  {visibleLowStockProducts.map((product: Product) => (
                     <li key={product.id} className='flex items-center justify-between gap-3 py-2 text-sm first:pt-0 last:pb-0'>
                        <span className='flex min-w-0 flex-col gap-1'>
                           <span className='truncate font-medium'>{product.name}</span>
                           <span className='truncate text-xs text-gray-400'>
                              {[product.brand, product.type.value].filter(Boolean).join(' · ') || 'Sin marca'}
                           </span>
                        </span>

                        <StockBadge stock={product.stock} />
                     </li>
                  ))}
               </ul>

               {lowStockProducts.length > VISIBLE_LIMIT &&
                  <Button
                     variant='outline'
                     className='mt-3 w-full'
                     onClick={() => setShowAllLowStock((prev) => !prev)}
                     aria-expanded={showAllLowStock}
                  >
                     {showAllLowStock ? 'Ver menos' : 'Ver más'}
                  </Button>
               }
            </>
         }
      </section>
   )
}

function EmptyState({ message }: { message: string }) {
   return (
      <p className='py-6 text-center text-sm text-gray-400'>
         {message}
      </p>
   )
}

function StockBadge({ stock }: { stock: number }) {
   if (stock === 0) {
      return (
         <span className='shrink-0 rounded-sm border border-red-500/30 px-2 py-1 text-xs text-red-400'>
            Sin stock
         </span>
      )
   }

   return (
      <span className='shrink-0 rounded-sm px-2 py-1 text-xs text-amber-500'>
         Stock bajo · {stock}
      </span>
   )
}
