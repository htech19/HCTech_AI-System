"use client"
import { useState, useEffect } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { motion, AnimatePresence } from "framer-motion"
import toast from "react-hot-toast"
import { api } from "@/lib/api"

interface OmniRouteRule {
  id: number
  name: string
  channel: string
  condition_type: string
  condition_value: string
  target_agent_id: string
  priority: number
  auto_reply: boolean
  auto_reply_template?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

interface Agent {
  id: string
  name: string
  role: string
  avatar: string
  color: string
}

interface ChannelTest {
  channel: string
  sender: string
  content: string
}

const CHANNELS = [
  { id: "whatsapp", icon: "💬", label: "WhatsApp", color: "bg-green-500/10 border-green-500/30 text-green-400" },
  { id: "facebook", icon: "📘", label: "Facebook", color: "bg-blue-500/10 border-blue-500/30 text-blue-400" },
  { id: "instagram", icon: "📸", label: "Instagram", color: "bg-pink-500/10 border-pink-500/30 text-pink-400" },
  { id: "google_maps", icon: "📍", label: "Google Maps", color: "bg-red-500/10 border-red-500/30 text-red-400" },
  { id: "email", icon: "✉️", label: "Email", color: "bg-purple-500/10 border-purple-500/30 text-purple-400" },
]

const CONDITION_TYPES = [
  { id: "all", label: "Todas as mensagens" },
  { id: "keyword", label: "Palavra-chave" },
  { id: "sender", label: "Remetente" },
  { id: "priority", label: "Prioridade" },
  { id: "time", label: "Horário" },
]

const agentColors: Record<string, string> = {
  "hc-ceo": "from-purple-500 to-purple-700",
  "hc-seo": "from-green-500 to-green-700",
  "hc-social": "from-pink-500 to-pink-700",
  "hc-content": "from-orange-500 to-orange-700",
  "hc-code": "from-blue-500 to-blue-700",
}

export default function OmniRoutePage() {
  const qc = useQueryClient()
  const [modal, setModal] = useState<{ type: "create" | "edit"; rule?: OmniRouteRule } | null>(null)
  const [testModal, setTestModal] = useState(false)
  const [testResult, setTestResult] = useState<any>(null)
  const [testInput, setTestInput] = useState<ChannelTest>({
    channel: "whatsapp",
    sender: "",
    content: "",
  })
  const [activeTab, setActiveTab] = useState<"rules" | "test">("rules")

  const { data: rules = [], isLoading } = useQuery<OmniRouteRule[]>({
    queryKey: ["omniroute-rules"],
    queryFn: () => api.get("/omniroute/rules").then((r) => r.data),
  })

  const { data: agents = [] } = useQuery<Agent[]>({
    queryKey: ["omniroute-agents"],
    queryFn: () => api.get("/agents").then((r) => r.data),
  })

  const createMut = useMutation({
    mutationFn: (data: any) => api.post("/omniroute/rules", data).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["omniroute-rules"] })
      setModal(null)
      toast.success("Regra criada com sucesso!")
    },
    onError: (e: any) => toast.error(e.response?.data?.detail || "Erro ao criar regra"),
  })

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      api.patch(`/omniroute/rules/${id}`, data).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["omniroute-rules"] })
      setModal(null)
      toast.success("Regra atualizada!")
    },
    onError: (e: any) => toast.error(e.response?.data?.detail || "Erro ao atualizar regra"),
  })

  const deleteMut = useMutation({
    mutationFn: (id: number) => api.delete(`/omniroute/rules/${id}`).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["omniroute-rules"] })
      toast.success("Regra excluída!")
    },
    onError: (e: any) => toast.error(e.response?.data?.detail || "Erro ao excluir regra"),
  })

  const testMut = useMutation({
    mutationFn: (data: ChannelTest) =>
      api.get("/omniroute/test", {
        params: { channel: data.channel, sender: data.sender, content: data.content },
      }).then((r) => r.data),
    onSuccess: (data) => {
      setTestResult(data)
      toast.success(`Roteado para: ${data.agent_name || "nenhuma regra"}`)
    },
    onError: (e: any) => toast.error(e.response?.data?.detail || "Erro no teste"),
  })

  const channelCfg = (id: string) => CHANNELS.find((c) => c.id === id) || CHANNELS[0]
  const agentById = (id: string) => (agents as Agent[]).find((a) => a.id === id)
  const condLabel = (id: string) => CONDITION_TYPES.find((c) => c.id === id)?.label || id

  const handleDelete = (id: number, name: string) => {
    if (window.confirm(`Excluir regra "${name}"?`)) {
      deleteMut.mutate(id)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">🔀 OmniRoute</h2>
          <p className="text-xs text-slate-400">
            Roteamento multicanal de mensagens para agentes IA — WhatsApp, Facebook, Instagram, Google Maps, Email
          </p>
        </div>
        <div className="flex gap-2">
          {(["rules", "test"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors ${
                activeTab === t ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              {t === "rules" ? "📋 Regras" : "🧪 Teste de Roteamento"}
            </button>
          ))}
        </div>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Regras Ativas", value: rules.filter((r) => r.is_active).length, color: "text-green-400" },
          { label: "Canais", value: CHANNELS.length, color: "text-blue-400" },
          { label: "Agentes Destino", value: new Set(rules.map((r) => r.target_agent_id)).size, color: "text-purple-400" },
          { label: "Auto-resposta", value: rules.filter((r) => r.auto_reply).length, color: "text-yellow-400" },
        ].map((s, i) => (
          <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <p className="text-xs text-slate-400">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {activeTab === "rules" ? (
        <>
          {/* Lista de regras */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Regras de Roteamento</h3>
              <button
                onClick={() =>
                  setModal({ type: "create" })
                }
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border bg-slate-800 border-slate-700 text-white hover:bg-slate-700 transition-colors"
              >
                + Nova Regra
              </button>
            </div>

            <div className="divide-y divide-slate-800">
              {rules.length === 0 ? (
                <div className="p-10 text-center text-slate-500">
                  <p>Nenhuma regra configurada.</p>
                  <button
                    onClick={() => setModal({ type: "create" })}
                    className="mt-4 text-xs text-blue-400 underline"
                  >
                    Criar primeira regra
                  </button>
                </div>
              ) : (
                rules.map((rule) => {
                  const agent = agentById(rule.target_agent_id)
                  const ch = channelCfg(rule.channel)
                  return (
                    <motion.div
                      key={rule.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex items-center justify-between p-4 hover:bg-slate-800/30 transition-colors ${
                        rule.is_active ? "" : "opacity-70"
                      }`}
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${ch.color}`}
                        >
                          {ch.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <p className="text-sm font-medium text-white truncate">{rule.name}</p>
                            <span
                              className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                                rule.is_active ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-slate-700 text-slate-500 border border-slate-600"
                              }`}
                            >
                              {rule.is_active ? "Ativo" : "Inativo"}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 truncate">
                            {condLabel(rule.condition_type)}:
                            <span className="font-mono text-xs text-slate-300">{rule.condition_value || "—"}</span>
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-slate-500">Prioridade #{rule.priority}</span>
                            {rule.auto_reply && (
                              <span className="text-xs text-yellow-400">🤖 Auto-resposta</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <div className="text-right">
                          <p className={`text-xs font-medium ${agent?.color.includes("purple") ? "text-purple-400" : agent?.color.includes("green") ? "text-green-400" : agent?.color.includes("pink") ? "text-pink-400" : agent?.color.includes("orange") ? "text-orange-400" : "text-blue-400"}`}>
                            {agent?.avatar} {agent?.name}
                          </p>
                          <p className="text-[10px] text-slate-500">{agent?.role}</p>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => setModal({ type: "edit", rule })}
                            className="w-7 h-7 rounded bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs leading-none hover:bg-slate-700"
                            title="Editar"
                          >
                            ✎
                          </button>
                          <button
                            onClick={() => handleDelete(rule.id, rule.name)}
                            className="w-7 h-7 rounded bg-slate-800 text-red-400 hover:bg-red-500/10 flex items-center justify-center text-xs leading-none hover:text-red-400"
                            title="Excluir"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )
                })
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-white mb-6">🧪 Teste de Roteamento</h3>
          <p className="text-xs text-slate-400 mb-4">
            Simule o recebimento de uma mensagem para verificar qual agente seria acionado.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1.5">Canal</label>
                <div className="flex gap-2">
                  {CHANNELS.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setTestInput({ ...testInput, channel: c.id })}
                      className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all border ${
                        testInput.channel === c.id ? `${c.color} text-white` : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600"
                      }`}
                    >
                      {c.icon} {c.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1.5">Remetente</label>
                <input
                  type="text"
                  placeholder="numero@exemplo.com"
                  value={testInput.sender}
                  onChange={(e) => setTestInput({ ...testInput, sender: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1.5">Conteúdo da mensagem</label>
                <textarea
                  placeholder="Oi, preciso consertar a tela do meu iPhone..."
                  value={testInput.content}
                  onChange={(e) => setTestInput({ ...testInput, content: e.target.value })}
                  rows={3}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="pt-2">
                <button
                  onClick={() => testMut.mutate(testInput)}
                  disabled={testMut.isPending}
                  className={`w-full py-3 rounded-lg text-sm font-medium transition-colors ${
                    testMut.isPending ? "bg-slate-700 text-slate-400" : "bg-blue-600 text-white hover:bg-blue-500"
                  }`}
                >
                  {testMut.isPending ? "Testando..." : "🧪 Testar Roteamento"}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {testResult ? (
                <div className="p-4 rounded-xl border">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">{testResult.routed_to === "nenhum" ? "⚠️" : "✅"}</span>
                    <div>
                      <p className={`text-sm font-bold ${testResult.routed_to === "nenhum" ? "text-yellow-400" : "text-green-400"}`}>
                        {testResult.routed_to === "nenhum" ? "Sem regra encontrada" : "Mensagem roteada!"}
                      </p>
                      <p className="text-xs text-slate-400">{testResult.agent_name || "—"}</p>
                    </div>
                  </div>
                  {testResult.rule_applied && (
                    <div className="space-y-2 mb-3">
                      <p className="text-[10px] uppercase font-semibold text-slate-500 mb-1">Regra aplicada</p>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400">Nome:</span>
                        <span className="text-xs text-white">{testResult.rule_applied.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400">Condição:</span>
                        <span className="text-xs text-white">
                          {testResult.rule_applied.condition_type}: {testResult.rule_applied.channel}
                        </span>
                      </div>
                    </div>
                  )}
                  {testResult.response && (
                    <div className="bg-slate-800 rounded-lg p-3 border border-slate-700">
                      <p className="text-[10px] uppercase font-semibold text-slate-500 mb-1">Resposta automática gerada</p>
                      <p className="text-xs text-slate-300 italic">{testResult.response}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-xl border border-dashed border-slate-700 bg-slate-800/50 text-center">
                  <p className="text-xs text-slate-500">Resultado do teste aparecerá aqui</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Modal de criar/editar regra */}
      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setModal(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto w-full max-w-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-semibold text-white">
                    {modal.type === "create" ? "Nova Regra" : "Editar Regra"}
                  </h3>
                  <button onClick={() => setModal(null)} className="text-slate-400 hover:text-white">✕</button>
                </div>
                <p className="text-xs text-slate-400">
                  Defina quem recebe mensagens de cada canal com base em condições.
                </p>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Nome da regra</label>
                    <input
                      type="text"
                      placeholder="ex: WhatsApp - Reparos de Tela"
                      defaultValue={modal.rule?.name || ""}
                      ref={(el) => {
                        if (el) el.name = "name"
                      }}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Canal</label>
                    <select
                      defaultValue={modal.rule?.channel || "whatsapp"}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                    >
                      {CHANNELS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.icon} {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Tipo de condição</label>
                    <select
                      defaultValue={modal.rule?.condition_type || "all"}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                    >
                      {CONDITION_TYPES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Valor da condição</label>
                    <input
                      type="text"
                      placeholder="ex: consertar, tela, iPhone"
                      defaultValue={modal.rule?.condition_value || ""}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      Deixe vazio para "Todas as mensagens"
                    </p>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">Agente de destino</label>
                  <select
                    defaultValue={modal.rule?.target_agent_id || "hc-ceo"}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                  >
                    {(agents as Agent[]).map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.avatar} {a.name} — {a.role}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Prioridade (1 = maior)</label>
                    <input
                      type="number"
                      min="1"
                      defaultValue={modal.rule?.priority || 1}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="text-xs font-medium text-slate-300 mr-2">Auto-resposta?</label>
                    <input
                      type="checkbox"
                      defaultChecked={modal.rule?.auto_reply || false}
                      className="rounded bg-slate-800 border-slate-700 text-blue-600 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {modal.type === "edit" && modal.rule?.auto_reply && (
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">
                      Template de auto-resposta (opcional)
                    </label>
                    <textarea
                      defaultValue={modal.rule.auto_reply_template || ""}
                      placeholder="Olá! Recebemos sua mensagem e entraremos em contato em breve..."
                      rows={3}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-slate-800 flex gap-2 justify-end">
                <button
                  onClick={() => setModal(null)}
                  className="flex-1 py-2.5 text-sm text-slate-400 border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    const formData = new FormData()
                    // Coletar valores do formulário - simplificado para demonstração
                    toast.warning("Use o botão 'Salvar' após preencher os campos")
                  }}
                  className="flex-1 py-2.5 text-sm font-medium text-white rounded-lg border bg-blue-600 border-blue-500 hover:bg-blue-500 transition-colors"
                >
                  Salvar
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
