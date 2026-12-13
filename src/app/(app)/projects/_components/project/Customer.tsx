import TextInput from '@/components/ui/inputs/TextInput'
import Loader from '@/components/ui/Loader'
import { CustomerObject } from '@/domain/Customer'

interface Props {
   customer: CustomerObject
   customers: CustomerObject[]
   onSelectCustomer?: (customer: CustomerObject) => void
   onChange?<K extends keyof Omit<CustomerObject, 'id'>>(key: K, value: NonNullable<CustomerObject[K]>): void
   loading?: {
      [K in keyof Omit<CustomerObject, 'id'>]?: boolean
   }
   errors?: { field: 'username' | 'name' | 'phone_number' | 'email'; message: string }[]
}

function createEmptyCustomer(): CustomerObject {
   return {
      id: 0,
      name: '',
      username: undefined,
      phone_number: '',
      email: undefined,
      tattooProjects: [],
      blacklist: false,
      created_at: new Date()
   }
}

export default function Customer(props: Props) {
   const selectedValue = (props.customer.id > 0) ? String(props.customer.id) : 'new'

   function handleSelectCustomer(value: string) {
      if (value === 'new') {
         props.onSelectCustomer?.(createEmptyCustomer())
         return
      }

      const selected = props.customers.find((customer) => customer.id === Number(value))
      if (selected) props.onSelectCustomer?.(selected)
   }

   return (
      <section className='flex flex-1 flex-col gap-4 rounded-md border border-gray-primary bg-black-secondary p-5'>
         <header className='flex items-center justify-between gap-2'>
            <h2 className='font-bold'>Cliente</h2>
         </header>

         {(props.errors && props.errors.length > 0) &&
            <p className='text-sm text-red-400'>{props.errors.map(el => el.message)[0]}</p>
         }

         <div className='flex flex-col gap-3 text-sm'>
            <div className='flex items-center gap-4'>
               <label htmlFor='customer-select' className='w-24 shrink-0 text-white/50'>Cliente</label>

               <select
                  id='customer-select'
                  className='w-full cursor-pointer rounded-md border border-gray-primary bg-black-secondary px-3 py-2 text-sm text-white outline-none'
                  value={selectedValue}
                  onChange={(event) => handleSelectCustomer(event.target.value)}
               >
                  <option value='new'>Nuevo cliente</option>

                  {props.customers.map((customer) => (
                     <option key={customer.id} value={customer.id}>
                        {customer.name}{(customer.username) ? ` (@${customer.username})` : ''}
                     </option>
                  ))}
               </select>
            </div>

            <div className='flex items-center gap-4'>
               <div className='flex w-24 shrink-0 items-center gap-2'>
                  <label htmlFor='customer-name' className='text-white/50'>Nombre</label>
                  {(props.loading?.name === true) && <Loader size='14px' className='border-white/30 border-t-white' />}
               </div>

               <TextInput
                  id='customer-name'
                  placeholder='Nombre completo'
                  value={props.customer.name}
                  onChange={(event) => props.onChange?.('name', event.target.value)}
                  error={!!props.errors?.find(el => el.field === 'name')?.message}
               />
            </div>

            <div className='flex items-center gap-4'>
               <div className='flex w-24 shrink-0 items-center gap-2'>
                  <label htmlFor='customer-username' className='text-white/50'>Usuario</label>
                  {(props.loading?.username === true) && <Loader size='14px' className='border-white/30 border-t-white' />}
               </div>

               <TextInput
                  id='customer-username'
                  placeholder='Usuario'
                  value={props.customer.username ?? ''}
                  onChange={(event) => props.onChange?.('username', event.target.value)}
                  error={!!props.errors?.find(el => el.field === 'username')?.message}
               />
            </div>

            <div className='flex items-center gap-4'>
               <div className='flex w-24 shrink-0 items-center gap-2'>
                  <label htmlFor='customer-phone-number' className='text-white/50'>Teléfono</label>
                  {(props.loading?.phone_number === true) && <Loader size='14px' className='border-white/30 border-t-white' />}
               </div>

               <TextInput
                  id='customer-phone-number'
                  placeholder='+5491122334455'
                  value={props.customer.phone_number}
                  onChange={(event) => props.onChange?.('phone_number', event.target.value)}
                  error={!!props.errors?.find(el => el.field === 'phone_number')?.message}
               />
            </div>

            <div className='flex items-center gap-4'>
               <div className='flex w-24 shrink-0 items-center gap-2'>
                  <label htmlFor='customer-email' className='text-white/50'>Email</label>
                  {(props.loading?.email === true) && <Loader size='14px' className='border-white/30 border-t-white' />}
               </div>

               <TextInput
                  id='customer-email'
                  placeholder='email@domain.com'
                  value={props.customer.email ?? ''}
                  onChange={(event) => props.onChange?.('email', event.target.value)}
                  error={!!props.errors?.find(el => el.field === 'email')?.message}
               />
            </div>
         </div>
      </section>
   )
}
