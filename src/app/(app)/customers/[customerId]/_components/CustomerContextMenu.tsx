'use client'

import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { deleteCustomer } from '@/actions/customer-actions'
import { useArtist } from '@/app/(app)/_context/ArtistContext'
import { useCustomers } from '@/app/(app)/_context/CustomersContext'
import { useToast } from '@/app/(app)/_context/ToastContext'
import ContextMenu, { Button as ContextMenuButton } from '@/components/ui/ContextMenu'
import type Customer from '@/domain/Customer'
import { buildEmailComposeUrl } from '@/lib/email-compose'

import DeleteCustomerConfirmation from './DeleteCustomerConfirmation'

interface Props {
   customer: Pick<Customer, 'id' | 'name' | 'phone_number' | 'email'>
}

export default function CustomerContextMenu({ customer }: Props) {
   const artist = useArtist()
   const customersStore = useCustomers()
   const toast = useToast()
   const router = useRouter()
   const [menuPosition, setMenuPosition] = useState<{ x: number; y: number } | null>(null)
   const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
   const phoneNumber = customer.phone_number.replace(/\D/g, '')
   const customerEmail = customer.email?.trim()
   const hasEmail = customerEmail !== undefined && customerEmail !== ''
   const isOwner = artist?.app_metadata.role === 'owner'

   const deleteMutation = useMutation({
      mutationFn: async () => await deleteCustomer(customer.id),
      onSuccess: () => {
         customersStore.setCustomers(customersStore.customers.filter((item) => item.id !== customer.id))
         setIsDeleteModalOpen(false)
         router.push('/customers')
      },
      onError: (error) => {
         if (error instanceof Error && error.message) toast.add({ title: 'Error', message: error.message, type: 'error' })
         else toast.add({ title: 'Error', message: 'No se pudo eliminar el cliente.', type: 'error' })
      }
   })

   function handleOpenMenu(event: React.MouseEvent<HTMLButtonElement>) {
      const rect = event.currentTarget.getBoundingClientRect()

      setMenuPosition({
         x: Math.max(8, rect.right - 176),
         y: rect.bottom + 4
      })
   }

   function handleWhatsApp() {
      if (phoneNumber === '') return

      setMenuPosition(null)
      window.open(`https://wa.me/${phoneNumber}`, '_blank', 'noopener,noreferrer')
   }

   function handleEmail() {
      if (customerEmail === undefined || customerEmail === '') return

      const emailUrl = buildEmailComposeUrl({
         fromEmail: artist?.email ?? undefined,
         to: customerEmail,
         subject: 'Needle.tat',
         body: `Hola ${customer.name},`
      })

      setMenuPosition(null)

      if (emailUrl.startsWith('mailto:') === true) {
         window.open(emailUrl, '_self')
         return
      }

      window.open(emailUrl, '_blank', 'noopener,noreferrer')
   }

   function handleOpenDeleteModal() {
      setMenuPosition(null)
      setIsDeleteModalOpen(true)
   }

   function handleDeleteCustomer() {
      if (deleteMutation.isPending === true) return

      deleteMutation.mutate()
   }

   return (
      <>
         <button
            type='button'
            aria-label='Abrir acciones del cliente'
            className='cursor-pointer hover:opacity-80'
            onClick={handleOpenMenu}
         >
            <svg width="1.5em" height="1.5em" viewBox="0 0 24 24" fill="currentColor" data-d-component="icon">
               <path d="M3 12C3 10.8954 3.89543 10 5 10C6.10457 10 7 10.8954 7 12C7 13.1046 6.10457 14 5 14C3.89543 14 3 13.1046 3 12ZM10 12C10 10.8954 10.8954 10 12 10C13.1046 10 14 10.8954 14 12C14 13.1046 13.1046 14 12 14C10.8954 14 10 13.1046 10 12ZM17 12C17 10.8954 17.8954 10 19 10C20.1046 10 21 10.8954 21 12C21 13.1046 20.1046 14 19 14C17.8954 14 17 13.1046 17 12Z" fill="currentColor" />
            </svg>
         </button>

         {(menuPosition !== null) &&
            <ContextMenu
               positionX={menuPosition.x}
               positionY={menuPosition.y}
               onClickOutside={() => setMenuPosition(null)}
            >
               <ContextMenuButton
                  className='flex items-center gap-2'
                  disabled={phoneNumber === ''}
                  onClick={handleWhatsApp}
               >
                  <svg xmlns="http://www.w3.org/2000/svg" width="1.2em" height="1.2em" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                     <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.347-.347.52-.52.174-.174.232-.298.347-.497.115-.198.058-.372-.029-.52-.086-.149-.669-1.611-.916-2.206-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479c0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.885-9.885 9.885m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>

                  Enviar WhatsApp
               </ContextMenuButton>

               {(hasEmail === true) &&
                  <ContextMenuButton
                     className='flex items-center gap-2'
                     onClick={handleEmail}
                  >
                     <svg xmlns="http://www.w3.org/2000/svg" width="1.2em" height="1.2em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                     </svg>

                     Enviar email
                  </ContextMenuButton>
               }

               {(isOwner === true) &&
                  <ContextMenuButton
                     className='flex items-center gap-2 text-red-500'
                     onClick={handleOpenDeleteModal}
                  >
                     <svg xmlns="http://www.w3.org/2000/svg" width="1.2em" height="1.2em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3 6h18" />
                        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                        <path d="M10 11v6" />
                        <path d="M14 11v6" />
                     </svg>

                     Eliminar cliente
                  </ContextMenuButton>
               }
            </ContextMenu>
         }

         {(isDeleteModalOpen === true) &&
            <DeleteCustomerConfirmation
               customer={customer}
               isDeleting={deleteMutation.isPending === true}
               onClose={() => {
                  if (deleteMutation.isPending === false) setIsDeleteModalOpen(false)
               }}
               onConfirm={handleDeleteCustomer}
            />
         }
      </>
   )
}
