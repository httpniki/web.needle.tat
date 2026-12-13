import type { Metadata } from 'next'

export const metadata: Metadata = {
   title: 'Proyecto - Needle.tat'
}

interface Props {
   children: React.ReactNode
}

export default function ProjectDetailLayout({ children }: Props) {
   return children
}
