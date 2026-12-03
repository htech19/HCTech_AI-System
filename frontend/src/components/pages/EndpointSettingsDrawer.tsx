"use client"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useAppStore } from "@/store/useAppStore"
import { getAIStatus } from "@/lib/api"
import toast from "react-hot-toast"

// --- Ícones SVG inline (sem dependência extra) ---
const IconOllama = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)
const IconOpenAI = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <circle cx="12" cy="12" r="10"/><path d="M12 8v8m-4-4h8" strokeLinecap="round"/>
  </svg>
)
const IconAnthropic = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"/><line x1="12" y1="22" x2="12" y2="8.5"/><line x1="22" y1="8.5" x2="12" y2="12"/><line x1="2" y1="8.5" x2="12" y2="12"/>
  </svg>
)
const IconGroq = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
  </svg>
)
const IconOpenRouter = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
  </svg>
)
const IconGemini = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <path d="M12 2L2 19h20L12 2zm0 4l6 10H6l6-10z" strokeLinejoin="round"/>
    <circle cx="12" cy="16" r="1.5" fill="currentColor"/>
  </svg>
)
const IconHF = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <path d="M4 4h4v16H4zM10 12h4v8h-4zM16 8h4v12h-4z"/>
  </svg>
)
const IconTogether = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <circle cx="12" cy="12" r="10"/><path d="M8 12c0-2.2 1.8-4 4-4s4 1.8 4 4-1.8 4-4 4" strokeLinecap="round"/>
  </svg>
)
const IconOmni = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M3 4l17 17" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)
const IconCheck = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
)
const IconX = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)
const IconSpinner = () => (
  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
  </svg>
)
const IconSave = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
    <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/>
    <polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>
  </svg>
)
const IconPlay = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
    <polygon points="5 3 19 12 5 21 5 3"/>
  </svg>
)
const IconChevronRight = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
)
const IconLocal = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
  </svg>
)
const IconCloud = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>
  </svg>
)
const IconRoute = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M6 9v6a3 3 0 0 0 3 3h6"/><path d="M18 15V9a3 3 0 0 0-3-3H9"/>
  </svg>
)

const PROVIDER_ICONS: Record<string, React.ReactNode> = {
  ollama: <IconOllama />,
  openai: <IconOpenAI />,
  anthropic: <IconAnthropic />,
  groq: <IconGroq />,
  openrouter: <IconOpenRouter />,
  gemini: <IconGemini />,
  huggingface: <IconHF />,
  together: <IconTogether />,
  omniroute: <IconOmni />,
}

const PROVIDER_INFO: Record<string, { label: string; sublabel: string; color: string }> = {
  ollama:   { label: "Ollama Local",       sublabel: "Gratuito • Privado • Roda no PC",      color: "text-green-400" },
  openai:   { label: "OpenAI GPT",         sublabel: "GPT-4o Mini • Pago",                  color: "text-blue-400" },
  anthropic:{ label: "Anthropic Claude",   sublabel: "Claude Haiku • Pago",                 color: "text-purple-400" },
  groq:     { label: "Groq",               sublabel: "Llama 3 8B • Grátis Ultra-rápido",    color: "text-orange-400" },
  openrouter:{ label: "OpenRouter",        sublabel: "Vários modelos • Tier grátis disponível", color: "text-cyan-400" },
  gemini:   { label: "Google Gemini",      sublabel: "Gemini 2.0 Flash • Grátis",           color: "text-yellow-400" },
  huggingface:{ label: "Hugging Face",     sublabel: "Inference API • Gratuito",            color: "text-pink-400" },
  together: { label: "Together AI",        sublabel: "Mixtral 8x7B • Tier gratuito",        color: "text-teal-400" },
  omniroute:{ label: "OmniRoute",          sublabel: "Fallback automático entre provedores", color: "text-emerald-400" },
}

const TABS = [
  { id: "local",   label: "Local",              icon: <IconLocal /> },
  { id: "cloud",   label: "Nuvem",              icon: <IconCloud /> },
  { id: "route",   label: "Roteamento",         icon: <IconRoute /> },
] as const

type TabId = typeof TABS[number]["id"]

export default function EndpointSettingsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { endpointConfig, setEndpointConfig, selectedProvider, setSelectedProvider } = useAppStore()
  const [activeTab, setActiveTab] = useState<TabId>("local")
  const [testing, setTesting] = useState<string | null>(null)
  const [testResults, setTestResults] = useState<Record<string, any>>({})
  const [editingApiKey, setEditingApiKey] = useState<string | null>(null)

  // Carregar status dos provedores ao abrir
  useEffect(() => {
    if (!open) return
    getAIStatus()
      .then(r => {
        if (r.data?.providers) {
          setTestResults(prev => ({ ...prev, ...r.data.providers }))
        }
      })
      .catch(() => {})
  }, [open])

  const updateProvider = (name: string, field: string, value: string | boolean) => {
    const key = name as keyof typeof endpointConfig
    const current = endpointConfig[key] as { [k: string]: any }
    const updated = { ...current, [field]: value }
    setEndpointConfig({ [name]: updated })
  }

  const testConnection = async (name: string) => {
    setTesting(name)
    try {
      const res = await fetch("http://localhost:8000/api/providers/test/" + name, { method: "POST" })
      const data = await res.json()
      setTestResults(prev => ({ ...prev, [name]: data }))
      if (data.connected) {
        toast.success(`${PROVIDER_INFO[name]?.label || name} conectado!`)
      } else {
        toast.error(data.error || "Falha na conexão")
      }
    } catch (e: any) {
      setTestResults(prev => ({ ...prev, [name]: { connected: false, error: e.message } }))
      toast.error(`Erro ao testar: ${e.message}`)
    } finally {
      setTesting(null)
    }
  }

  const activateProvider = async (name: string) => {
    try {
      await fetch("http://localhost:8000/api/providers/active", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: name }),
      })
      setSelectedProvider(name as any)
      toast.success(`Ativado: ${PROVIDER_INFO[name]?.label || name}`)
    } catch (e: any) {
      toast.error(`Erro: ${e.message}`)
    }
  }

  const saveConfig = async () => {
    try {
      await fetch("http://localhost:8000/api/providers/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(endpointConfig),
      })
      toast.success("Configuração salva!")
    } catch (e: any) {
      toast.error(`Erro ao salvar: ${e.message}`)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent, name: string) => {
    if (e.key === "Enter") {
      setEditingApiKey(null)
      saveConfig()
    }
    if (e.key === "Escape") {
      setEditingApiKey(null)
    }
  }

  const renderProviderCard = (name: string) => {
    const info = PROVIDER_INFO[name]
    const cfg = endpointConfig[name as keyof typeof endpointConfig] as any
    const isActive = selectedProvider === name
    const status = testResults[name]
    const needsKey = !["ollama"].includes(name)
    const keyFilled = cfg?.apiKey && cfg.apiKey !== "sk-placeholder" && cfg.apiKey.length > 3
    const testingThis = testing === name
    const testedOk = status?.connected

    return (
      <div
        key={name}
        onClick={() => activateProvider(name)}
        className={`relative rounded-xl border p-4 cursor-pointer transition-all duration-200 ${
          isActive
            ? "border-green-500 bg-green-500/10 shadow-lg shadow-green-500/10"
            : "border-slate-700 bg-slate-800/50 hover:border-slate-600 hover:bg-slate-800"
        }`}
      >
        {/* Ativo badge */}
        {isActive && (
          <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
            <IconCheck />
          </div>
        )}

        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
            isActive ? "bg-green-500/20 text-green-400" : "bg-slate-700 text-slate-400"
          }`}>
            {PROVIDER_ICONS[name]}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className={`text-sm font-semibold ${info.color}`}>{info.label}</p>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                cfg?.enabled
                  ? "bg-green-500/20 text-green-400"
                  : "bg-slate-700 text-slate-500"
              }`}>
                {cfg?.enabled ? "ON" : "OFF"}
              </span>
              {needsKey && keyFilled && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 font-mono">
                  ★
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 truncate mt-0.5">{info.sublabel}</p>
          </div>
        </div>

        {/* Config fields */}
        <div className="space-y-2 mb-3">
          {!needsKey && (
            <>
              <div>
                <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">URL</label>
                <input
                  type="text"
                  value={cfg?.baseUrl || ""}
                  onChange={(e) => updateProvider(name, "baseUrl", e.target.value)}
                  onBlur={saveConfig}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-green-500/50 font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Modelo</label>
                <input
                  type="text"
                  value={cfg?.model || ""}
                  onChange={(e) => updateProvider(name, "model", e.target.value)}
                  onBlur={saveConfig}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-green-500/50 font-mono"
                />
              </div>
            </>
          )}

          {needsKey && (
            <>
              <div>
                <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">API Key</label>
                <div className="relative">
                  <input
                    type={editingApiKey === name ? "text" : "password"}
                    value={cfg?.apiKey || ""}
                    placeholder="Insira sua API Key..."
                    onChange={(e) => updateProvider(name, "apiKey", e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, name)}
                    onFocus={() => setEditingApiKey(name)}
                    onBlur={() => { setEditingApiKey(null); saveConfig() }}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 pr-8 text-xs text-slate-300 focus:outline-none focus:border-green-500/50 font-mono placeholder:text-slate-600"
                  />
                  <button
                    onClick={() => setEditingApiKey(editingApiKey === name ? null : name)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs"
                    title={editingApiKey === name ? "Ocultar" : "Mostrar"}
                  >
                    {editingApiKey === name ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Modelo padrão</label>
                <input
                  type="text"
                  value={cfg?.model || ""}
                  onChange={(e) => updateProvider(name, "model", e.target.value)}
                  onBlur={saveConfig}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-green-500/50 font-mono"
                />
              </div>
            </>
          )}
        </div>

        {/* Status & actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); testConnection(name) }}
            disabled={testingThis}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-700 text-slate-300 hover:bg-slate-600 transition-colors disabled:opacity-50"
          >
            {testingThis ? <IconSpinner /> : <IconPlay />}
            {testingThis ? "Testando..." : "Testar"}
          </button>

          {testResults[name] && (
            <span className={`text-xs px-2 py-1 rounded-full ${
              testResults[name].connected
                ? "bg-green-500/20 text-green-400"
                : "bg-red-500/20 text-red-400"
            }`}>
              {testResults[name].connected ? "✓ Online" : `✗ ${testResults[name].error?.slice(0, 30) || "offline"}`}
            </span>
          )}

          <span className="flex-1" />

          <button
            onClick={(e) => { e.stopPropagation(); updateProvider(name, "enabled", !cfg?.enabled) }}
            className={`relative w-9 h-5 rounded-full transition-colors ${cfg?.enabled ? "bg-green-500" : "bg-slate-700"}`}
          >
            <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${cfg?.enabled ? "translate-x-4" : "translate-x-0.5"}`} />
          </button>
        </div>
      </div>
    )
  }

  // --- LOCAL TAB ---
  const renderLocalTab = () => (
    <div className="space-y-4">
      <p className="text-xs text-slate-500">
        Provedores que rodam localmente no seu computador — 100% privado, sem custo.
      </p>
      <div className="grid grid-cols-1 gap-3">
        {renderProviderCard("ollama")}
      </div>

      <div className="mt-4 p-4 rounded-xl border border-dashed border-slate-700 bg-slate-800/30">
        <p className="text-xs font-medium text-slate-400 mb-2">💡 Dica: Outros servidores locais compatíveis</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            { name: "LM Studio", url: "http://localhost:1234", desc: "Servidor local compatível com OpenAI" },
            { name: "LocalAI", url: "http://localhost:8080", desc: "API OpenAI-compatible local" },
            { name: "LiteLLM Proxy", url: "http://localhost:4000", desc: "Multi-provedor com fallback" },
          ].map(s => (
            <div key={s.name} className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-900 border border-slate-700">
              <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-sm">⚡</div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-300">{s.name}</p>
                <p className="text-[10px] text-slate-500 font-mono">{s.url}</p>
                <p className="text-[10px] text-slate-600">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  // --- CLOUD TAB ---
  const renderCloudTab = () => (
    <div className="space-y-4">
      <p className="text-xs text-slate-500">
        Provedores online — velocidade e qualidade superior. Groq tem tier gratuito ilimitado para modelos rápidos.
      </p>
      <div className="grid grid-cols-1 gap-3">
        {["groq", "openrouter", "gemini", "huggingface", "together", "openai", "anthropic"].map(renderProviderCard)}
      </div>

      <div className="mt-4 p-4 rounded-xl border border-dashed border-slate-700 bg-slate-800/30">
        <p className="text-xs font-medium text-slate-400 mb-2">🏆 Melhores opções gratuitas atualmente</p>
        <ul className="text-xs text-slate-500 space-y-1.5">
          <li className="flex items-start gap-2">
            <span className="text-green-400 mt-0.5">▸</span>
            <span><strong className="text-green-400">Groq</strong> — Llama 3 8B/70B até 500 tok/s. Grátis sem limite rígido.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-cyan-400 mt-0.5">▸</span>
            <span><strong className="text-cyan-400">OpenRouter</strong> — Categoria <code className="bg-slate-700 px-1 rounded">:free</code> com dezenas de modelos gratuitos.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-yellow-400 mt-0.5">▸</span>
            <span><strong className="text-yellow-400">Gemini 2.0 Flash</strong> — Google oferece tier gratuito generoso com API key.</span>
          </li>
        </ul>
      </div>
    </div>
  )

  // --- ROUTE TAB ---
  const renderRouteTab = () => {
    const omni = endpointConfig.omniroute
    const updateOmni = (field: string, value: any) => {
      setEndpointConfig({ omniroute: { ...omni, [field]: value } })
    }

    return (
      <div className="space-y-5">
        {/* Header */}
        <div>
          <p className="text-xs text-slate-500">
            OmniRoute faz fallback automático: se o provedor principal falhar, tenta o próximo da lista.
          </p>
        </div>

        {/* Toggle principal */}
        <div className="flex items-center justify-between p-4 rounded-xl bg-slate-800 border border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
              <IconOmni />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">OmniRoute Auto-Fallback</p>
              <p className="text-xs text-slate-500">Roteamento inteligente entre provedores</p>
            </div>
          </div>
          <button
            onClick={() => updateOmni("enabled", !omni.enabled)}
            className={`relative w-11 h-6 rounded-full transition-colors ${omni.enabled ? "bg-emerald-500" : "bg-slate-700"}`}
          >
            <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${omni.enabled ? "translate-x-5" : "translate-x-0.5"}`} />
          </button>
        </div>

        {/* Fallback toggle */}
        <div className="flex items-center justify-between p-4 rounded-xl bg-slate-800 border border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Fallback Automático</p>
              <p className="text-xs text-slate-500">Se o local falhar, usa nuvem automaticamente</p>
            </div>
          </div>
          <button
            onClick={() => updateOmni("fallbackEnabled", !omni.fallbackEnabled)}
            className={`relative w-11 h-6 rounded-full transition-colors ${omni.fallbackEnabled ? "bg-blue-500" : "bg-slate-700"}`}
          >
            <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${omni.fallbackEnabled ? "translate-x-5" : "translate-x-0.5"}`} />
          </button>
        </div>

        {/* Local LiteLLM config */}
        <div className="p-4 rounded-xl border border-slate-700 bg-slate-800/50">
          <p className="text-xs font-semibold text-slate-300 mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Docker Local (LiteLLM Proxy)
          </p>
          <div className="space-y-3">
            <div>
              <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Host / IP</label>
              <input
                type="text"
                value={omni.localEndpoint || ""}
                onChange={(e) => updateOmni("localEndpoint", e.target.value)}
                onBlur={saveConfig}
                placeholder="localhost"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500/50 font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Porta</label>
                <input
                  type="number"
                  value={omni.localPort ?? 4000}
                  onChange={(e) => updateOmni("localPort", parseInt(e.target.value) || 4000)}
                  onBlur={saveConfig}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500/50 font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Fallback URL</label>
                <input
                  type="text"
                  value={omni.webEndpoint || ""}
                  onChange={(e) => updateOmni("webEndpoint", e.target.value)}
                  onBlur={saveConfig}
                  placeholder="api.exemplo.com"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500/50 font-mono"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 rounded-lg bg-slate-900/80 border border-slate-800">
            <p className="text-[10px] text-slate-500 font-mono leading-relaxed">
              docker run -p 4000:4000 ghcr.io/brandonckim/litellm-proxy --model llama3.2:3b ollama --model gpt-4o mini openai
            </p>
            <p className="text-[10px] text-slate-600 mt-1">Comando Docker LiteLLM — cole no terminal para iniciar proxy unificado</p>
          </div>
        </div>

        {/* Web/Future container */}
        <div className="p-4 rounded-xl border border-slate-700 bg-slate-800/50 opacity-60">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold text-slate-400">🔮 Próximo: Container Web (LiteLLM)</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-700 text-slate-500">Beta</span>
          </div>
          <p className="text-xs text-slate-500">
            Configure o endpoint público quando o container LiteLLM estiver rodando na web.
          </p>
          <div className="mt-3">
            <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Web Endpoint</label>
            <input
              type="text"
              value={omni.webEndpoint || ""}
              onChange={(e) => updateOmni("webEndpoint", e.target.value)}
              onBlur={saveConfig}
              placeholder="https://litellm.seudominio.com"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500/50 font-mono"
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-lg bg-slate-900 border-l border-slate-700 z-50 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 flex-shrink-0">
              <div>
                <h2 className="text-base font-bold text-white">⚡ Configuração de Endpoints</h2>
                <p className="text-xs text-slate-500 mt-0.5">Configure provedores de IA e roteamento</p>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-600 transition-colors"
              >
                <IconX />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-800 px-4 flex-shrink-0">
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? "border-green-500 text-green-400"
                      : "border-transparent text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {tab.icon}
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {activeTab === "local" && renderLocalTab()}
              {activeTab === "cloud" && renderCloudTab()}
              {activeTab === "route" && renderRouteTab()}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 flex-shrink-0">
              <p className="text-xs text-slate-600">
                Ativo: <span className="text-green-400 font-medium">{PROVIDER_INFO[selectedProvider]?.label || selectedProvider}</span>
              </p>
              <button
                onClick={saveConfig}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-500 text-white text-sm font-semibold transition-colors shadow-lg shadow-green-600/20"
              >
                <IconSave />
                Salvar Tudo
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
