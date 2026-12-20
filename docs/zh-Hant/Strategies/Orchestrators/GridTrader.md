# 網格交易協調器（Grid Trading Orchestrator）

> 在目前價格周圍以固定價格間距佈下一網的掛單 stop 單，然後在某價位的訂單觸發並平倉後重新補上該價位 — 使網格在整個執行期間保持完整。

!!! warning "僅供示範 — 非正式環境可用"
    此協調器展示策略構想與其背後的 API 呼叫。真正的部署需要妥善的部位大小控制、滑價控制、記錄、監控與大量測試。請**僅**在**模擬帳戶**上執行。

→ 原始碼：[`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## 它做什麼

在中心價格的上方與下方以固定的 pip 間距建立一網掛單，每筆都設有指向下一個價位的 take-profit。當觸發的訂單在其 TP 平倉時，它會在該價位重新下一筆新訂單，使網格持續運作 — 非常適合區間、震盪的市場。

## 運作方式

1. 讀取目前價格並計算其周圍的網格價位（中心）。
2. 下掛單 — 上方 `BUY_STOP`、下方 `SELL_STOP` 以構成對鎖網格。
3. 透過 `stream_opened_tickets()` 輪詢訂單/部位票號。
4. 當某價位的訂單觸發並以 TP 平倉時，在該價位下一筆新訂單。
5. 將結構維持 `duration_minutes`，然後在關閉時取消所有掛單。

### 兩種模式

- **對鎖（Hedging）**（雙向）：上方 `BUY_STOP` + 下方 `SELL_STOP` — 無論哪個方向的震盪都能獲利。
- **方向性（Directional）**（單向）：僅 `BUY_STOP` 或僅 `SELL_STOP` — 跟隨明確趨勢，活動較少。

## 參數

| 參數 | 型別 | 預設 | 意義 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | 下單、票號串流、報價。 |
| `sugar` | `MT5Sugar` | — | 以 `get_symbol_info()` 取得 point/digits。 |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` 或 `DIRECTIONAL`。 |
| `grid_step_pips` | `float` | `20.0` | 各價位之間的距離。 |
| `levels_above` | `int` | `3` | 中心上方的價位數。 |
| `levels_below` | `int` | `3` | 中心下方的價位數。 |
| `volume_per_level` | `float` | `0.01` | 每筆訂單的 volume。 |
| `take_profit_pips` | `float \| None` | `None` | TP 距離（`None` → 使用 `grid_step_pips`）。 |
| `update_interval_ms` | `int` | `1000` | 輪詢間隔（ms）。 |
| `dry_run` | `bool` | `False` | 模擬而不下真實訂單。 |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` 執行該迴圈。

## 範例網格

EURUSD，中心 1.2000，間距 20 pips，上方 3 個 / 下方 3 個（對鎖）：

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

當 1.2020 的 BUY 觸發並在其 TP（1.2040）平倉時，會在 1.2020 重新下一筆新的 `BUY_STOP`。

## 執行它

```bash
cd examples
python main.py grid          # 或：gridtrading，或選單項目 [13]
```

## 最簡用法

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType 位於協調器模組（13_grid_trader.py）中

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

## 使用到的 API 方法

- **MT5Service：** `stream_opened_tickets()`（核心，輪詢）、`place_order()`、`close_order()`、`get_symbol_tick()`。
- **MT5Sugar：** `get_symbol_info()`、`get_balance()`、`get_price_info()`。

## 注意事項

- 在**區間**市場中效果最佳；強烈的單向趨勢會不斷在錯誤的一側打到停損（此時請用 `DIRECTIONAL`）。
- 以 `OrderSendRequest` 搭配 `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP`；掛單透過 `close_order()` 取消。
- 票號追蹤採**輪詢式**（`stream_opened_tickets()`），而非事件式的 `stream_trade_updates()`。
- 優雅關閉會取消網格建立的每一筆掛單。

## 另請參閱

- [策略 — 總覽](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC 串流](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
