# Flow 助理（个人版 Demo）

## 本地运行
```bash
npm install
npm run dev
```

## Vercel 部署（前端）
- 推到 GitHub → Vercel 新建项目 → Deploy

## 已实现（本包内）
- Dashboard：关键价位数值 + 图上标注 + 中文术语 hover
- 动作决策：白名单（允许动作集合）避免“偏多却清仓/偏空却加仓”这类不自洽 bug
- 图表工作台：多周期切换占位 + 关键位标注
- 交易日志：你手动录入成交（正股/期权）→ 本地保存（Demo）

## 下一步接入（正式版）
- 行情：IBKR 或 Massive/Polygon
- 期权链：IBKR（个人版足够先验证）
- 数据库：Supabase/Neon（用于交易日志&信号历史&每日P/L）

## 新增
- 交易清单页：日内（SPY/QQQ优先）/周度现金流/波段长期 三套输出
