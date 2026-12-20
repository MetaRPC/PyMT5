# 追蹤停損協調器（Trailing Stop Orchestrator）

> 自動追蹤 SL 管理，帶智能自動平倉。開測試倉、即時監察，將 SL 移近價格鎖定盈利 — 同時砍掉停滯或蝕緊嘅倉。

!!! warning "淨係示範 — 唔係正式環境用"
    呢個協調器展示策略意念同背後嘅 API 呼叫。真正部署要有妥當倉位大小、滑價控制、日誌、監控同大量測試。**淨係**喺**模擬帳戶**跑。

→ 原始碼：[`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## 做咩

令保護性 SL 跟喺盈利倉後面；價格一反轉，你可以留住大部分盈利，而唔係全部吐返。佢仲強制兩條安全出場：硬性蝕損上限，同「限期內搞唔掂」嘅 timeout。

佢**淨係**管理自己開嘅倉（用 ticket 追蹤），帳戶其他倉唔會郁。

## 點運作

1. 自動開 2 個測試倉（BUY + SELL，各 `0.01` lot）。
2. 經 `stream_position_profits()` 每秒串流即時 P&L。
3. **自動平倉檢查**（每次更新）：
   - 蝕損超過 `max_loss_pips` → 即刻平倉；
   - 喺 `max_wait_minutes` 內盈利未到 `activation_profit_pips` → 平倉。
4. **追蹤啟動**（盈利 ≥ `activation_profit_pips`）：
   - SL 開始喺價格後面 `trail_distance_pips` 跟住走；
   - SL 只會向有利方向移（永遠唔會放鬆）。
5. 每 30 秒印詳細狀態同倒數計時。
6. 跑 `duration_minutes`，之後印總 P&L 摘要。

## 參數

| 參數 | 型別 | 預設 | 意思 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | 串流、報價同 `modify_order` 用嘅有型別 facade。 |
| `sugar` | `MT5Sugar` | — | 高層 helper（`buy_market`、`close_position`、`get_symbol_info`）。 |
| `trail_distance_pips` | `float` | `20.0` | 追蹤啟動後價格同 SL 之間保持嘅距離。 |
| `activation_profit_pips` | `float` | `30.0` | 追蹤開啟前最少要幾多盈利。 |
| `update_interval_ms` | `int` | `1000` | 倉位串流回報頻率（ms）。 |
| `symbols` | `list \| None` | `None` | 只處理呢啲商品（`None` = 全部）。 |
| `dry_run` | `bool` | `False` | 記低打算做嘅動作，唔改訂單。 |
| `max_wait_minutes` | `float` | `2.0` | 若呢段時間內追蹤從未啟動就自動平倉。 |
| `max_loss_pips` | `float` | `50.0` | 蝕損超過就自動平倉。 |
| `managed_tickets` | `list \| None` | `None` | 只管理呢啲 ticket（`None` = 每個倉）。 |

`await start(duration_minutes=3.0, cancellation_event=None)` 跑主迴圈。

## 範例情境

喺 1.2000 BUY EURUSD — 追蹤 20 pips、啟動 30 pips、最大蝕損 50 pips、最長等 2 分鐘。

- **盈利：** 價去 1.2040（+40p）啟動追蹤，SL 設喺 1.2020。價去 1.2060（+60p），SL → 1.2040。價反落 1.2038 → SL 1.2040 觸發 = **鎖咗 +40 pips**。
- **未啟動：** 價來回 ±10p 兩分鐘（未到 +30p）→ 大約平手自動平倉。
- **大蝕：** 價跌到 1.1950（−50p）→ 觸蝕損上限自動平倉。

## 點跑

```bash
cd examples
python main.py trailing      # 或者：trailingstop，或者選單 [11]
```

## 最簡用法

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = TrailingStopOrchestrator(
        service, sugar,
        trail_distance_pips=20.0,
        activation_profit_pips=30.0,
        max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## 用到嘅 API 方法

- **MT5Service：** `stream_position_profits()`（核心）、`get_opened_orders()`、`modify_order()`、`get_symbol_tick()`。
- **MT5Sugar：** `buy_market()`、`sell_market()`、`close_position()`、`get_symbol_info()`。

## 備註

- SL **淨係**向有利方向移 — 鎖盈利，唔會放大風險。
- 每隻商品會計 pip：3／5 位數商品上 1 pip = 10 points。
- 串流（1 秒）保持低延遲；`Ctrl+C` 經取消事件優雅收工。
- `dry_run=True` 會記低每次打算 modify／平倉，唔郁帳戶 — 安全睇邏輯用。

## 另見

- [策略 — 總覽](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC 串流](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)