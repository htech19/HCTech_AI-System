"use client"
import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { getAutomationJobs, toggleJob, runJobNow } from "@/lib/api"
import toast from "react-hot-toast"
import { motion, AnimatePresence } from "framer-motion"

const cronLabels: Record<string, string> = {
  "0 9 * * *": "Diário às 09:00",
  "0 8 * * 0": "Domingo às 08:00",
  "0 2 * * *": "Diário às 02:00",
}

const typeIcons: Record<string, string> = {
  review_check: "⭐",
  seo_report: "🔍",
  backup: "💾",
  social_content: "📱",
}

const typeLabels: Record<string, string> = {
  review_check: "Verificação de Reviews",
  seo_report: "Relatório SEO",
  backup: "Backup do Banco",
  social_content: "Conteúdo Social",
}

const typeDescriptions: Record<string, string> = {
  review_check: "Verifica reviews pendentes no Google Maps e responde automaticamente",
  seo_report: "Gera relatório semanal de posições de palavras-chave",
  backup: "Backup automático do banco de dados SQLite",
  social_content: "Gera posts para redes sociais via HC-SOCIAL",
}

const scheduleOptions: { value: string; label: string }[] = [
  { value: "0 9 * * *", label: "Diário às 09:00" },
  { value: "0 8 * * 0", label: "Semanal (domingo 08:00)" },
  { value: "0 2 * * *", label: "Diário às 02:00" },
]

export default function AutomationPage() {
  const qc = useQueryClient()
  const { data: jobs = [], refetch } = useQuery({
    queryKey: ["jobs"],
    queryFn: () => getAutomationJobs().then((r) => r.data),
    refetchInterval: 30000,
  })
  const [modal, setModal] = useState<{ type: "create" | "edit"; job?: any } | null>(null)

  const toggleMut = useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      toggleJob(id, active).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["jobs"] })
      toast.success("Job atualizado")
    },
  })

  const runMut = useMutation({
    mutationFn: (id: number) => runJobNow(id).then((r) => r.data),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["jobs"] })
      toast.success(data.message || "Executado!")
    },
  })

  const activeJobs = (jobs as any[]).filter((j: any) => j.is_active)
  const totalRuns = (jobs as any[]).reduce((a: number, j: any) => a + j.run_count, 0)
  const totalSuccess = (jobs as any[]).reduce((a: number, j: any) => a + j.success_count, 0)
  const totalErrors = (jobs as any[]).reduce((a: number, j: any) => a + j.error_count, 0)
  const successRate = totalRuns > 0 ? Math.round((totalSuccess / totalRuns) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">⚙️ Automação 24/7</h2>
          <p className="text-xs text-slate-400">
            Jobs agendados que rodam automaticamente em segundo plano
          </p>
        </div>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border bg-slate-800 border-slate-700 text-white hover:bg-slate-700 transition-colors"
        >
          🔄 Atualizar
        </button>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Jobs Ativos", value: activeJobs.length, color: "text-green-400", icon: "✅" },
          { label: "Total Execuções", value: totalRuns, color: "text-blue-400", icon: "🔢" },
          { label: "Taxa de Sucesso", value: `${successRate}%`, color: totalErrors > 0 ? "text-orange-400" : "text-purple-400", icon: "📊" },
          { label: "Erros", value: totalErrors, color: totalErrors > 0 ? "text-red-400" : "text-green-400", icon: "⚠️" },
        ].map((s, i) => (
          <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color.replace("text-", "bg-").replace("400", "/20")} ${s.color}`}>
              {s.icon}
            </div>
            <div>
              <p className="text-xs text-slate-400">{s.label}</p>
              <p className={`text-xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Lista de jobs */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800">
          <h3 className="text-sm font-semibold text-white">Jobs de Automação</h3>
        </div>
        <div className="divide-y divide-slate-800">
          {jobs.length === 0 ? (
            <div className="p-10 text-center text-slate-500">
              <p>Nenhum job configurado.</p>
            </div>
          ) : (
            (jobs as any[]).map((j: any) => (
              <motion.div
                key={j.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex items-center gap-4 p-4 hover:bg-slate-800/30 transition-colors ${!j.is_active ? "opacity-70" : ""}`}
              >
                <span className="text-2xl flex-shrink-0">{typeIcons[j.job_type] || "⚙️"}</span>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium text-white truncate">{j.name}</p>
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                        j.is_active ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-slate-700 text-slate-500 border border-slate-600"
                      }`}
                    >
                      {j.is_active ? "Ativo" : "Inativo"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 truncate">{typeDescriptions[j.job_type] || j.description}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-xs text-slate-500 font-mono">
                      {cronLabels[j.schedule] || j.schedule}
                    </span>
                    <span className="text-xs text-slate-600">• {j.run_count} execuções</span>
                    {j.success_count > 0 && (
                      <span className="text-xs text-green-400">✓ {j.success_count} sucessos</span>
                    )}
                    {j.error_count > 0 && (
                      <span className="text-xs text-red-400">✗ {j.error_count} erros</span>
                    )}
                    {j.last_run && (
                      <span className="text-xs text-slate-600">
                        • Último: {new Date(j.last_run).toLocaleString("pt-BR", { timeStyle: "short", dateStyle: "short" })}
                      </span>
                    )}
                    {j.last_error && (
                      <span className="text-xs text-red-400" title={j.last_error}>
                        ⚠ Erro: {j.last_error.slice(0, 50)}…
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => runMut.mutate(j.id)}
                    disabled={runMut.isPending}
                    className="text-xs text-blue-400 border border-blue-400/30 px-2.5 py-1 rounded hover:bg-blue-400/10 transition-colors disabled:opacity-50"
                  >
                    ▶ Executar
                  </button>
                  <button
                    onClick={() => toggleMut.mutate({ id: j.id, active: !j.is_active })}
                    className={`relative w-10 h-5 rounded-full transition-colors ${j.is_active ? "bg-green-500" : "bg-slate-700"}`}
                  >
                    <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${j.is_active ? "translate-x-5" : "translate-x-0.5"}`} />
                  </button>
                </div>
              </motion.div>
            ))}
          )}
        </div>
      </div>

      {/* Resumo por Job */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {(jobs as any[]).map((j: any) => (
          <div key={j.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-white">{typeIcons[j.job_type] || "⚙️"} {j.name}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${j.is_active ? "bg-green-500/20 text-green-400" : "bg-slate-700 text-slate-500"}`}>
                {j.is_active ? "Ativo" : "Inativo"}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-slate-800 rounded-lg p-2">
                <p className="text-lg font-bold text-blue-400">{j.run_count}</p>
                <p className="text-[10px] text-slate-500">Execuções</p>
              </div>
              <div className="bg-slate-800 rounded-lg p-2">
                <p className="text-lg font-bold text-green-400">{j.success_count}</p>
                <p className="text-[10px] text-slate-500">Sucessos</p>
              </div>
              <div className="bg-slate-800 rounded-lg p-2">
                <p className="text-lg font-bold text-red-400">{j.error_count}</p>
                <p className="text-[10px] text-slate-500">Erros</p>
              </div>
            </div>
            {j.last_error && (
              <p className="text-[10px] text-red-400 mt-2 truncate" title={j.last_error}>⚠ {j.last_error.slice(0, 60)}...</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
