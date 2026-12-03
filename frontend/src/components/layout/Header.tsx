"use client"
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { getAIStatus } from "@/lib/api"
import { useAppStore } from "@/store/useAppStore"
import EndpointSettingsDrawer from "@/components/pages/EndpointSettingsDrawer"
import toast from "react-hot-toast"

const pageNames: Record<string, string> = {
  dashboard: "📊 Dashboard", agents: "🤖 Agentes IA", kanban: "📋 Kanban",
  seo: "🔍 SEO Manager", social: "📱 Social Hub", maps: "📍 Google Maps",
  knowledge: "📚 Base de Conhecimento", reports: "📈 Relatórios",
  automation: "⚙️ Automação 24/7", settings: "🛠️ Configurações",
  integrations: "🔗 Integrações", omniroute: "🔀 OmniRoute",
}

// Cores por provedor
const PROVIDER_STYLES: Record<string, { btn: string; dot: string }> = {
  ollama:       { btn: "border-green-500/40 bg-green-500/10 text-green-400",  dot: "bg-green-400" },
  openai:       { btn: "border-blue-500/40 bg-blue-500/10 text-blue-400",     dot: "bg-blue-400" },
  anthropic:    { btn: "border-purple-500/40 bg-purple-500/10 text-purple-400",dot: "bg-purple-400" },
  groq:         { btn: "border-orange-500/40 bg-orange-500/10 text-orange-400",dot: "bg-orange-400" },
  openrouter:   { btn: "border-cyan-500/40 bg-cyan-500/10 text-cyan-400",     dot: "bg-cyan-400" },
  gemini:       { btn: "border-yellow-500/40 bg-yellow-500/10 text-yellow-400",dot: "bg-yellow-400" },
  huggingface:  { btn: "border-pink-500/40 bg-pink-500/10 text-pink-400",     dot: "bg-pink-400" },
  together:     { btn: "border-teal-500/40 bg-teal-500/10 text-teal-400",     dot: "bg-teal-400" },
  omniroute:    { btn: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400", dot: "bg-emerald-400" },
}

const PROVIDER_LABELS: Record<string, string> = {
  ollama: "Ollama Local",
  openai: "OpenAI GPT",
  anthropic: "Claude AI",
  groq: "Groq",
  openrouter: "OpenRouter",
  gemini: "Gemini",
  huggingface: "Hugging Face",
  together: "Together AI",
  omniroute: "OmniRoute",
}

export default function Header() {
  const { selectedProvider, setSelectedProvider, endpointConfig, currentPage } = useAppStore()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const { data } = useQuery({ queryKey: ["ai-status"], queryFn: () => getAIStatus().then(r => r.data), refetchInterval: 30000 })
  const providers = data?.providers || []

  // Atualizar store quando backend reportar status
  if (data?.providers && providers.length > 0) {
    // Re-check availability on mount only
  }

  const style = PROVIDER_STYLES[selectedProvider] || PROVIDER_STYLES.ollama
  const providerInfo = providers.find((p: any) => p.provider === selectedProvider)
  const isOnline = providerInfo?.available ?? selectedProvider === "ollama"

  return (
    <>
      <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 flex-shrink-0">
        <div>
          <h1 className="text-lg font-semibold text-white">{pageNames[currentPage] || "Dashboard"}</h1>
          <p className="text-xs text-slate-400">HC Tech AI System v2.1</p>
        </div>

        {/* Botão Endpoint */}
        <button
          onClick={() => setDrawerOpen(true)}
          className={`flex items-center gap-2.5 px-4 py-2 rounded-xl border text-sm font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] ${style.btn}`}
        >
          {/* Ícone dinâmico conforme provedor ativo */}
          <span className={`w-2 h-2 rounded-full ${isOnline ? style.dot : "bg-red-400 animate-pulse"}`} />
          ⚡ Endpoint
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4 opacity-60">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>
      </header>

      <EndpointSettingsDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  )
}
