import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { UserPlus, Pencil, Power, X, Check } from 'lucide-react'

const formInicial = {
  nome: '',
  telefone: '',
  modalidade: 'Muay Thai',
  dia_vencimento: 10,
  valor_mensalidade: 100,
}

export default function Alunos() {
  const [alunos, setAlunos] = useState([])
  const [loading, setLoading] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [form, setForm] = useState(formInicial)
  const [editandoId, setEditandoId] = useState(null)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [filtro, setFiltro] = useState('Todas')

  const carregarAlunos = async () => {
    setLoading(true)
    setErro('')
    const { data, error } = await supabase
      .from('alunos')
      .select('*')
      .order('ativo', { ascending: false })
      .order('nome', { ascending: true })

    if (error) {
      setErro(`Erro ao carregar: ${error.message}`)
    } else if (data) {
      setAlunos(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    carregarAlunos()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSalvando(true)
    setErro('')

    const payload = {
      nome: form.nome.trim(),
      telefone: form.telefone.replace(/\D/g, ''),
      modalidade: form.modalidade,
      dia_vencimento: Number(form.dia_vencimento),
      valor_mensalidade: Number(form.valor_mensalidade),
    }

    const { error } = editandoId
      ? await supabase.from('alunos').update(payload).eq('id', editandoId)
      : await supabase.from('alunos').insert([payload])

    if (error) {
      setErro(`Erro ao salvar: ${error.message}`)
      setSalvando(false)
      return
    }

    setForm(formInicial)
    setEditandoId(null)
    setMostrarForm(false)
    setSalvando(false)
    carregarAlunos()
  }

  const iniciarEdicao = (aluno) => {
    setForm({
      nome: aluno.nome,
      telefone: aluno.telefone,
      modalidade: aluno.modalidade || 'Muay Thai',
      dia_vencimento: aluno.dia_vencimento,
      valor_mensalidade: aluno.valor_mensalidade,
    })
    setEditandoId(aluno.id)
    setMostrarForm(true)
  }

  const alternarAtivo = async (aluno) => {
    const { error } = await supabase
      .from('alunos')
      .update({ ativo: !aluno.ativo })
      .eq('id', aluno.id)

    if (error) {
      setErro(`Erro ao atualizar status: ${error.message}`)
      return
    }
    carregarAlunos()
  }

  const cancelar = () => {
    setForm(formInicial)
    setEditandoId(null)
    setMostrarForm(false)
    setErro('')
  }

  const alunosVisiveis = alunos.filter((a) => {
    const modalidade = a.modalidade || 'Muay Thai'
    return filtro === 'Todas' || modalidade === filtro || modalidade === 'Muay Thai + Boxe'
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Alunos</h2>
          <p className="text-xs text-zinc-400">
            {alunos.filter((a) => a.ativo).length} ativos de {alunos.length} cadastrados
          </p>
        </div>
        {!mostrarForm && (
          <button
            onClick={() => setMostrarForm(true)}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium px-3 py-2 rounded-lg transition cursor-pointer"
          >
            <UserPlus size={16} />
            Novo aluno
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {['Todas', 'Muay Thai', 'Boxe', 'Muay Thai + Boxe'].map((mod) => (
          <button
            key={mod}
            onClick={() => setFiltro(mod)}
            className={`text-xs font-medium px-3 py-1.5 rounded-lg transition cursor-pointer ${
              filtro === mod
                ? 'bg-zinc-100 text-zinc-950'
                : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
            }`}
          >
            {mod}
          </button>
        ))}
      </div>

      {erro && (
        <div className="text-sm text-red-400 bg-red-950/40 border border-red-900/50 rounded-lg px-3 py-2">
          {erro}
        </div>
      )}

      {mostrarForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">
              {editandoId ? 'Editar aluno' : 'Cadastrar novo aluno'}
            </h3>
            <button
              type="button"
              onClick={cancelar}
              className="text-zinc-400 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Nome completo</label>
              <input
                type="text"
                required
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                placeholder="Ex: João Silva"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">WhatsApp (com DDD)</label>
              <input
                type="text"
                required
                value={form.telefone}
                onChange={(e) => setForm({ ...form, telefone: e.target.value })}
                placeholder="Ex: 91988887777"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Modalidade</label>
              <select
                value={form.modalidade}
                onChange={(e) => setForm({ ...form, modalidade: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-red-500"
              >
                <option value="Muay Thai">Muay Thai</option>
                <option value="Boxe">Boxe</option>
                <option value="Muay Thai + Boxe">Muay Thai + Boxe</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Dia de vencimento</label>
              <input
                type="number"
                min={1}
                max={31}
                required
                value={form.dia_vencimento}
                onChange={(e) => setForm({ ...form, dia_vencimento: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs text-zinc-400 mb-1">Valor da mensalidade (R$)</label>
              <input
                type="number"
                step="0.01"
                min={0}
                required
                value={form.valor_mensalidade}
                onChange={(e) => setForm({ ...form, valor_mensalidade: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={cancelar}
              className="px-3 py-2 text-sm text-zinc-300 hover:text-white bg-zinc-800 rounded-lg cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-lg cursor-pointer"
            >
              <Check size={16} />
              {salvando ? 'Salvando...' : editandoId ? 'Salvar alterações' : 'Cadastrar'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-center text-sm text-zinc-400 py-8">Carregando alunos...</div>
      ) : alunos.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center text-zinc-400 text-sm">
          Nenhum aluno cadastrado ainda. Clique em <strong>Novo aluno</strong> para começar.
        </div>
      ) : alunosVisiveis.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center text-zinc-400 text-sm">
          Nenhum aluno nesta modalidade.
        </div>
      ) : (
        <div className="space-y-2">
          {alunosVisiveis.map((aluno) => (
            <div
              key={aluno.id}
              className={`bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center justify-between gap-3 ${
                !aluno.ativo ? 'opacity-50' : ''
              }`}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium truncate">{aluno.nome}</p>
                  <span className="text-[10px] uppercase tracking-wider bg-zinc-800 text-zinc-300 px-1.5 py-0.5 rounded">
                    {aluno.modalidade || 'Muay Thai'}
                  </span>
                  {!aluno.ativo && (
                    <span className="text-[10px] uppercase tracking-wider bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded">
                      Inativo
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Vence dia {aluno.dia_vencimento} • R${' '}
                  {Number(aluno.valor_mensalidade).toFixed(2).replace('.', ',')} •{' '}
                  {aluno.telefone}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => iniciarEdicao(aluno)}
                  title="Editar"
                  className="p-2 text-zinc-400 hover:text-white bg-zinc-950 border border-zinc-800 rounded-lg cursor-pointer"
                >
                  <Pencil size={15} />
                </button>
                <button
                  onClick={() => alternarAtivo(aluno)}
                  title={aluno.ativo ? 'Desativar' : 'Reativar'}
                  className={`p-2 bg-zinc-950 border border-zinc-800 rounded-lg cursor-pointer ${
                    aluno.ativo
                      ? 'text-zinc-400 hover:text-red-400'
                      : 'text-emerald-400 hover:text-emerald-300'
                  }`}
                >
                  <Power size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
