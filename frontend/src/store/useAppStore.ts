import { create } from "zustand"
import { persist } from "zustand/middleware"

type AIProvider = "ollama" | "openai" | "anthropic" | "groq" | "openrouter" | "gemini" | "huggingface" | "together" | "omniroute"
type ChatMessage = { role: "user" | "assistant" | "system"; content: string }

interface ProviderConfig {
  apiKey?: string
  baseUrl?: string
  model?: string
  enabled: boolean
}

interface OmnirouteConfig {
  enabled: boolean
  fallbackEnabled: boolean
  localEndpoint?: string
  localPort?: number
  webEndpoint?: string
  webPort?: number
}

interface AppEndpointConfig {
  activeProvider: AIProvider
  ollama: ProviderConfig
  openai: ProviderConfig
  anthropic: ProviderConfig
  groq: ProviderConfig
  openrouter: ProviderConfig
  gemini: ProviderConfig
  huggingface: ProviderConfig
  together: ProviderConfig
  omniroute: OmnirouteConfig
}

const DEFAULT_CONFIG: AppEndpointConfig = {
  activeProvider: "ollama",
  ollama: { baseUrl: "http://localhost:11434", model: "llama3.2:3b", enabled: true },
  openai: { apiKey: "", baseUrl: "https://api.openai.com", model: "gpt-4o-mini", enabled: false },
  anthropic: { apiKey: "", baseUrl: "https://api.anthropic.com", model: "claude-3-haiku-20240307", enabled: false },
  groq: { apiKey: "", baseUrl: "https://api.groq.com/openai/v1", model: "llama-3.1-8b-instant", enabled: false },
  openrouter: { apiKey: "", baseUrl: "https://openrouter.ai/api/v1", model: "meta-llama/llama-3.1-8b-instruct:free", enabled: false },
  gemini: { apiKey: "", baseUrl: "https://generativelanguage.googleapis.com/v1beta", model: "gemini-2.0-flash-exp", enabled: false },
  huggingface: { apiKey: "", baseUrl: "https://api-inference.huggingface.co", model: "mistralai/Mistral-7B-Instruct-v0.3", enabled: false },
  together: { apiKey: "", baseUrl: "https://api.together.xyz/v1", model: "mistralai/Mixtral-8x7B-Instruct-v0.1", enabled: false },
  omniroute: { enabled: false, fallbackEnabled: true, localEndpoint: "localhost", localPort: 4000, webEndpoint: "", webPort: 4001 },
}

interface AppState {
  selectedProvider: AIProvider
  setSelectedProvider: (p: AIProvider) => void
  endpointConfig: AppEndpointConfig
  setEndpointConfig: (cfg: Partial<AppEndpointConfig>) => void
  activeAgent: string
  setActiveAgent: (id: string) => void
  conversations: Record<string, ChatMessage[]>
  addMessage: (agentId: string, msg: ChatMessage) => void
  clearConversation: (agentId: string) => void
  currentPage: string
  setCurrentPage: (page: string) => void
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      selectedProvider: "ollama",
      endpointConfig: DEFAULT_CONFIG,
      setSelectedProvider: (p) => set({ selectedProvider: p }),
      setEndpointConfig: (cfg) => set((s) => ({
        endpointConfig: { ...s.endpointConfig, ...cfg },
        ...(cfg.activeProvider ? { selectedProvider: cfg.activeProvider } : {}),
      })),
      activeAgent: "hc-ceo",
      setActiveAgent: (id) => set({ activeAgent: id }),
      conversations: {},
      addMessage: (agentId, msg) => set((s) => ({
        conversations: { ...s.conversations, [agentId]: [...(s.conversations[agentId] || []), msg] }
      })),
      clearConversation: (agentId) => set((s) => ({
        conversations: { ...s.conversations, [agentId]: [] }
      })),
      currentPage: "dashboard",
      setCurrentPage: (page) => set({ currentPage: page }),
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
    }),
    { name: "hctech-store", partialize: (s) => ({
      selectedProvider: s.selectedProvider,
      endpointConfig: s.endpointConfig,
      activeAgent: s.activeAgent,
      sidebarOpen: s.sidebarOpen,
    }) }
  )
)
