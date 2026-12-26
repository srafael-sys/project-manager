import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { CheckCircle2, MessageCircle, Undo2 } from 'lucide-react'

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

function mesAtualISO(hoje = new Date()) {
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
  const [falhou, setFalhou] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [recarga, setRecarga] = useState(0)

  useEffect(() => {
    // evita que a resposta atrasada de um mês antigo apareça no mês novo
    let cancelado = false

    const carregarDados = async () => {
      setLoading(true)
      setErro('')

      const [resAlunos, resPagamentos, resConfig] = await Promise.all([
        supabase.from('alunos').select('*').order('dia_vencimento', { ascending: true }),
        supabase.from('pagamentos').select('*').eq('mes_referencia', mesRef),
        supabase.from('configuracoes').select('*').eq('id', 1).single(),
      ])
      if (cancelado) return

      const falha = resAlunos.error || resPagamentos.error || resConfig.error
      setFalhou(Boolean(falha))
      if (falha) {
        setErro(`Erro ao carregar: ${falha.message}`)
      } else {
        setAlunos(resAlunos.data)
        setPagamentos(resPagamentos.data)
        setConfig(resConfig.data)
      }
      setLoading(false)
    }

    carregarDados()
    return () => {
      cancelado = true
    }
  }, [mesRef, recarga])

  const marcarPago = async (aluno) => {
    setSalvando(true)
    const { error } = await supabase.from('pagamentos').insert([
      {
        aluno_id: aluno.id,
        mes_referencia: mesRef,
        valor_pago: aluno.valor_mensalidade,
      },
    ])
    if (error) setErro(`Erro ao registrar pagamento: ${error.message}`)
    else setRecarga((n) => n + 1)
    setSalvando(false)
  }

  const desfazerPagamento = async (pagamentoId) => {
    const { error } = await supabase.from('pagamentos').delete().eq('id', pagamentoId)
    if (error) setErro(`Erro ao desfazer: ${error.message}`)
    else setRecarga((n) => n + 1)
  }

  const gerarLinkWhatsApp = (aluno, atrasado) => {
    const telefoneLimpo = aluno.telefone.replace(/\D/g, '')
    const numero = telefoneLimpo.length <= 11 ? `55${telefoneLimpo}` : telefoneLimpo
    const valorFmt = Number(aluno.valor_mensalidade).toFixed(2).replace('.', ',')

    const [anoRef, mesNum] = mesRef.split('-').map(Number)
    // dia 31 em mês mais curto vira o último dia do mês
    const dia = Math.min(aluno.dia_vencimento, new Date(anoRef, mesNum, 0).getDate())
    const vencimentoData = `${String(dia).padStart(2, '0')}/${String(mesNum).padStart(2, '0')}/${anoRef}`
    const mensagemAtraso =
      'Olá {nome}, tudo bem? A mensalidade de {modalidade} (R$ {valor}) referente a ' +
      `${MESES[mesNum - 1].toLowerCase()}/${anoRef}, com vencimento em ${vencimentoData}, ` +
      'ainda está em aberto. Segue o Pix: {chave_pix} ({banco} - {titular}). Se já pagou, é só me avisar.'

    const modelo = atrasado
      ? mensagemAtraso
      : config?.mensagem_padrao ||
      'Olá {nome}, passando para lembrar que sua mensalidade de {modalidade} (R$ {valor}) vence dia {vencimento}. Segue o Pix: {chave_pix} ({banco} - {titular}).'

    const mensagem = modelo
      .replaceAll('{nome}', aluno.nome)
      .replaceAll('{modalidade}', aluno.modalidade || 'Muay Thai')
      .replaceAll('{valor}', valorFmt)
      .replaceAll('{vencimento}', String(aluno.dia_vencimento))
      .replaceAll('{chave_pix}', config?.chave_pix || '(definir nas configurações)')
      .replaceAll('{banco}', config?.banco_pix || '')
      .replaceAll('{titular}', config?.titular_pix || '')

    return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`
  }

  const hoje = new Date()
  const mesAtual = mesAtualISO()
  const diaHoje = hoje.getDate()

  const mapaPagamentos = new Map(pagamentos.map((p) => [p.aluno_id, p]))

  // Entra no mês quem pagou nele, ou quem está ativo e já era cadastrado
  const alunosFiltrados = alunos.filter((a) => {
    const modalidade = a.modalidade || 'Muay Thai'
    // quem faz as duas aparece na turma de Muay Thai e na de Boxe
    const noFiltro =
      filtroModalidade === 'Todas' ||
      modalidade === filtroModalidade ||
      modalidade === 'Muay Thai + Boxe'
    const cadastrado = mesAtualISO(new Date(a.criado_em)) <= mesRef
    return noFiltro && (mapaPagamentos.has(a.id) || (a.ativo && cadastrado))
  })

  const pagamentosFiltrados = alunosFiltrados.map((a) => mapaPagamentos.get(a.id)).filter(Boolean)
  const totalRecebido = pagamentosFiltrados.reduce((acc, p) => acc + Number(p.valor_pago), 0)
  const totalPrevisto = alunosFiltrados.reduce(
    (acc, a) => acc + Number(mapaPagamentos.get(a.id)?.valor_pago ?? a.valor_mensalidade), 0)
  const totalPendente = totalPrevisto - totalRecebido

  const [ano, mes] = mesRef.split('-')
  const anos = Array.from({ length: 5 }, (_, i) => String(hoje.getFullYear() - 3 + i))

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

        <div className="flex gap-2">
          <select
            aria-label="Mês"
            value={mes}
            onChange={(e) => setMesRef(`${ano}-${e.target.value}`)}
            className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-red-500"
          >
            {MESES.map((nome, i) => (
              <option key={nome} value={String(i + 1).padStart(2, '0')}>{nome}</option>
            ))}
          </select>
          <select
            aria-label="Ano"
            value={ano}
            onChange={(e) => setMesRef(`${e.target.value}-${mes}`)}
            className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-red-500"
          >
            {anos.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
      </div>

      {filtroModalidade !== 'Todas' && filtroModalidade !== 'Muay Thai + Boxe' && (
        <p className="text-xs text-zinc-500">
          Inclui quem faz Muay Thai + Boxe. Não some os totais das duas turmas.
        </p>
      )}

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

      {!falhou && !loading && (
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
      )}

      {erro && (
        <div className="text-sm text-red-400 bg-red-950/40 border border-red-900/50 rounded-lg px-3 py-2">
          {erro}
        </div>
      )}

      {falhou ? null : loading ? (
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
                        href={gerarLinkWhatsApp(aluno, atrasado)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-xs font-medium text-emerald-300 hover:text-emerald-200 bg-emerald-950/60 border border-emerald-900/60 px-3 py-1.5 rounded-lg"
                      >
                        <MessageCircle size={14} />
                        Cobrar
                      </a>
                      <button
                        onClick={() => marcarPago(aluno)}
                        disabled={salvando}
                        className="flex items-center gap-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 px-3 py-1.5 rounded-lg cursor-pointer"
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
