# 網格交易協調器（Grid Trading Orchestrator）

> 喺現價四周用固定 pip 步距鋪一層 pending stop 掛單；某一層觸發並平倉後會喺該價位重新補單 — 成個 run 期間維持網格結構。

!!! warning "淨係示範 — 唔係正式環境用"
    呢個協調器展示策略意念同背後嘅 API 呼叫。真正部署要有妥當倉位大小、滑價控制、日誌、監控同大量測試。**淨係**喺**模擬帳戶**跑。

→ 原始碼：[`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## 做咩

以中心價上下固定 pip 步距砌掛單網格，每張單嘅 TP 設喺下一層。觸發單喺 TP 平倉後，會喺原價位再掛新單，令網格繼續運作 — 適合區間、來回震盪市。

## 點運作

1. 讀現價，圍繞中心計算各層價位。
2. 落 pending 單 — 對沖網格用中心上方 `BUY_STOP`、下方 `SELL_STOP`。
3. 經 `stream_opened_tickets()` 輪詢訂單／倉位 ticket。
4. 某一層單觸發並被 TP 平走後，喺該層重新補單。
5. 維持結構直到 `duration_minutes` 結束，收工時取消所有 pending 掛單。

### 兩種模式

- **Hedging**（雙向）：上方 `BUY_STOP` + 下方 `SELL_STOP` — 上下震盪都可以賺。
- **Directional**（單向）：淨係 `BUY_STOP` 或淨係 `SELL_STOP` — 跟清楚趨勢，活動較少。

## 參數

| 參數 | 型別 | 預設 | 意思 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | 落單、ticket 串流、報價。 |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` 攞 point／digits。 |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` 或 `DIRECTIONAL`。 |
| `grid_step_pips` | `float` | `20.0` | 層與層之間距離。 |
| `levels_above` | `int` | `3` | 中心上方層數。 |
| `levels_below` | `int` | `3` | 中心下方層數。 |
| `volume_per_level` | `float` | `0.01` | 每層訂單手數。 |
| `take_profit_pips` | `float \| None` | `None` | TP 距離（`None` → 用 `grid_step_pips`）。 |
| `update_interval_ms` | `int` | `1000` | 輪詢間隔（ms）。 |
| `dry_run` | `bool` | `False` | 模擬，唔真落單。 |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` 跑主迴圈。

## 範例網格

EURUSD，中心 1.2000，步距 20 pips，上 3 層／下 3 層（hedging）：

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

1.2020 嘅 BUY 觸發並喺 TP（1.2040）平倉後，會喺 1.2020 再掛新 `BUY_STOP`。

## 點跑

```bash
cd examples
python main.py grid          # 或者：gridtrading，或者選單 [13]
```

## 最簡用法

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType 喺協調器模組（13_grid_trader.py）

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = GridTradingOrchestrator(
        service, sugar,
        grid_type=GridType.HEDGING,
        grid_step_pips=20.0,
        levels_above=3,
        levels_below=3,
        volume_per_level=0.01,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## 用到嘅 API 方法

- **MT5Service：** `stream_opened_tickets()`（核心輪詢）、`place_order()`、`close_order()`、`get_symbol_tick()`。
- **MT5Sugar：** `get_symbol_info()`、`get_balance()`、`get_price_info()`。

## 備註

- **區間市**最啱；強單邊趨勢會不停喺錯邊觸發 stop（改用 `DIRECTIONAL`）。
- 用 `TMT5_ORDER_TYPE_BUY_STOP`／`TMT5_ORDER_TYPE_SELL_STOP` 同 `OrderSendRequest`；pending 掛單經 `close_order()` 取消。
- Ticket 追蹤係**輪詢**（`stream_opened_tickets()`），唔係事件式 `stream_trade_updates()`。
- 優雅收工會取消網格建立嘅所有 pending 掛單。

## 另見

- [策略 — 總覽](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC 串流](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)