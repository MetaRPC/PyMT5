# 組合再平衡協調器（Portfolio Rebalancer Orchestrator）

> 將多商品組合維持喺目標權重。按帳戶淨值計各倉手數，監察每隻商品佔比，一偏離超過門檻就交易拉回目標。

!!! warning "淨係示範 — 唔係正式環境用"
    呢個協調器展示策略意念同背後嘅 API 呼叫。真正部署要有妥當倉位大小、滑價控制、日誌、監控同大量測試。**淨係**喺**模擬帳戶**跑。

→ 原始碼：[`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## 做咩

維持多隻商品嘅目標配置（例如 EURUSD 40%／GBPUSD 30%／USDJPY 30%）。按現時淨值計每個目標應有手數，開好倉之後監察每隻商品佔淨值幾多。某商品偏離超過 `rebalance_threshold` 就再平衡。

## 點運作

1. 讀帳戶淨值，按目標百分比計每隻商品手數。
   *（例如淨值 $9,600 → EURUSD 40% ≈ 0.64 lot，GBPUSD 30% ≈ 0.48 lot）*
2. 開組合倉（每個目標一張）。
3. 經 `stream_position_profits()` 串流 P&L，重新計每隻商品現時佔比。
4. 任何商品偏離超過 `rebalance_threshold` 就觸發再平衡 — 減超重商品，加欠重商品。
5. 跑 `duration_minutes`，退出時平晒組合倉。

## 參數

| 參數 | 型別 | 預設 | 意思 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | 串流同報價。 |
| `sugar` | `MT5Sugar` | — | 帳戶資訊、倉位、商品資訊、開／平倉。 |
| `targets` | `list[PortfolioTarget]` | — | 目標配置（見下文）。 |
| `rebalance_threshold` | `float` | `5.0` | 觸發再平衡嘅最小偏離 %。 |
| `check_interval_ms` | `int` | `5000` | 幾密重新查配置（ms）。 |
| `dry_run` | `bool` | `False` | 記低再平衡動作，唔執行。 |

`PortfolioTarget` 欄位：`symbol: str`、`target_percent: float`（0–100）、`direction: str`（`"BUY"` 或 `"SELL"`）。

`await start(duration_minutes=3.0, cancellation_event=None)` 跑主迴圈。

## 範例情境

目標 EURUSD 40%／GBPUSD 30%／USDJPY 30%。價格變動後：EURUSD 漂到 50%（+10%），GBPUSD 同 USDJPY 各 25%（−5%）。再平衡 → 減 EURUSD、加 GBPUSD 同 USDJPY → 回到 40/30/30。

## 點跑

```bash
cd examples
python main.py rebalancer    # 或者：portfolio，或者選單 [15]
```

## 最簡用法

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget 喺協調器模組（15_portfolio_rebalancer.py）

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

## 用到嘅 API 方法

- **MT5Service：** `stream_position_profits()`、`get_symbol_tick()`、`close_order()`（經 `OrderCloseRequest` 平倉）。
- **MT5Sugar：** `get_account_info()`、`get_open_positions()`、`buy_market()`／`sell_market()`。

## 備註

- 手數由淨值同目標百分比計出，示範倉可以幾大（常見每張 0.5–1.0 lot）；有 5.0 lot 安全上限。
- 示範**兼容 DEMO**：用簡單保證金估算（約 $6,000 每 lot），跳過 `order_check()`／`order_calc_margin()`。
- Run 結束會自動平晒組合倉。

## 另見

- [策略 — 總覽](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)