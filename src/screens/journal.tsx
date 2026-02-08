"use client";
import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import type { Trade } from "@/core/types";
import { Plus, Trash2 } from "lucide-react";

const KEY = "flow_assistant_trades_v1";
const uid = () => Math.random().toString(16).slice(2) + "-" + Date.now().toString(16);

export default function Journal() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [symbol, setSymbol] = useState("SPY");
  const [asset, setAsset] = useState<Trade["asset"]>("stock");
  const [side, setSide] = useState<Trade["side"]>("buy");
  const [qty, setQty] = useState(1);
  const [price, setPrice] = useState(100);
  const [fee, setFee] = useState(0);
  const [note, setNote] = useState("");

  const [expiry, setExpiry] = useState("");
  const [strike, setStrike] = useState<number | "">("");
  const [right, setRight] = useState<"C"|"P">("C");

  useEffect(()=>{ const raw = localStorage.getItem(KEY); if(raw) setTrades(JSON.parse(raw)); }, []);
  useEffect(()=>{ localStorage.setItem(KEY, JSON.stringify(trades)); }, [trades]);

  function addTrade(){
    const t: Trade = {
      id: uid(),
      symbol: symbol.toUpperCase(),
      asset, side,
      qty: Number(qty),
      price: Number(price),
      fee: Number(fee) || 0,
      ts: new Date().toISOString(),
      note: note || undefined,
      expiry: asset==="option" ? (expiry||undefined) : undefined,
      strike: asset==="option" && strike!=="" ? Number(strike) : undefined,
      right: asset==="option" ? right : undefined,
    };
    setTrades(prev=>[t, ...prev]);
    setNote("");
  }
  function remove(id: string){ setTrades(prev=>prev.filter(x=>x.id!==id)); }

  const bySymbol = useMemo(()=>{
    const m = new Map<string, Trade[]>();
    for(const t of trades){ m.set(t.symbol, [...(m.get(t.symbol)??[]), t]); }
    return Array.from(m.entries()).sort((a,b)=>a[0].localeCompare(b[0]));
  }, [trades]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="text-2xl font-bold">交易日志</div>
          <div className="text-sm text-[rgb(var(--muted-fg))]">Demo：本地保存。正式版：入库+自动P/L+每日提醒。</div>
        </div>
        <Badge variant="outline">本地存储 Demo</Badge>
      </div>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">新增成交</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-2">
            <Input value={symbol} onChange={(e)=>setSymbol(e.target.value)} placeholder="SYMBOL" />
            <select className="h-10 rounded-xl border px-3 text-sm" value={asset} onChange={(e)=>setAsset(e.target.value as any)}>
              <option value="stock">正股</option>
              <option value="option">期权</option>
            </select>
            <select className="h-10 rounded-xl border px-3 text-sm" value={side} onChange={(e)=>setSide(e.target.value as any)}>
              <option value="buy">买入</option>
              <option value="sell">卖出</option>
            </select>
            <Input type="number" value={qty} onChange={(e)=>setQty(Number(e.target.value))} placeholder="数量" />
            <Input type="number" value={price} onChange={(e)=>setPrice(Number(e.target.value))} placeholder="成交价" />
            <Input type="number" value={fee} onChange={(e)=>setFee(Number(e.target.value))} placeholder="手续费" />
          </div>

          {asset==="option" ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
              <Input value={expiry} onChange={(e)=>setExpiry(e.target.value)} placeholder="到期日 YYYY-MM-DD" />
              <Input value={strike} onChange={(e)=>setStrike(e.target.value==="" ? "" : Number(e.target.value))} placeholder="行权价" />
              <select className="h-10 rounded-xl border px-3 text-sm" value={right} onChange={(e)=>setRight(e.target.value as any)}>
                <option value="C">Call</option>
                <option value="P">Put</option>
              </select>
              <Input value={note} onChange={(e)=>setNote(e.target.value)} placeholder="备注（策略/原因）" />
            </div>
          ) : (
            <Input value={note} onChange={(e)=>setNote(e.target.value)} placeholder="备注（策略/原因）" />
          )}

          <Button onClick={addTrade} className="gap-2"><Plus className="w-4 h-4" />添加</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">记录（按标的分组）</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {bySymbol.length===0 && <div className="text-sm text-[rgb(var(--muted-fg))]">暂无记录</div>}
          {bySymbol.map(([sym, list])=>(
            <div key={sym} className="border rounded-2xl p-3">
              <div className="flex items-center justify-between">
                <div className="font-semibold">{sym}</div>
                <Badge variant="secondary">{list.length} 条</Badge>
              </div>
              <Separator/>
              <div className="mt-3 space-y-2">
                {list.map(t=>(
                  <div key={t.id} className="flex items-start justify-between gap-3 border rounded-2xl p-3">
                    <div className="space-y-1">
                      <div className="text-sm font-semibold">
                        {t.asset==="stock" ? "正股" : `期权 ${t.right}${t.strike ?? ""} ${t.expiry ?? ""}`} · {t.side==="buy" ? "买":"卖"} · {t.qty} @ {t.price}
                      </div>
                      <div className="text-xs text-[rgb(var(--muted-fg))]">{new Date(t.ts).toLocaleString()}</div>
                      {t.note && <div className="text-xs text-[rgb(var(--muted-fg))]">备注：{t.note}</div>}
                    </div>
                    <Button variant="outline" size="sm" onClick={()=>remove(t.id)} className="gap-2"><Trash2 className="w-4 h-4" /> 删除</Button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card><CardContent className="text-xs text-[rgb(var(--muted-fg))]">
        下一步：交易记录入库（Supabase/Neon）+ 行情接入（IBKR/Massive）→ 自动真实P/L + 减仓/平仓/对冲提醒。
      </CardContent></Card>
    </div>
  );
}
