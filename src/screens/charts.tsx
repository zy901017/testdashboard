"use client";
import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { ScanRow } from "@/core/types";
import { makeSeries } from "@/core/mock";
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

export default function Charts() {
  const [scan, setScan] = useState<ScanRow[]>([]);
  const [sym, setSym] = useState("SPY");
  const [tf, setTf] = useState<"1m"|"5m"|"15m"|"1h"|"1d">("15m");
  useEffect(()=>{ fetch("/api/mock").then(r=>r.json()).then(d=>setScan(d.scan)); }, []);
  const row = useMemo(()=>scan.find(x=>x.symbol===sym) ?? scan[0], [scan, sym]);
  const series = useMemo(()=>makeSeries(Math.max(0, ["SPY","QQQ","IWM","NVDA","TSLA","AAPL","MSFT","GOOGL","META","AMZN","AMD","NFLX","PLTR","COIN","SMH"].indexOf(sym))), [sym]);
  if (!row) return <div className="text-sm text-[rgb(var(--muted-fg))]">加载中…</div>;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="text-2xl font-bold">图表工作台</div>
          <div className="text-sm text-[rgb(var(--muted-fg))]">下一步：蜡烛图+成交量+多周期联动+更多结构点标注。</div>
        </div>
        <Badge variant="outline">多周期</Badge>
      </div>
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">{row.symbol} · {row.price.toFixed(2)}</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {scan.slice(0,10).map(s=>(
              <Button key={s.symbol} size="sm" variant={s.symbol===sym ? "default":"secondary"} onClick={()=>setSym(s.symbol)}>{s.symbol}</Button>
            ))}
            <div className="ml-auto flex items-center gap-2">
              {(["1m","5m","15m","1h","1d"] as const).map(x=>(
                <Button key={x} size="sm" variant={tf===x ? "default":"secondary"} onClick={()=>setTf(x)}>{x}</Button>
              ))}
            </div>
          </div>
          <Separator/>
          <div className="h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series} margin={{ left: 8, right: 8, top: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="t" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} domain={["auto","auto"]} />
                <Tooltip />
                <ReferenceLine y={row.levels.support} strokeDasharray="4 4" label={{ value: `支撑 ${row.levels.support.toFixed(2)}`, position: "insideTopLeft", fontSize: 12 }} />
                <ReferenceLine y={row.levels.resistance} strokeDasharray="4 4" label={{ value: `压力 ${row.levels.resistance.toFixed(2)}`, position: "insideTopLeft", fontSize: 12 }} />
                <ReferenceLine y={row.levels.confirm} strokeDasharray="6 3" label={{ value: `确认 ${row.levels.confirm.toFixed(2)}`, position: "insideTopLeft", fontSize: 12 }} />
                <ReferenceLine y={row.levels.invalidate} strokeDasharray="6 3" label={{ value: `失效 ${row.levels.invalidate.toFixed(2)}`, position: "insideBottomLeft", fontSize: 12 }} />
                {typeof row.levels.putWall === "number" && <ReferenceLine y={row.levels.putWall} strokeDasharray="2 6" label={{ value: `PutWall ${row.levels.putWall.toFixed(2)}`, position: "insideBottomLeft", fontSize: 12 }} />}
                {typeof row.levels.callWall === "number" && <ReferenceLine y={row.levels.callWall} strokeDasharray="2 6" label={{ value: `CallWall ${row.levels.callWall.toFixed(2)}`, position: "insideTopLeft", fontSize: 12 }} />}
                <Line type="monotone" dataKey="price" dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
