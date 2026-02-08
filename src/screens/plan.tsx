"use client";
import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import type { ScanRow } from "@/core/types";
import { GLOSSARY } from "@/core/glossary";

type Mode = "日内" | "现金流" | "波段/长期";

function Pill({ children, title }: { children: React.ReactNode; title?: string }) {
  return <span className="px-2 py-1 rounded-full text-xs bg-[rgb(var(--muted))]" title={title}>{children}</span>;
}
function ActionBadge({ action }: { action: string }) {
  const variant =
    action === "建仓" || action === "加仓" ? "default" :
    action === "减仓" || action === "清仓" ? "destructive" :
    action === "对冲(Put)" ? "outline" : "secondary";
  return <Badge variant={variant as any}>{action}</Badge>;
}

function pickIntraday(list: ScanRow[]) {
  const prefer = ["SPY","QQQ"];
  const first = list.filter(x=>prefer.includes(x.symbol)).slice(0,2);
  const second = list.filter(x=>!prefer.includes(x.symbol) && ["NVDA","TSLA","AAPL","MSFT"].includes(x.symbol)).slice(0,2);
  return [...first, ...second].slice(0,3);
}
function pickIncome(list: ScanRow[]) {
  return list.filter(x=>x.regime!=="扩波").sort((a,b)=>b.confidence-a.confidence).slice(0,5);
}
function pickSwing(list: ScanRow[]) {
  return list.filter(x=>x.bias!=="偏空").sort((a,b)=>b.confidence-a.confidence).slice(0,5);
}

function StrategyFor(row: ScanRow, mode: Mode) {
  const L = row.levels;
  if (mode === "日内") {
    const right = row.bias==="偏多" ? "Call" : row.bias==="偏空" ? "Put" : "观望";
    return {
      title: "日内单腿（轻仓）",
      bullets: [
        `方向：${row.bias}；只在触发价附近执行`,
        `触发：站上确认位 ${L.confirm.toFixed(2)}（或回踩确认）`,
        `失效：跌破失效位 ${L.invalidate.toFixed(2)}；时间止损：20–40分钟没走出也撤`,
        `建议：${right}（SPY/QQQ优先，个股次之）`,
      ],
    };
  }
  if (mode === "现金流") {
    const suggested = row.bias==="偏空" ? "不新增卖方，优先对冲/减仓" : row.regime==="收敛" ? "Iron Condor（宽）/ Calendar" : "Bull Put Spread（定义风险）";
    return {
      title: "周度现金流（高胜率）",
      bullets: [
        `推荐结构：${suggested}`,
        `建议DTE：7–21DTE（避开重大事件）`,
        `入场：靠近支撑/压力 + 资金流不过热；止盈：50–70%`,
        `风控：触及失效位 ${L.invalidate.toFixed(2)} → 减仓/滚动/对冲`,
      ],
    };
  }
  const suggested = row.action==="对冲(Put)" ? "Protective Put / Put Spread / Collar" : "Covered Call（持股）/ Diagonal（不想重仓）";
  return {
    title: "波段/长期（增强+对冲）",
    bullets: [
      `建仓/加仓只在确认后：确认位 ${L.confirm.toFixed(2)}；分层执行`,
      `结构失效：跌破 ${L.invalidate.toFixed(2)} → 减仓/清仓/对冲`,
      `期权增强/对冲：${suggested}`,
      `止盈：接近压力位 ${L.resistance.toFixed(2)} 分批；顶部风险优先保护利润`,
    ],
  };
}

export default function Plan() {
  const [scan, setScan] = useState<ScanRow[]>([]);
  const [mode, setMode] = useState<Mode>("现金流");
  useEffect(()=>{ fetch("/api/mock").then(r=>r.json()).then(d=>setScan(d.scan)); }, []);

  const intraday = useMemo(()=>pickIntraday(scan), [scan]);
  const income = useMemo(()=>pickIncome(scan), [scan]);
  const swing = useMemo(()=>pickSwing(scan), [scan]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="space-y-1">
          <div className="text-2xl font-bold">交易清单</div>
          <div className="text-sm text-[rgb(var(--muted-fg))]">
            把“信号”变成“可下单清单”：每条都给触发/确认/失效/退出（期权链与事件日历后端接入后自动填充）。
          </div>
        </div>
        <div className="flex items-center gap-2">
          {(["日内","现金流","波段/长期"] as Mode[]).map(m=>(
            <Button key={m} size="sm" variant={mode===m ? "default":"secondary"} onClick={()=>setMode(m)}>{m}</Button>
          ))}
          <Badge variant="outline" title={GLOSSARY.snapshot.short}>快照驱动</Badge>
        </div>
      </div>

      <Tabs defaultValue="intraday">
        <TabsList>
          <TabsTrigger value="intraday">日内单腿（SPY/QQQ优先）</TabsTrigger>
          <TabsTrigger value="income">周度现金流</TabsTrigger>
          <TabsTrigger value="swing">波段/长期</TabsTrigger>
        </TabsList>

        <TabsContent value="intraday">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">今日 · 日内候选（只在触发价附近执行）</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {intraday.map(row=>{
                const L = row.levels;
                const s = StrategyFor(row, "日内");
                return (
                  <div key={row.symbol} className="border rounded-2xl p-3 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="text-lg font-bold">{row.symbol}</div>
                      <Badge variant="outline">现价 {row.price.toFixed(2)}</Badge>
                      <Badge variant="secondary">{row.bias} · {row.regime}</Badge>
                      <ActionBadge action={row.action}/>
                      <Badge variant="outline">{row.confidence}%</Badge>
                      <div className="ml-auto flex gap-2">
                        <Pill title={GLOSSARY.confirm.short}>确认 {L.confirm.toFixed(2)}</Pill>
                        <Pill title={GLOSSARY.invalidate.short}>失效 {L.invalidate.toFixed(2)}</Pill>
                      </div>
                    </div>
                    <div className="text-sm text-[rgb(var(--muted-fg))]">{row.thesis}</div>
                    <Separator/>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <Card className="border"><CardContent className="p-3 space-y-2">
                        <div className="font-semibold">{s.title}</div>
                        <ul className="list-disc pl-5 text-sm text-[rgb(var(--muted-fg))] space-y-1">
                          {s.bullets.map((b,i)=>(<li key={i}>{b}</li>))}
                        </ul>
                      </CardContent></Card>
                      <Card className="border"><CardContent className="p-3 space-y-2">
                        <div className="font-semibold">执行提示</div>
                        <div className="text-sm text-[rgb(var(--muted-fg))]">只在快照有效期内执行；触发后必须满足“确认位”条件，否则观望。</div>
                        <div className="text-xs text-[rgb(var(--muted-fg))]">快照：{row.snapshot.at}｜有效期：{row.snapshot.validFor}</div>
                      </CardContent></Card>
                      <Card className="border"><CardContent className="p-3 space-y-2">
                        <div className="font-semibold">风控（强制）</div>
                        <div className="text-sm text-[rgb(var(--muted-fg))]">单腿轻仓；时间止损（20–40分钟）+ 失效位止损。</div>
                        <div className="text-sm text-[rgb(var(--muted-fg))]">不做空正股；偏空以 Put 为主。</div>
                      </CardContent></Card>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="income">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">本周 · 现金流清单（卖方/定义风险优先）</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {income.map(row=>{
                const L = row.levels;
                const s = StrategyFor(row, "现金流");
                return (
                  <div key={row.symbol} className="border rounded-2xl p-3 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="text-lg font-bold">{row.symbol}</div>
                      <Badge variant="outline">现价 {row.price.toFixed(2)}</Badge>
                      <Badge variant="secondary">{row.bias} · {row.regime}</Badge>
                      <ActionBadge action={row.action}/>
                      <Badge variant="outline">{row.confidence}%</Badge>
                      <div className="ml-auto flex gap-2">
                        <Pill title={GLOSSARY.support.short}>支撑 {L.support.toFixed(2)}</Pill>
                        <Pill title={GLOSSARY.resistance.short}>压力 {L.resistance.toFixed(2)}</Pill>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <Card className="border"><CardContent className="p-3 space-y-2">
                        <div className="font-semibold">{s.title}</div>
                        <ul className="list-disc pl-5 text-sm text-[rgb(var(--muted-fg))] space-y-1">
                          {s.bullets.map((b,i)=>(<li key={i}>{b}</li>))}
                        </ul>
                      </CardContent></Card>
                      <Card className="border"><CardContent className="p-3 space-y-2">
                        <div className="font-semibold">关键价位闭环</div>
                        <div className="text-sm text-[rgb(var(--muted-fg))]">确认 {L.confirm.toFixed(2)}｜失效 {L.invalidate.toFixed(2)}</div>
                        <div className="text-xs text-[rgb(var(--muted-fg))]">PutWall {typeof L.putWall==="number" ? L.putWall.toFixed(2) : "--"}｜CallWall {typeof L.callWall==="number" ? L.callWall.toFixed(2) : "--"}（占位）</div>
                      </CardContent></Card>
                      <Card className="border"><CardContent className="p-3 space-y-2">
                        <div className="font-semibold">管理规则（占位）</div>
                        <div className="text-sm text-[rgb(var(--muted-fg))]">止盈：50–70%；到期前2–3天评估滚动；事件风险则降仓/改用对冲。</div>
                      </CardContent></Card>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="swing">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">持仓作战卡（波段/长期）</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {swing.map(row=>{
                const L = row.levels;
                const s = StrategyFor(row, "波段/长期");
                return (
                  <div key={row.symbol} className="border rounded-2xl p-3 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="text-lg font-bold">{row.symbol}</div>
                      <Badge variant="outline">现价 {row.price.toFixed(2)}</Badge>
                      <Badge variant="secondary">{row.bias} · {row.regime}</Badge>
                      <ActionBadge action={row.action}/>
                      <Badge variant="outline">{row.confidence}%</Badge>
                      <div className="ml-auto flex gap-2">
                        <Pill title={GLOSSARY.confirm.short}>确认 {L.confirm.toFixed(2)}</Pill>
                        <Pill title={GLOSSARY.invalidate.short}>失效 {L.invalidate.toFixed(2)}</Pill>
                      </div>
                    </div>
                    <div className="text-sm text-[rgb(var(--muted-fg))]">{row.thesis}</div>
                    <Separator/>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Card className="border"><CardContent className="p-3 space-y-2">
                        <div className="font-semibold">{s.title}</div>
                        <ul className="list-disc pl-5 text-sm text-[rgb(var(--muted-fg))] space-y-1">
                          {s.bullets.map((b,i)=>(<li key={i}>{b}</li>))}
                        </ul>
                      </CardContent></Card>
                      <Card className="border"><CardContent className="p-3 space-y-2">
                        <div className="font-semibold">对冲支持（不做空正股）</div>
                        <div className="text-sm text-[rgb(var(--muted-fg))]">顶部风险阶段：Protective Put / Put Spread / Collar；系统动作会优先“减仓/对冲”。</div>
                        <div className="text-xs text-[rgb(var(--muted-fg))]">墙体在正式版由期权链计算（此处为占位）。</div>
                      </CardContent></Card>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card><CardContent className="text-xs text-[rgb(var(--muted-fg))]">
        当前为 Mock + 规则引擎演示；正式版接入 IBKR/Massive 后，会基于真实 Trades/Quotes/期权链与事件日历动态生成清单。
      </CardContent></Card>
    </div>
  );
}
