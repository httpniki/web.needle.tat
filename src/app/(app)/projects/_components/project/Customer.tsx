import BlackListBadge from '@/components/customer/BlackListBadge';
import ErrorIcon from '@/components/ui/ErrorIcon';
import Loader from '@/components/ui/Loader';
import SuccessCheckIcon from '@/components/ui/SuccessCheckIcon';
import { CustomerObject } from '@/domain/Customer';

import CustomerEmail from './customer/CustomerEmail';
import CustomerName from './customer/CustomerName';
import CustomerPhoneNumber from './customer/CustomerPhoneNumber';
import CustomerUsername from './customer/CustomerUsername';

interface Props {
   customer: CustomerObject
   enableEdit?: boolean
   enableCustomerSearch?: boolean
   view?: 'Summary' | 'Input'
   onChange?<K extends keyof Omit<CustomerObject, 'id'>>(key: K, value: NonNullable<CustomerObject[K]>): void
   loading?: {
      [K in keyof Omit<CustomerObject, 'id'>]?: boolean
   }
   onSelectCustomer?: (customer: CustomerObject) => void
   errors?: { field: 'username' | 'name' | 'phone_number' | 'email'; message: string }[]

   blacklist: {
      value: boolean
      onChange: (blacklisted: boolean) => void
      isLoading: boolean
      isSuccess?: boolean
      error?: string
   }
}

export default function Customer(props: Props) {
   const isCustomerSelected = props.customer.id > 0

   return (
      <section className="flex w-full flex-1 flex-col gap-2 rounded-sm border border-gray-primary p-6">
         <header className='mb-2 flex flex-col gap-1'>
            <div className='flex w-full flex-col gap-2 md:flex-row'>
               <div className='flex items-center gap-2'>
                  <h6 className="font-bold text-nowrap">Detalles del Cliente</h6>

                  <BlackListBadge status={props.customer.blacklist} onChange={props.blacklist.onChange} />
                  {(props.blacklist.isLoading === true) && <Loader size={16} className='border-white/30 border-t-white' />}
                  {props.blacklist.isSuccess && <SuccessCheckIcon duration={2000} />}
               </div>

               {(isCustomerSelected === true) &&
                  <div className='flex min-w-0 items-center'>
                     {(props.blacklist.error && !props.blacklist.isLoading) &&
                        <p className='ml-1 flex min-w-0 items-center gap-1 text-sm text-red-500'>
                           <span className='shrink-0'><ErrorIcon duration={0} /></span>
                           <span className='truncate'>Error al actualiar al cliente</span>
                        </p>
                     }
                  </div>
               }
            </div>

            {(props.errors && props.errors.length > 0) && <p className='text-sm text-red-700'>{props.errors.map(el => el.message)[0]}</p>}
         </header>

         <fieldset className="flex w-full min-w-0 flex-col gap-6 text-sm md:flex-row">
            <div className='flex min-w-0 flex-1 flex-col gap-2'>
               <CustomerName
                  customerName={props.customer.name}
                  onChange={(value) => { props.onChange?.('name', value) }}
                  loading={props.loading?.name}
                  enableEdit={props.enableEdit}
                  defaultView={props.view ?? 'Summary'}
                  enableCustomerSearch={props.enableCustomerSearch}
                  onSelectCustomer={props.onSelectCustomer}
                  error={props.errors?.find(el => el.field === 'name')?.message}
               />

               <CustomerPhoneNumber
                  phoneNumber={props.customer.phone_number}
                  onChange={(value) => { props.onChange?.('phone_number', value) }}
                  loading={props.loading?.phone_number}
                  enableEdit={props.enableEdit}
                  defaultView={props.view ?? 'Summary'}
                  enableCustomerSearch={props.enableCustomerSearch}
                  onSelectCustomer={props.onSelectCustomer}
                  error={props.errors?.find(el => el.field === 'phone_number')?.message}
               />
            </div>

            <div className='flex min-w-0 flex-1 flex-col gap-2'>
               <CustomerUsername
                  username={props.customer.username}
                  onChange={(value) => { props.onChange?.('username', value) }}
                  loading={props.loading?.username}
                  enableEdit={props.enableEdit}
                  defaultView={props.view ?? 'Summary'}
                  enableCustomerSearch={props.enableCustomerSearch}
                  onSelectCustomer={props.onSelectCustomer}
                  error={props.errors?.find(el => el.field === 'username')?.message}
               />

               <CustomerEmail
                  email={props.customer.email}
                  onChange={(value) => { props.onChange?.('email', value) }}
                  loading={props.loading?.email}
                  enableEdit={props.enableEdit}
                  defaultView={props.view ?? 'Summary'}
                  enableCustomerSearch={props.enableCustomerSearch}
                  onSelectCustomer={props.onSelectCustomer}
                  error={props.errors?.find(el => el.field === 'email')?.message}
               />
            </div>
         </fieldset>
      </section >
   )
}
