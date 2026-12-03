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

export default function OmniRoutePage() {
  const qc = useQueryClient()
  const [activeTab, setActiveTab] = useState<"rules" | "test">("rules")

  // Modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [editingRule, setEditingRule] = useState<OmniRouteRule | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    channel: "whatsapp",
    condition_type: "all",
    condition_value: "",
    target_agent_id: "hc-ceo",
    priority: 1,
    auto_reply: false,
    auto_reply_template: "",
  })

  // Test state
  const [testInput, setTestInput] = useState<ChannelTest>({ channel: "whatsapp", sender: "", content: "" })
  const [testResult, setTestResult] = useState<any>(null)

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
      setModalOpen(false)
      resetForm()
      toast.success("Regra criada com sucesso!")
    },
    onError: (e: any) => toast.error(e.response?.data?.detail || "Erro ao criar regra"),
  })

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      api.patch(`/omniroute/rules/${id}`, data).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["omniroute-rules"] })
      setModalOpen(false)
      resetForm()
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

  const resetForm = () => {
    setFormData({
      name: "",
      channel: "whatsapp",
      condition_type: "all",
      condition_value: "",
      target_agent_id: "hc-ceo",
      priority: 1,
      auto_reply: false,
      auto_reply_template: "",
    })
    setEditingRule(null)
  }

  const openCreate = () => {
    resetForm()
    setModalOpen(true)
  }

  const openEdit = (rule: OmniRouteRule) => {
    setEditingRule(rule)
    setFormData({
      name: rule.name,
      channel: rule.channel,
      condition_type: rule.condition_type,
      condition_value: rule.condition_value,
      target_agent_id: rule.target_agent_id,
      priority: rule.priority,
      auto_reply: rule.auto_reply,
      auto_reply_template: rule.auto_reply_template || "",
    })
    setModalOpen(true)
  }

  const handleSave = () => {
    if (!formData.name.trim()) {
      toast.error("Nome da regra é obrigatório")
      return
    }
    if (!formData.target_agent_id) {
      toast.error("Selecione um agente destino")
      return
    }
    const payload = {
      name: formData.name,
      channel: formData.channel,
      condition_type: formData.condition_type,
      condition_value: formData.condition_value,
      target_agent_id: formData.target_agent_id,
      priority: (typeof formData.priority === 'number' ? formData.priority : parseInt(formData.priority)) || 1,
      auto_reply: formData.auto_reply,
      auto_reply_template: formData.auto_reply_template || undefined,
    }
    if (editingRule) {
      updateMut.mutate({ id: editingRule.id, data: payload })
    } else {
      createMut.mutate(payload)
    }
  }

  const channelCfg = (id: string) => CHANNELS.find((c) => c.id === id) || CHANNELS[0]
  const agentById = (id: string) => (agents as Agent[]).find((a) => a.id === id)
  const condLabel = (id: string) => CONDITION_TYPES.find((c) => c.id === id)?.label || id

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
                onClick={openCreate}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border bg-blue-600 border-blue-500 text-white hover:bg-blue-500 transition-colors"
              >
                + Nova Regra
              </button>
            </div>

            <div className="divide-y divide-slate-800">
              {rules.length === 0 ? (
                <div className="p-10 text-center text-slate-500">
                  <p>Nenhuma regra configurada.</p>
                  <button
                    onClick={openCreate}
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
                            <span className="font-mono text-xs text-slate-300 ml-1">{rule.condition_value || "—"}</span>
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
                        <div className="text-right mr-2">
                          <p className={`text-xs font-medium ${
                            rule.target_agent_id === "hc-ceo" ? "text-purple-400" :
                            rule.target_agent_id === "hc-seo" ? "text-green-400" :
                            rule.target_agent_id === "hc-social" ? "text-pink-400" :
                            rule.target_agent_id === "hc-content" ? "text-orange-400" : "text-blue-400"
                          }`}>
                            {agent?.avatar} {agent?.name}
                          </p>
                          <p className="text-[10px] text-slate-500">{agent?.role}</p>
                        </div>
                        <button
                          onClick={() => openEdit(rule)}
                          className="w-7 h-7 rounded bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs leading-none hover:bg-slate-700 transition-colors"
                          title="Editar"
                        >
                          ✎
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Excluir regra "${rule.name}"?`)) {
                              deleteMut.mutate(rule.id)
                            }
                          }}
                          className="w-7 h-7 rounded bg-slate-800 text-red-400 hover:bg-red-500/10 flex items-center justify-center text-xs leading-none hover:text-red-400 transition-colors"
                          title="Excluir"
                        >
                          ✕
                        </button>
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
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>
              <div className="pt-2">
                <button
                  onClick={() => testMut.mutate(testInput)}
                  disabled={testMut.isPending || !testInput.content}
                  className={`w-full py-3 rounded-lg text-sm font-medium transition-colors ${
                    testMut.isPending || !testInput.content
                      ? "bg-slate-700 text-slate-400 cursor-not-allowed"
                      : "bg-blue-600 text-white hover:bg-blue-500"
                  }`}
                >
                  {testMut.isPending ? "Testando..." : "🧪 Testar Roteamento"}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {testResult ? (
                <div className="p-4 rounded-xl border border-slate-700 bg-slate-800/50">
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
                    <div className="space-y-2 mb-3 pb-3 border-b border-slate-700">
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
                    <div>
                      <p className="text-[10px] uppercase font-semibold text-slate-500 mb-1">Resposta automática gerada</p>
                      <p className="text-xs text-slate-300 italic whitespace-pre-wrap">{testResult.response}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-xl border border-dashed border-slate-700 bg-slate-800/50 text-center min-h-[200px] flex items-center justify-center">
                  <p className="text-xs text-slate-500">O resultado do teste aparecerá aqui</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de criar/editar regra */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setModalOpen(false)}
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
                    {editingRule ? "Editar Regra" : "Nova Regra"}
                  </h3>
                  <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white text-lg leading-none">✕</button>
                </div>
                <p className="text-xs text-slate-400">
                  Defina quem recebe mensagens de cada canal com base em condições.
                </p>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">Nome da regra *</label>
                  <input
                    type="text"
                    placeholder="ex: WhatsApp - Reparos de Tela"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 placeholder-slate-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Canal</label>
                    <select
                      value={formData.channel}
                      onChange={(e) => setFormData({ ...formData, channel: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                    >
                      {CHANNELS.map((c) => (
                        <option key={c.id} value={c.id}>{c.icon} {c.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Tipo de condição</label>
                    <select
                      value={formData.condition_type}
                      onChange={(e) => setFormData({ ...formData, condition_type: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                    >
                      {CONDITION_TYPES.map((c) => (
                        <option key={c.id} value={c.id}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Valor da condição</label>
                    <input
                      type="text"
                      placeholder={formData.condition_type === "keyword" ? "ex: consertar, tela, iPhone" :
                                 formData.condition_type === "sender" ? "ex: numero@email.com" :
                                 "Deixe vazio para todas"}
                      value={formData.condition_value}
                      onChange={(e) => setFormData({ ...formData, condition_value: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 placeholder-slate-500"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      {formData.condition_type === "keyword" ? "A mensagem deve conter esta palavra" :
                       formData.condition_type === "sender" ? "O remetente deve conter este valor" :
                       formData.condition_type === "all" ? "Aplica-se a todas as mensagens" : "—"}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Prioridade (1 = maior)</label>
                    <input
                      type="number"
                      min="1"
                      max="99"
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) || 1 })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">Agente de destino *</label>
                  <select
                    value={formData.target_agent_id}
                    onChange={(e) => setFormData({ ...formData, target_agent_id: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                  >
                    {(agents as Agent[]).map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.avatar} {a.name} — {a.role}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-800 rounded-lg border border-slate-700">
                  <div>
                    <p className="text-sm font-medium text-white">🤖 Auto-resposta com IA</p>
                    <p className="text-xs text-slate-400 mt-0.5">Gerar resposta automática usando o agente destino</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.auto_reply}
                      onChange={(e) => setFormData({ ...formData, auto_reply: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                {formData.auto_reply && (
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">
                      Template de auto-resposta (opcional -- fallback se IA falhar)
                    </label>
                    <textarea
                      value={formData.auto_reply_template}
                      onChange={(e) => setFormData({ ...formData, auto_reply_template: e.target.value })}
                      placeholder="Olá! Recebemos sua mensagem e entraremos em contato em breve..."
                      rows={3}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 placeholder-slate-500 resize-none"
                    />
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-slate-800 flex gap-3 justify-end">
                <button
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 text-sm text-slate-400 border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  disabled={createMut.isPending || updateMut.isPending}
                  className="px-6 py-2.5 text-sm font-medium text-white rounded-lg border bg-blue-600 border-blue-500 hover:bg-blue-500 transition-colors disabled:opacity-50"
                >
                  {createMut.isPending || updateMut.isPending ? "Salvando..." : (editingRule ? "Salvar Alterações" : "Criar Regra")}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
