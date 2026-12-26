import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { Save } from 'lucide-react'

export default function Configuracoes() {
  const [form, setForm] = useState({
    nome_academia: '',
    chave_pix: '',
    banco_pix: '',
    titular_pix: '',
    mensagem_padrao: '',
  })
  const [loading, setLoading] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [status, setStatus] = useState('')
  const [erro, setErro] = useState('')
  const [falhaCarga, setFalhaCarga] = useState(false)

  useEffect(() => {
    supabase
      .from('configuracoes')
      .select('*')
      .eq('id', 1)
      .single()
      .then(({ data, error }) => {
        if (data) setForm(data)
        if (error) {
          setErro(`Erro ao carregar: ${error.message}`)
          setFalhaCarga(true)
        }
        setLoading(false)
      })
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSalvando(true)
    setStatus('')
    setErro('')

    const { data, error } = await supabase
      .from('configuracoes')
      .update({
        nome_academia: form.nome_academia,
        chave_pix: form.chave_pix,
        banco_pix: form.banco_pix,
        titular_pix: form.titular_pix,
        mensagem_padrao: form.mensagem_padrao,
      })
      .eq('id', 1)
      .select()

    if (error) setErro(`Erro: ${error.message}`)
    else if (!data.length) setErro('Nada foi salvo. Verifique as permissões no Supabase.')
    else setStatus('Configurações salvas com sucesso!')
    setSalvando(false)
  }

  if (loading) {
    return <div className="text-center text-sm text-zinc-400 py-8">Carregando...</div>
  }

  return (
    <form onSubmit={handleSubmit} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
      <h2 className="text-lg font-semibold">Configurações de Pix e Mensagem</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Nome da academia</label>
          <input
            type="text"
            value={form.nome_academia}
            onChange={(e) => setForm({ ...form, nome_academia: e.target.value })}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-red-500"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Chave Pix</label>
          <input
            type="text"
            value={form.chave_pix}
            onChange={(e) => setForm({ ...form, chave_pix: e.target.value })}
            placeholder="CPF, telefone, e-mail ou chave aleatória"
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-red-500"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Banco</label>
          <input
            type="text"
            value={form.banco_pix}
            onChange={(e) => setForm({ ...form, banco_pix: e.target.value })}
            placeholder="Ex: Nubank"
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-red-500"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Titular da conta</label>
          <input
            type="text"
            value={form.titular_pix}
            onChange={(e) => setForm({ ...form, titular_pix: e.target.value })}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-red-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs text-zinc-400 mb-1">
          Mensagem padrão do WhatsApp (variáveis: {'{nome}'}, {'{modalidade}'}, {'{valor}'}, {'{vencimento}'}, {'{chave_pix}'}, {'{banco}'}, {'{titular}'})
        </label>
        <textarea
          rows={3}
          value={form.mensagem_padrao}
          onChange={(e) => setForm({ ...form, mensagem_padrao: e.target.value })}
          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-red-500"
        />
      </div>

      {status && (
        <p className="text-xs text-emerald-400">{status}</p>
      )}
      {erro && <p className="text-xs text-red-400">{erro}</p>}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={salvando || falhaCarga}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
        >
          <Save size={16} />
          {salvando ? 'Salvando...' : 'Salvar configurações'}
        </button>
      </div>
    </form>
  )
}
