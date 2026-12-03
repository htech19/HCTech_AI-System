"use client"
import { useQuery } from "@tanstack/react-query"
import { getDashboardMetrics, getAgents, getReviews, getSEOKeywords, getOmniRouteRules } from "@/lib/api"
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"

const COLORS = ["#3b82f6", "#22c55e", "#ec4899", "#f59e0b"]

const CHANNEL_ICONS: Record<string, string> = {
  whatsapp: "💬", facebook: "📘", instagram: "📸", google_maps: "📍", email: "✉️",
}

export default function DashboardPage() {
  const { data: metrics } = useQuery({ queryKey: ["metrics"], queryFn: () => getDashboardMetrics().then(r => r.data) })
  const { data: agents } = useQuery({ queryKey: ["agents"], queryFn: () => getAgents().then(r => r.data) })
  const { data: reviews } = useQuery({ queryKey: ["reviews"], queryFn: () => getReviews().then(r => r.data) })
  const { data: keywords } = useQuery({ queryKey: ["keywords"], queryFn: () => getSEOKeywords().then(r => r.data) })
  const { data: routes = [] } = useQuery({ queryKey: ["omniroute"], queryFn: () => getOmniRouteRules().then(r => r.data) })

  const weekly = metrics?.weekly_data || []
  const pending = (reviews || []).filter((r: any) => !r.responded).length

  const cards = [
    { label: "Leads Orgânicos", value: metrics?.leads_organicos?.value || 147, change: "+23%", up: true, icon: "🎯" },
    { label: "Visitantes", value: (metrics?.visitantes_unicos?.value || 2847).toLocaleString(), change: "+18%", up: true, icon: "👥" },
    { label: "Avaliação Google", value: `${metrics?.avaliacao_google?.value || 4.8}⭐`, change: `${metrics?.avaliacao_google?.total || 0} avaliações`, up: true, icon: "⭐" },
    { label: "Ranking Médio", value: `#${metrics?.ranking_seo?.avg_position || 5}`, change: `${metrics?.ranking_seo?.top10 || 0} no Top10`, up: true, icon: "🔍" },
    { label: "Taxa Conversão", value: `${metrics?.taxa_conversao?.value || 14.2}%`, change: metrics?.taxa_conversao?.change || "", up: false, icon: "📊" },
    { label: "Engajamento", value: `${metrics?.engajamento_social?.value || 8.4}%`, change: "+1.2%", up: true, icon: "📱" },
    { label: "Regras OmniRoute", value: (routes as any[] || []).filter((r:any)=>r.is_active).length, change: `${(routes as any[] || []).length} totais`, up: true, icon: "🔀" },
    { label: "Automação", value: `${metrics?.automation?.active_jobs || 0}/${metrics?.automation?.total_jobs || 0}`, change: `${metrics?.automation?.success_rate || 0}% taxa`, up: true, icon: "⚙️" },
  ]

  const traffic = [
    { name: "Google", value: 42 }, { name: "Maps", value: 28 },
    { name: "Social", value: 18 }, { name: "Direto", value: 12 },
  ]

  return (
    <div className="space-y-6">
      {metrics?.summary?.alerts?.filter(Boolean).length > 0 && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 flex items-center gap-3 flex-wrap gap-y-2">
          <span className="text-xl">⚠️</span>
          <div className="flex flex-wrap gap-3">
            {metrics.summary.alerts.filter(Boolean).map((alert: string, i: number) => (
              <span key={i} className="text-xs text-yellow-300">{alert}</span>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c, i) => (
          <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{c.icon}</span>
              <span className={`text-xs font-medium px-2 py-1 rounded-full ${c.up ? "text-green-400 bg-green-400/10" : "text-red-400 bg-red-400/10"}`}>
                {c.up ? "↗" : "↘"} {c.change}
              </span>
            </div>
            <p className="text-2xl font-bold text-white mb-1">{c.value}</p>
            <p className="text-xs text-slate-400">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-white mb-4">📈 Performance Semanal</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={weekly}>
              <defs>
                <linearGradient id="gl" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="gc" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/><stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{fill:"#94a3b8",fontSize:12}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:"#94a3b8",fontSize:12}} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{backgroundColor:"#1e293b",border:"1px solid #334155",borderRadius:"8px"}}/>
              <Area type="monotone" dataKey="leads" stroke="#3b82f6" strokeWidth={2} fill="url(#gl)" name="Leads"/>
              <Area type="monotone" dataKey="conversao" stroke="#22c55e" strokeWidth={2} fill="url(#gc)" name="Conversões"/>
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-white mb-4">🌐 Fontes de Tráfego</h3>
          <div className="flex justify-center mb-4">
            <ResponsiveContainer width={150} height={150}>
              <PieChart>
                <Pie data={traffic} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                  {traffic.map((_, i) => <Cell key={i} fill={COLORS[i]}/>)}
                </Pie>
                <Tooltip contentStyle={{backgroundColor:"#1e293b",border:"1px solid #334155",borderRadius:"8px",fontSize:"12px"}}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
          {traffic.map((t, i) => (
            <div key={t.name} className="flex items-center justify-between text-sm mb-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[i]}}/>
                <span className="text-slate-400">{t.name}</span>
              </div>
              <span className="text-white font-medium">{t.value}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-white mb-4">🤖 Agentes Ativos</h3>
          <div className="space-y-2">
            {(agents || []).map((a: any) => (
              <div key={a.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800/50">
                <span className="text-xl">{a.avatar}</span>
                <div className="flex-1">
                  <p className="text-xs font-medium text-white">{a.name}</p>
                  <p className="text-xs text-slate-500">{a.role}</p>
                </div>
                <div className={`w-2 h-2 rounded-full ${a.is_active ? "bg-green-400" : "bg-slate-600"}`}/>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-white mb-4">🔍 Top Keywords</h3>
          <div className="space-y-3">
            {(keywords || []).slice(0, 6).map((k: any, i: number) => (
              <div key={k.id} className="flex items-center gap-2">
                <span className="text-xs text-slate-500 w-4">{i+1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white truncate">{k.keyword}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className="flex-1 h-1 bg-slate-800 rounded-full">
                      <div className="h-full bg-blue-400 rounded-full" style={{width: `${Math.max(5, 100-k.position*7)}%`}}/>
                    </div>
                    <span className="text-xs text-slate-400">#{k.position}</span>
                  </div>
                </div>
                <span className={`text-xs ${k.trend==="up"?"text-green-400":k.trend==="down"?"text-red-400":"text-slate-500"}`}>
                  {k.trend==="up"?"↗":k.trend==="down"?"↘":"→"}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-white mb-4">⭐ Avaliações Recentes</h3>
          <div className="space-y-3">
            {(reviews || []).slice(0,3).map((r: any) => (
              <div key={r.id} className="p-3 bg-slate-800/50 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-white">{r.author}</span>
                  <div className="flex">{Array.from({length:r.rating}).map((_,i)=><span key={i} className="text-yellow-400 text-xs">★</span>)}</div>
                </div>
                <p className="text-xs text-slate-400 line-clamp-2">{r.content}</p>
                {!r.responded && <p className="text-xs text-orange-400 mt-1">• Aguardando resposta</p>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Atividade Recente */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-white mb-4">📨 OmniRoute - Últimas Mensagens</h3>
          <div className="space-y-2">
            {(routes as any[] || [])
              .sort((a: any, b: any) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
              .slice(0, 5)
              .map((rule: any, i: number) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-slate-800/50">
                  <span className="text-lg">{CHANNEL_ICONS[rule.channel] || "💬"}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-white truncate">{rule.name}</p>
                    <p className="text-[10px] text-slate-500 truncate">{rule.condition_type}: {rule.condition_value || "—"}</p>
                  </div>
                  <span className="text-[10px] text-slate-600">
                    {new Date(rule.updated_at).toLocaleDateString("pt-BR", {day:"2-digit",month:"short"})}
                  </span>
                </div>
              ))}
            {(routes as any[] || []).length === 0 && (
              <p className="text-xs text-slate-500 text-center py-4">Nenhuma regra configurada ainda</p>
            )}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-white mb-4">⚡ Status Rápido</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Agentes Ativos", value: (agents as any[] || []).filter((a:any)=>a.is_active).length, icon: "🤖", color: "text-green-400" },
              { label: "Tarefas Pendentes", value: (metrics?.tasks?.pending || 0), icon: "📋", color: "text-orange-400" },
              { label: "Reviews Pendentes", value: pending, icon: "⭐", color: "text-yellow-400" },
              { label: "Jobs Automáticos", value: (metrics?.tasks?.total || 0), icon: "⚙️", color: "text-blue-400" },
            ].map((item, i) => (
              <div key={i} className="bg-slate-800/50 rounded-xl p-3 border border-slate-700">
                <span className="text-xl">{item.icon}</span>
                <p className={`text-xl font-bold ${item.color} mt-1`}>{item.value}</p>
                <p className="text-[10px] text-slate-400">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Seção inferior com stats detalhados */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-white mb-4">📬 Posts Sociais</h3>
          <div className="space-y-2">
            {metrics?.social ? (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Total de posts</span>
                  <span className="text-white font-medium">{(metrics.social as any).total_posts ?? 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Publicados</span>
                  <span className="text-green-400 font-medium">{(metrics.social as any).published ?? 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Rascunhos</span>
                  <span className="text-orange-400 font-medium">{(metrics.social as any).drafts ?? 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Engajamento total</span>
                  <span className="text-white font-medium">{(metrics.social as any).total_engagement ?? 0}</span>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500">Nenhuma publicação registrada</p>
            )}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-white mb-4">⚙️ Automação</h3>
          <div className="space-y-3">
            {metrics?.automation ? ((a: any) => (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Jobs ativos</span>
                  <span className="text-white font-medium">{a.total_jobs ?? 0}/{a.active_jobs ?? 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Execuções totais</span>
                  <span className="text-blue-400 font-medium">{a.total_runs ?? 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Taxa de sucesso</span>
                  <span className="text-green-400 font-medium">{a.success_rate ?? 0}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Erros</span>
                  <span className={a.errors > 0 ? "text-red-400 font-medium" : "text-white font-medium"}>{a.errors ?? 0}</span>
                </div>
              </>
            ))(metrics.automation) : <p className="text-xs text-slate-500">Nenhum job configurado</p>}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-white mb-4">🗺️ Google Maps</h3>
          <div className="space-y-3">
            {metrics?.maps ? ((m: any) => (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Visualizações</span>
                  <span className="text-white font-medium">{m.views ?? 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Cliques para ligar</span>
                  <span className="text-green-400 font-medium">{m.calls ?? 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Rotas traçadas</span>
                  <span className="text-blue-400 font-medium">{m.directions ?? 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Cliques no site</span>
                  <span className="text-purple-400 font-medium">{m.website_clicks ?? 0}</span>
                </div>
              </>
            ))(metrics.maps) : <p className="text-xs text-slate-500">Dados não disponíveis</p>}
          </div>
        </div>
      </div>
    </div>
  )
}