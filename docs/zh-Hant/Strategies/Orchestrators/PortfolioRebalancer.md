# 投資組合再平衡協調器（Portfolio Rebalancer Orchestrator）

> 將多商品投資組合維持在其目標權重。它依帳戶 Equity 來決定部位大小，監看每個商品的占比，並在配置偏離超過門檻時進行交易以拉回。

!!! warning "僅供示範 — 非正式環境可用"
    此協調器展示策略構想與其背後的 API 呼叫。真正的部署需要妥善的部位大小控制、滑價控制、記錄、監控與大量測試。請**僅**在**模擬帳戶**上執行。

→ 原始碼：[`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## 它做什麼

在數個商品間維持目標配置（例如 EURUSD 40% / GBPUSD 30% / USDJPY 30%）。它依目前 Equity 計算每個目標的適當 volume、開立部位，然後監控每個商品占 Equity 的比重。當某個商品偏離超過 `rebalance_threshold` 時，便進行交易以恢復目標。

## 運作方式

1. 讀取帳戶 Equity，並依目標百分比計算各商品的 volume。
   *（例如 Equity $9,600 → EURUSD 40% ≈ 0.64 lot，GBPUSD 30% ≈ 0.48 lot）*
2. 開立投資組合部位（每個目標一個）。
3. 透過 `stream_position_profits()` 串流 P&L，並重新計算每個商品目前的占比。
4. 當任何商品的偏差超過 `rebalance_threshold` 時，觸發再平衡 — 減少超配的商品，對低配的商品加碼。
5. 執行 `duration_minutes`，然後在退出時平掉所有投資組合部位。

## 參數

| 參數 | 型別 | 預設 | 意義 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | 串流與報價。 |
| `sugar` | `MT5Sugar` | — | 帳戶資訊、部位、商品資訊、開倉/平倉。 |
| `targets` | `list[PortfolioTarget]` | — | 目標配置（見下文）。 |
| `rebalance_threshold` | `float` | `5.0` | 觸發再平衡的最小偏差 %。 |
| `check_interval_ms` | `int` | `5000` | 重新檢查配置的頻率（ms）。 |
| `dry_run` | `bool` | `False` | 記錄再平衡而不執行。 |

`PortfolioTarget` 欄位：`symbol: str`、`target_percent: float`（0–100）、`direction: str`（`"BUY"` 或 `"SELL"`）。

`await start(duration_minutes=3.0, cancellation_event=None)` 執行該迴圈。

## 範例情境

目標 EURUSD 40% / GBPUSD 30% / USDJPY 30%。價格變動後：EURUSD 偏移至 50%（+10%），GBPUSD 與 USDJPY 各至 25%（−5%）。再平衡 → 減少 EURUSD，對 GBPUSD 與 USDJPY 加碼 → 回到 40/30/30。

## 執行它

```bash
cd examples
python main.py rebalancer    # 或：portfolio，或選單項目 [15]
```

## 最簡用法

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget 位於協調器模組（15_portfolio_rebalancer.py）中

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    targets = [
        PortfolioTarget("EURUSD", 40.0, "BUY"),
        PortfolioTarget("GBPUSD", 30.0, "BUY"),
        PortfolioTarget("USDJPY", 30.0, "BUY"),
    ]
    orch = PortfolioRebalancerOrchestrator(
        service, sugar,
        targets=targets,
        rebalance_threshold=5.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## 使用到的 API 方法

- **MT5Service：** `stream_position_profits()`、`get_symbol_tick()`、`close_order()`（透過 `OrderCloseRequest` 平倉部位）。
- **MT5Sugar：** `get_account_info()`、`get_open_positions()`、`buy_market()` / `sell_market()`。

## 注意事項

- Volume 依 Equity 與目標百分比計算，因此模擬部位可能相當大（通常各 0.5–1.0 lot）；套用 5.0 lots 的安全上限。
- 此示範**相容於模擬帳戶**：它使用簡單的保證金估算（每 lot ≈ $6,000），並略過 `order_check()` / `order_calc_margin()`。
- 執行結束時會自動平掉所有投資組合部位。

## 另請參閱

- [策略 — 總覽](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
