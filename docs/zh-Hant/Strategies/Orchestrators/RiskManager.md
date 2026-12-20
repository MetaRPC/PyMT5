# 風險管理協調器（Risk Manager Orchestrator）

> 一個即時的帳戶守門員：它監看帳戶健康狀況，並在任何風險限額被突破的當下**平掉所有部位** — 回撤、單日虧損、保證金比率或部位數量。

!!! warning "僅供示範 — 非正式環境可用"
    此協調器展示策略構想與其背後的 API 呼叫。真正的部署需要完整的風險管理、錯誤處理、記錄、監控與大量測試。請**僅**在**模擬帳戶**上執行。

→ 原始碼：[`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## 它做什麼

擷取起始餘額，然後即時監控**所有**未平倉部位。若跨越任何設定的門檻，便一次平掉每個部位，以保護帳戶免於失控的回撤、追繳保證金與過度槓桿。與其他協調器不同，它採取全帳戶的視角，而非管理單一策略。

## 運作方式

1. 為示範開立 2 個測試部位（BUY + SELL，`0.01` lot）。
2. 記錄初始帳戶餘額。
3. 透過 `stream_position_profits()` 串流所有部位的 P&L。
4. 每隔約 10 秒印出：目前回撤、單日 P&L %、保證金比率、未平倉部位數、總 P&L。
5. **自動保護** — 若任何限額被突破，平掉所有部位：
   - 回撤 > `max_drawdown_percent`；
   - 單日虧損 > `max_daily_loss_percent`；
   - 保證金比率 < `min_margin_level`；
   - 未平倉部位 > `max_positions`。
6. 記錄每次違規與平倉，然後印出最終風險報告。測試部位會在退出時清理。

## 參數

建構式接受 `service` 與選填的 `RiskLimits`：

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

`RiskLimits` 欄位：

| 欄位 | 型別 | 預設 | 意義 |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | 若 Equity 從起始餘額下跌達此幅度則全部平倉。 |
| `max_daily_loss_percent` | `float` | `5.0` | 若今日虧損超過此值則全部平倉。 |
| `min_margin_level` | `float` | `150.0` | 若保證金比率低於此值（%）則全部平倉。 |
| `max_positions` | `int` | `10` | 若未平倉部位超過此數則全部平倉。 |
| `max_risk_per_trade_percent` | `float` | `2.0` | 保留供未來的每筆交易大小控制。 |

`await start(duration_minutes=3.0)` 執行該監控器。（選單項目會呼叫模組的 `run_risk_manager_example()` 包裝器。）

## 範例情境

- **回撤：** 起始 $10,000，上限 10%。Equity → $8,900（−11%）→ 平掉全部 3 個部位。
- **單日虧損：** 上限 5%（$500）。今日 −$550（−5.5%）→ 全部平倉。
- **預防追繳保證金：** 保證金比率 140% < 150% → 平倉以釋放保證金。
- **部位上限：** 12 個未平倉 > 10 → 全部平倉。

## 執行它

```bash
cd examples
python main.py risk          # 或：riskmanager，或選單項目 [14]
```

## 最簡用法

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits 位於協調器模組（14_risk_manager.py）中

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # 更多空間
        max_daily_loss_percent=3.0,  # 更嚴格的單日上限
        min_margin_level=200.0,      # 更高的保證金緩衝
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## 使用到的 API 方法

- **MT5Service：** `stream_position_profits()`（核心）、`get_opened_orders()`、`get_account_summary()`、`close_order()`（突破時透過 `OrderCloseRequest` 批次平倉）。
- **MT5Sugar：** `buy_market()` / `sell_market()` — 僅由開立測試部位的示範輔助函式使用（協調器本身只接受 `service`）。

## 注意事項

- 這是全帳戶保護 — 它會對**每個**未平倉部位採取行動，而不只是它自己開立的部位（除了對其自身測試交易的示範清理之外）。
- 門檻在每次串流更新時檢查，因此突破會觸發近乎即時的平倉。
- 在你自己的執行器中將它與任何其他協調器搭配，以增加一道安全網。

## 另請參閱

- [策略 — 總覽](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
