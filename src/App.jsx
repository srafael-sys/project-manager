import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import Login from './components/Login'
import Alunos from './components/Alunos'
import Mensalidades from './components/Mensalidades'
import Configuracoes from './components/Configuracoes'
import { LogOut, Wallet, Users, Settings } from 'lucide-react'

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [aba, setAba] = useState('mensalidades')

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-400 flex items-center justify-center">
        Carregando...
      </div>
    )
  }

  if (!session) {
    return <Login />
  }

  const abas = [
    { id: 'mensalidades', label: 'Mensalidades', icon: Wallet },
    { id: 'alunos', label: 'Alunos', icon: Users },
    { id: 'configuracoes', label: 'Configurações', icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-4">
      <div className="max-w-3xl mx-auto">
        <header className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-5">
          <div>
            <h1 className="text-xl font-bold">Project Manager</h1>
            <p className="text-xs text-zinc-400">{session.user.email}</p>
          </div>
          <button
            onClick={() => supabase.auth.signOut()}
            className="flex items-center gap-2 text-sm text-zinc-300 hover:text-white bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg cursor-pointer"
          >
            <LogOut size={16} />
            Sair
          </button>
        </header>

        <nav className="flex gap-2 mb-6 overflow-x-auto">
          {abas.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setAba(id)}
              className={`flex items-center gap-2 text-sm font-medium px-3.5 py-2 rounded-lg transition cursor-pointer ${
                aba === id
                  ? 'bg-red-600 text-white'
                  : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>

        {aba === 'mensalidades' && <Mensalidades />}
        {aba === 'alunos' && <Alunos />}
        {aba === 'configuracoes' && <Configuracoes />}
      </div>
    </div>
  )
}
