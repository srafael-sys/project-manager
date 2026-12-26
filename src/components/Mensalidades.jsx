import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { CheckCircle2, MessageCircle, Undo2 } from 'lucide-react'

function mesAtualISO() {
  const hoje = new Date()
  const ano = hoje.getFullYear()
  const mes = String(hoje.getMonth() + 1).padStart(2, '0')
  return `${ano}-${mes}`
}

export default function Mensalidades() {
  const [mesRef, setMesRef] = useState(mesAtualISO())
  const [filtroModalidade, setFiltroModalidade] = useState('Todas')
  const [alunos, setAlunos] = useState([])
  const [pagamentos, setPagamentos] = useState([])
  const [config, setConfig] = useState(null)
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState('')

  const carregarDados = async () => {
    setLoading(true)
    setErro('')

    const [resAlunos, resPagamentos, resConfig] = await Promise.all([
      supabase.from('alunos').select('*').eq('ativo', true).order('dia_vencimento', { ascending: true }),
      supabase.from('pagamentos').select('*').eq('mes_referencia', mesRef),
      supabase.from('configuracoes').select('*').eq('id', 1).single(),
    ])

    if (resAlunos.error) setErro(resAlunos.error.message)
    else setAlunos(resAlunos.data || [])

    if (resPagamentos.error) setErro(resPagamentos.error.message)
    else setPagamentos(resPagamentos.data || [])

    if (resConfig.data) setConfig(resConfig.data)
    setLoading(false)
  }

  useEffect(() => {
    carregarDados()
  }, [mesRef])

  const marcarPago = async (aluno) => {
    const { error } = await supabase.from('pagamentos').insert([
      {
        aluno_id: aluno.id,
        mes_referencia: mesRef,
        valor_pago: aluno.valor_mensalidade,
      },
    ])
    if (error) setErro(`Erro ao registar pagamento: ${error.message}`)
    else carregarDados()
  }

  const desfazerPagamento = async (pagamentoId) => {
    const { error } = await supabase.from('pagamentos').delete().eq('id', pagamentoId)
    if (error) setErro(`Erro ao desfazer: ${error.message}`)
    else carregarDados()
  }

  const gerarLinkWhatsApp = (aluno) => {
    const telefoneLimpo = aluno.telefone.replace(/\D/g, '')
    const numero = telefoneLimpo.startsWith('55') ? telefoneLimpo : `55${telefoneLimpo}`
    const valorFmt = Number(aluno.valor_mensalidade).toFixed(2).replace('.', ',')

    const modelo =
      config?.mensagem_padrao ||
      'Olá {nome}, passando para lembrar que sua mensalidade de {modalidade} (R$ {valor}) vence dia {vencimento}. Segue o Pix: {chave_pix} ({banco} - {titular}).'

    const mensagem = modelo
      .replace('{nome}', aluno.nome)
      .replace('{modalidade}', aluno.modalidade || 'Muay Thai')
      .replace('{valor}', valorFmt)
      .replace('{vencimento}', String(aluno.dia_vencimento))
      .replace('{chave_pix}', config?.chave_pix || '(definir nas configurações)')
      .replace('{banco}', config?.banco_pix || '')
      .replace('{titular}', config?.titular_pix || '')

    return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`
  }

  const hoje = new Date()
  const mesAtual = mesAtualISO()
  const diaHoje = hoje.getDate()

  const alunosFiltrados =
    filtroModalidade === 'Todas'
      ? alunos
      : alunos.filter((a) => (a.modalidade || 'Muay Thai') === filtroModalidade)

  const mapaPagamentos = new Map(pagamentos.map((p) => [p.aluno_id, p]))
  const pagamentosFiltrados = alunosFiltrados
    .map((a) => mapaPagamentos.get(a.id))
    .filter(Boolean)

  const totalRecebido = pagamentosFiltrados.reduce((acc, p) => acc + Number(p.valor_pago), 0)
  const totalPrevisto = alunosFiltrados.reduce((acc, a) => acc + Number(a.valor_mensalidade), 0)
  const totalPendente = Math.max(0, totalPrevisto - totalRecebido)

  const filtros = ['Todas', 'Muay Thai', 'Boxe', 'Muay Thai + Boxe']

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Mensalidades</h2>
          <p className="text-xs text-zinc-400">
            {pagamentosFiltrados.length} de {alunosFiltrados.length} alunos pagos neste mês
          </p>
        </div>

        <input
          type="month"
          value={mesRef}
          onChange={(e) => setMesRef(e.target.value)}
          className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-red-500"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {filtros.map((mod) => (
          <button
            key={mod}
            onClick={() => setFiltroModalidade(mod)}
            className={`text-xs font-medium px-3 py-1.5 rounded-lg transition cursor-pointer ${
              filtroModalidade === mod
                ? 'bg-zinc-100 text-zinc-950'
                : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
            }`}
          >
            {mod}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
          <p className="text-xs text-zinc-400">Recebido</p>
          <p className="text-xl font-bold text-emerald-400 mt-1">
            R$ {totalRecebido.toFixed(2).replace('.', ',')}
          </p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
          <p className="text-xs text-zinc-400">Pendente</p>
          <p className="text-xl font-bold text-amber-400 mt-1">
            R$ {totalPendente.toFixed(2).replace('.', ',')}
          </p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
          <p className="text-xs text-zinc-400">Previsto no mês</p>
          <p className="text-xl font-bold text-zinc-100 mt-1">
            R$ {totalPrevisto.toFixed(2).replace('.', ',')}
          </p>
        </div>
      </div>

      {erro && (
        <div className="text-sm text-red-400 bg-red-950/40 border border-red-900/50 rounded-lg px-3 py-2">
          {erro}
        </div>
      )}

      {loading ? (
        <div className="text-center text-sm text-zinc-400 py-8">Carregando mensalidades...</div>
      ) : alunosFiltrados.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center text-zinc-400 text-sm">
          Nenhum aluno encontrado nesta modalidade.
        </div>
      ) : (
        <div className="space-y-2">
          {alunosFiltrados.map((aluno) => {
            const pagamento = mapaPagamentos.get(aluno.id)
            const atrasado =
              !pagamento && (mesRef < mesAtual || (mesRef === mesAtual && aluno.dia_vencimento < diaHoje))

            return (
              <div
                key={aluno.id}
                className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{aluno.nome}</p>
                    <span className="text-[10px] uppercase tracking-wider bg-zinc-800 text-zinc-300 px-1.5 py-0.5 rounded">
                      {aluno.modalidade || 'Muay Thai'}
                    </span>
                    {pagamento ? (
                      <span className="text-[10px] uppercase tracking-wider bg-emerald-950 text-emerald-400 border border-emerald-900/60 px-1.5 py-0.5 rounded">
                        Pago
                      </span>
                    ) : atrasado ? (
                      <span className="text-[10px] uppercase tracking-wider bg-red-950 text-red-400 border border-red-900/60 px-1.5 py-0.5 rounded">
                        Atrasado
                      </span>
                    ) : (
                      <span className="text-[10px] uppercase tracking-wider bg-amber-950 text-amber-400 border border-amber-900/60 px-1.5 py-0.5 rounded">
                        Pendente
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Vence dia {aluno.dia_vencimento} • R${' '}
                    {Number(aluno.valor_mensalidade).toFixed(2).replace('.', ',')}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {pagamento ? (
                    <button
                      onClick={() => desfazerPagamento(pagamento.id)}
                      className="flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white bg-zinc-950 border border-zinc-800 px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      <Undo2 size={14} />
                      Desfazer
                    </button>
                  ) : (
                    <>
                      <a
                        href={gerarLinkWhatsApp(aluno)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-xs font-medium text-emerald-300 hover:text-emerald-200 bg-emerald-950/60 border border-emerald-900/60 px-3 py-1.5 rounded-lg"
                      >
                        <MessageCircle size={14} />
                        Cobrar
                      </a>
                      <button
                        onClick={() => marcarPago(aluno)}
                        className="flex items-center gap-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-lg cursor-pointer"
                      >
                        <CheckCircle2 size={14} />
                        Marcar pago
                      </button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
