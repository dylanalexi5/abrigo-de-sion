import { Metadata } from 'next'
import PosContainer from '@/components/pos/PosContainer'

export const metadata: Metadata = {
  title: 'Punto de Venta | Abrigo de Sión',
  description: 'Sistema de facturación rápida',
}

export default function PosPage() {
  return <PosContainer />
}
