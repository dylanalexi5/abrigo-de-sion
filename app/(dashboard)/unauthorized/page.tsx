import { redirect } from 'next/navigation'

export default function UnauthorizedPage() {
  return (
    <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-4">
      <h1 className="text-4xl font-bold text-red-600">Acceso Denegado</h1>
      <p className="text-gray-500">No tienes permisos para acceder a esta sección.</p>
      <button 
        onClick={() => window.history.back()}
        className="text-brand-primary font-bold hover:underline"
      >
        Volver atrás
      </button>
    </div>
  )
}
