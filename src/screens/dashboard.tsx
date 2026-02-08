"use client";
import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Info, Plus, Search, Star, Timer } from "lucide-react";
import type { ScanRow } from "@/core/types";
import { GLOSSARY } from "@/core/glossary";
import { makeSeries } from "@/core/mock";
import { Area, AreaChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

function Pill({ children, title }: { children: React.ReactNode; title?: string }) {
  return <span className="px-2 py-1 rounded-full text-xs bg-[rgb(var(--muted))]" title={title}>{children}</span>;
}
function ActionBadge({ action }: { action: ScanRow["action"] }) {
  const variant =
    action === "建仓" || action === "加仓" ? "default" :
    action === "减仓" || action === "清仓" ? "destructive" :
    action === "对冲(Put)" ? "outline" : "secondary";
  return <Badge variant={variant as any}>{action}</Badge>;
}
function HoverLabel({ k }: { k: keyof typeof GLOSSARY }) {
  return (
    <span className="inline-flex items-center gap-1" title={[GLOSSARY[k].cn, GLOSSARY[k].short, (GLOSSARY as any)[k].example].filter(Boolean).join("\n")}>
      <span className="font-medium">{GLOSSARY[k].cn}</span>
      <Info className="w-3.5 h-3.5 text-[rgb(var(--muted-fg))]" />
    </span>
  );
}
function LevelsRow({ row }: { row: ScanRow }) {
  const L = row.levels;
  return (
    <div className="flex flex-wrap gap-2 text-xs text-[rgb(var(--muted-fg))]">
      <Pill title={GLOSSARY.support.short}>支撑 {L.support.toFixed(2)}</Pill>
      <Pill title={GLOSSARY.resistance.short}>压力 {L.resistance.toFixed(2)}</Pill>
      <Pill title={GLOSSARY.breakout.short}>突破 {L.breakout.toFixed(2)}</Pill>
      <Pill title={GLOSSARY.confirm.short}>确认 {L.confirm.toFixed(2)}</Pill>
      <Pill title={GLOSSARY.invalidate.short}>失效 {L.invalidate.toFixed(2)}</Pill>
      {typeof L.putWall === "number" && <Pill title={GLOSSARY.putWall.short}>PutWall {L.putWall.toFixed(2)}</Pill>}
      {typeof L.callWall === "number" && <Pill title={GLOSSARY.callWall.short}>CallWall {L.callWall.toFixed(2)}</Pill>}
    </div>
  );
}
function AnnotatedPriceChart({ series, row }: { series: any[]; row: ScanRow }) {
  const L = row.levels;
  return (
    <div className="h-[260px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={series} margin={{ left: 8, right: 8, top: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="t" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} domain={["auto","auto"]} />
          <Tooltip />
          <ReferenceLine y={L.support} strokeDasharray="4 4" label={{ value: `支撑 ${L.support.toFixed(2)}`, position: "insideTopLeft", fontSize: 12 }} />
          <ReferenceLine y={L.resistance} strokeDasharray="4 4" label={{ value: `压力 ${L.resistance.toFixed(2)}`, position: "insideTopLeft", fontSize: 12 }} />
          <ReferenceLine y={L.confirm} strokeDasharray="6 3" label={{ value: `确认 ${L.confirm.toFixed(2)}`, position: "insideTopLeft", fontSize: 12 }} />
          <ReferenceLine y={L.invalidate} strokeDasharray="6 3" label={{ value: `失效 ${L.invalidate.toFixed(2)}`, position: "insideBottomLeft", fontSize: 12 }} />
          {typeof L.putWall === "number" && <ReferenceLine y={L.putWall} strokeDasharray="2 6" label={{ value: `PutWall ${L.putWall.toFixed(2)}`, position: "insideBottomLeft", fontSize: 12 }} />}
          {typeof L.callWall === "number" && <ReferenceLine y={L.callWall} strokeDasharray="2 6" label={{ value: `CallWall ${L.callWall.toFixed(2)}`, position: "insideTopLeft", fontSize: 12 }} />}
          <Line type="monotone" dataKey="price" dot={false} strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
function FlowChart({ series }: { series: any[] }) {
  return (
    <div className="h-[260px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={series} margin={{ left: 8, right: 8, top: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="t" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <ReferenceLine y={0} strokeDasharray="3 3" />
          <Area type="monotone" dataKey="flow" strokeWidth={2} fillOpacity={0.2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function Dashboard() {
  const [scan, setScan] = useState<ScanRow[]>([]);
  const [activeSymbol, setActiveSymbol] = useState("SPY");
  const [query, setQuery] = useState("");
  const [watch, setWatch] = useState<string[]>(["SPY","QQQ","NVDA","GOOGL"]);
  const [tf, setTf] = useState<"1m"|"5m"|"15m"|"1h"|"1d">("15m");

  useEffect(()=>{ fetch("/api/mock").then(r=>r.json()).then(d=>setScan(d.scan)); }, []);
  const filtered = useMemo(()=>{
    const q = query.trim().toUpperCase();
    return q ? scan.filter(r=>r.symbol.includes(q)) : scan;
  }, [scan, query]);
  const activeRow = useMemo(()=>scan.find(x=>x.symbol===activeSymbol) ?? scan[0], [scan, activeSymbol]);
  const series = useMemo(()=>makeSeries(Math.max(0, ["SPY","QQQ","IWM","NVDA","TSLA","AAPL","MSFT","GOOGL","META","AMZN","AMD","NFLX","PLTR","COIN","SMH"].indexOf(activeSymbol))), [activeSymbol]);

  function toggleWatch(sym: string){ setWatch(prev => prev.includes(sym) ? prev.filter(x=>x!==sym) : [sym, ...prev]); }

  if (!activeRow) return <div className="text-sm text-[rgb(var(--muted-fg))]">加载中…</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="text-2xl font-bold">Dashboard</div>
          <div className="text-sm text-[rgb(var(--muted-fg))]">
            已落地：关键价位输出+图上标注+中文解释+动作白名单（避免冲突/bug）+交易日志页面（本地存储）
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" title={GLOSSARY.snapshot.short} className="gap-1"><Timer className="w-4 h-4"/>快照 {activeRow.snapshot.at}</Badge>
          <Badge variant="secondary">周期 {tf}</Badge>
          <Badge variant="outline">Mock</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="space-y-2">
          <div className="text-sm text-[rgb(var(--muted-fg))]">当前标的</div>
          <div className="text-xl font-semibold">{activeRow.symbol} · {activeRow.price.toFixed(2)}</div>
          <div className="text-xs text-[rgb(var(--muted-fg))]">{activeRow.thesis}</div>
        </CardContent></Card>
        <Card><CardContent className="space-y-2">
          <div className="text-sm text-[rgb(var(--muted-fg))]">方向/波动</div>
          <div className="text-xl font-semibold">{activeRow.bias} · {activeRow.regime}</div>
          <div className="text-xs text-[rgb(var(--muted-fg))]">结论=结果；资金流=因果证据</div>
        </CardContent></Card>
        <Card><CardContent className="space-y-2">
          <div className="text-sm text-[rgb(var(--muted-fg))]">仓位动作</div>
          <div className="text-xl font-semibold">{activeRow.action}</div>
          <div className="text-xs text-[rgb(var(--muted-fg))]">动作由规则引擎推导，禁止不自洽建议</div>
        </CardContent></Card>
        <Card><CardContent className="space-y-2">
          <div className="text-sm text-[rgb(var(--muted-fg))]">执行</div>
          <div className="text-xl font-semibold">按快照开单</div>
          <div className="text-xs text-[rgb(var(--muted-fg))]">有效期：{activeRow.snapshot.validFor}</div>
        </CardContent></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 space-y-4">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">观察池（系统记忆）</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {watch.map(sym=>(
                  <Button key={sym} size="sm" variant={sym===activeSymbol ? "default":"secondary"} onClick={()=>setActiveSymbol(sym)}>{sym}</Button>
                ))}
                <Button size="sm" variant="outline">+ 添加</Button>
              </div>
              <Separator/>
              <div className="space-y-2">
                {watch.slice(0,4).map(sym=>{
                  const row = scan.find(r=>r.symbol===sym);
                  if(!row) return null;
                  return (
                    <div key={sym} className="border rounded-2xl p-3 flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="font-semibold">{sym} <span className="text-xs text-[rgb(var(--muted-fg))]">{row.price.toFixed(2)}</span></div>
                        <div className="text-xs text-[rgb(var(--muted-fg))]">{row.bias} · {row.regime}</div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <ActionBadge action={row.action}/>
                        <Badge variant="outline">{row.confidence}%</Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">执行要点</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm text-[rgb(var(--muted-fg))]">
              <div><HoverLabel k="confirm"/>：{GLOSSARY.confirm.short}</div>
              <div><HoverLabel k="invalidate"/>：{GLOSSARY.invalidate.short}</div>
              <LevelsRow row={activeRow}/>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-8">
          <Tabs defaultValue="scanner">
            <TabsList>
              <TabsTrigger value="scanner">扫描器</TabsTrigger>
              <TabsTrigger value="symbol">标的详情</TabsTrigger>
              <TabsTrigger value="options">期权策略卡</TabsTrigger>
            </TabsList>

            <TabsContent value="scanner">
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-base">扫描器</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex gap-2">
                    <div className="flex-1 relative">
                      <Search className="w-4 h-4 absolute left-3 top-3 text-[rgb(var(--muted-fg))]" />
                      <Input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="搜索标的，例如 NVDA" className="pl-9"/>
                    </div>
                    <Button variant="outline">导入自选（规划）</Button>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    {filtered.map(r=>(
                      <div key={r.symbol} className="border rounded-2xl p-3 flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="text-lg font-bold">{r.symbol}</div>
                            <Badge variant="outline">现价 {r.price.toFixed(2)}</Badge>
                            <Badge variant="secondary">{r.bias} · {r.regime}</Badge>
                            <ActionBadge action={r.action}/>
                          </div>
                          <div className="text-sm text-[rgb(var(--muted-fg))]">{r.thesis}</div>
                          <LevelsRow row={r}/>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <Badge variant="outline" title={GLOSSARY.snapshot.short}>快照 {r.snapshot.at}</Badge>
                          <div className="flex items-center gap-2">
                            <Button size="sm" variant="outline" onClick={()=>setActiveSymbol(r.symbol)}>详情</Button>
                            <Button size="sm" onClick={()=>toggleWatch(r.symbol)} className="gap-1">
                              {watch.includes(r.symbol) ? <Star className="w-4 h-4"/> : <Plus className="w-4 h-4"/>}
                              {watch.includes(r.symbol) ? "已关注" : "加入观察"}
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="symbol">
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-base">标的详情 · {activeRow.symbol}</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">现价 {activeRow.price.toFixed(2)}</Badge>
                    <Badge variant="secondary">{activeRow.bias} · {activeRow.regime}</Badge>
                    <ActionBadge action={activeRow.action}/>
                    <Badge variant="outline" title={GLOSSARY.snapshot.short} className="gap-1"><Timer className="w-4 h-4"/>快照 {activeRow.snapshot.at}</Badge>
                    <div className="flex items-center gap-2 ml-auto">
                      {(["1m","5m","15m","1h","1d"] as const).map(x=>(
                        <Button key={x} size="sm" variant={tf===x ? "default":"secondary"} onClick={()=>setTf(x)}>{x}</Button>
                      ))}
                    </div>
                  </div>
                  <LevelsRow row={activeRow}/>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <Card className="border">
                      <CardHeader className="pb-2"><CardTitle className="text-sm">K线（演示：折线+标注）</CardTitle></CardHeader>
                      <CardContent className="pt-0">
                        <AnnotatedPriceChart series={series} row={activeRow}/>
                        <div className="mt-2 text-xs text-[rgb(var(--muted-fg))]">
                          <HoverLabel k="confirm"/> / <HoverLabel k="invalidate"/> 已在图中标注；正式版换蜡烛图。
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border">
                      <CardHeader className="pb-2"><CardTitle className="text-sm">资金流（CVD Proxy）</CardTitle></CardHeader>
                      <CardContent className="pt-0 space-y-3">
                        <FlowChart series={series}/>
                        <div className="grid grid-cols-2 gap-2 text-xs text-[rgb(var(--muted-fg))]">
                          <Pill title={GLOSSARY.cvdP.short}><span className="font-medium">CVD分位</span> p{activeRow.evidence.cvdP}</Pill>
                          <Pill title={GLOSSARY.imbP.short}><span className="font-medium">失衡分位</span> p{activeRow.evidence.imbP}</Pill>
                          <Pill title={GLOSSARY.depth.short}><span className="font-medium">深度变化</span> {activeRow.evidence.depthChg}%</Pill>
                          <Pill title={GLOSSARY.gex.short}><span className="font-medium">Gamma环境</span> {activeRow.evidence.gexEnv}</Pill>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="options">
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-base">期权策略卡（执行型 · 占位）</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm text-[rgb(var(--muted-fg))]">正式版将接入期权链自动给DTE/示例行权价/触发与退出规则。</div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <Card className="border"><CardContent className="space-y-2">
                      <div className="font-semibold">推荐策略</div>
                      <div className="text-sm text-[rgb(var(--muted-fg))]">{activeRow.action === "对冲(Put)" ? "Put Debit Spread / Protective Put" : "Debit Call Spread（定义风险）"}</div>
                      <Separator/>
                      <div className="text-xs text-[rgb(var(--muted-fg))]">标的现价：{activeRow.price.toFixed(2)}</div>
                      <div className="text-xs text-[rgb(var(--muted-fg))]">建议DTE：{activeRow.action === "对冲(Put)" ? "14–35D" : "21–45D"}</div>
                      <div className="text-xs text-[rgb(var(--muted-fg))]">入场触发：站上确认位 {activeRow.levels.confirm.toFixed(2)}</div>
                      <div className="text-xs text-[rgb(var(--muted-fg))]">止损：跌破失效位 {activeRow.levels.invalidate.toFixed(2)}</div>
                    </CardContent></Card>
                    <Card className="border"><CardContent className="space-y-2">
                      <div className="font-semibold">退出规则（示意）</div>
                      <div className="text-xs text-[rgb(var(--muted-fg))]">止盈：触达压力位 {activeRow.levels.resistance.toFixed(2)} 分批</div>
                      <div className="text-xs text-[rgb(var(--muted-fg))]">时间止损：剩余 < 7 天仍未走出</div>
                      <div className="text-xs text-[rgb(var(--muted-fg))]">环境变化：Gamma转正且收敛 → 减仓/平仓</div>
                    </CardContent></Card>
                    <Card className="border"><CardContent className="space-y-2">
                      <div className="font-semibold">不建议</div>
                      <div className="text-sm text-[rgb(var(--muted-fg))]">裸买远OTM（Theta强）</div>
                      <div className="text-sm text-[rgb(var(--muted-fg))]">做空正股（系统不支持）</div>
                    </CardContent></Card>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
