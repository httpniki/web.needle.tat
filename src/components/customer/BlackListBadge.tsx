import InputSelect from '../ui/InputSelect'

interface BlackListBadgeProps {
   status: boolean
   onChange: (blacklist: boolean) => void
}

export default function BlackListBadge({ status, onChange }: BlackListBadgeProps) {
   return (
      <InputSelect
         className={{
            container: 'flex cursor-pointer rounded-md border border-gray-primary bg-black-secondary px-2 py-1 text-sm [&_svg]:hidden'
         }}
         options={[
            { value: 'false', label: 'Activo' },
            { value: 'true', label: 'En la lista negra' }
         ]}
         value={status ? 'true' : 'false'}
         onChange={(v) => onChange(v === 'true')}
      />
   )
}
