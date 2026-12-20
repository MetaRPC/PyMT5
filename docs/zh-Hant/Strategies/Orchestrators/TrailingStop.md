# 追蹤停損協調器（Trailing Stop Orchestrator）

> 具智慧自動平倉的自動化追蹤停損管理。它開立測試部位、即時監看，並將停損往價格方向移近以鎖定獲利 — 同時砍掉停滯或虧損的部位。

!!! warning "僅供示範 — 非正式環境可用"
    此協調器展示策略構想與其背後的 API 呼叫。真正的部署需要妥善的部位大小控制、滑價控制、記錄、監控與大量測試。請**僅**在**模擬帳戶**上執行。

→ 原始碼：[`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## 它做什麼

讓一個保護性停損跟在獲利部位後方，如此一旦價格反轉，你能保住大部分的獲利，而不是全數回吐。它也強制執行兩道安全出場：硬性虧損上限，以及「未能及時奏效」的逾時。

它**只**管理它自己開立的部位（以票號追蹤），因此不會動到你帳戶的其餘部分。

## 運作方式

1. 自動開立 2 個測試部位（BUY + SELL，各 `0.01` lot）。
2. 透過 `stream_position_profits()` 每秒串流它們的即時 P&L。
3. **自動平倉檢查**（每次更新）：
   - 虧損超過 `max_loss_pips` → 立即平倉；
   - 在 `max_wait_minutes` 內獲利未達 `activation_profit_pips` → 平倉。
4. **追蹤啟動**（獲利 ≥ `activation_profit_pips`）：
   - 停損開始以 `trail_distance_pips` 的距離跟隨價格；
   - 停損只會往有利的方向移動（永遠不會放寬）。
5. 每 30 秒印出含倒數計時器的詳細狀態。
6. 執行 `duration_minutes`，然後印出含總 P&L 的摘要。

## 參數

| 參數 | 型別 | 預設 | 意義 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | 用於串流、報價與 `modify_order` 的具型別 facade。 |
| `sugar` | `MT5Sugar` | — | 高階輔助函式（`buy_market`、`close_position`、`get_symbol_info`）。 |
| `trail_distance_pips` | `float` | `20.0` | 追蹤啟動後價格與停損之間保持的距離。 |
| `activation_profit_pips` | `float` | `30.0` | 追蹤開啟前的最小獲利。 |
| `update_interval_ms` | `int` | `1000` | 部位串流回報的頻率（ms）。 |
| `symbols` | `list \| None` | `None` | 限制於這些商品（`None` = 全部）。 |
| `dry_run` | `bool` | `False` | 記錄預計動作而不修改訂單。 |
| `max_wait_minutes` | `float` | `2.0` | 若追蹤在此時間內從未啟動則自動平倉。 |
| `max_loss_pips` | `float` | `50.0` | 一旦虧損超過此值則自動平倉。 |
| `managed_tickets` | `list \| None` | `None` | 只管理這些票號（`None` = 每個部位）。 |

`await start(duration_minutes=3.0, cancellation_event=None)` 執行該迴圈。

## 範例情境

在 1.2000 BUY EURUSD — 追蹤 20 pips、啟動 30 pips、最大虧損 50 pips、最長等待 2 分鐘。

- **獲利：** 價格 → 1.2040（+40p）啟動追蹤，SL 設為 1.2020。價格 → 1.2060（+60p），SL → 1.2040。價格反轉至 1.2038 → SL 在 1.2040 觸發 = **鎖定 +40 pips**。
- **未啟動：** 價格在 ±10p 之間震盪 2 分鐘（從未達到 +30p）→ 在接近損益兩平處自動平倉。
- **大額虧損：** 價格跌至 1.1950（−50p）→ 在虧損上限處自動平倉。

## 執行它

```bash
cd examples
python main.py trailing      # 或：trailingstop，或選單項目 [11]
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

## 使用到的 API 方法

- **MT5Service：** `stream_position_profits()`（核心）、`get_opened_orders()`、`modify_order()`、`get_symbol_tick()`。
- **MT5Sugar：** `buy_market()`、`sell_market()`、`close_position()`、`get_symbol_info()`。

## 注意事項

- **只**往有利的方向移動停損 — 它鎖定獲利，絕不擴大風險。
- Pip 大小依每個商品推算：在 3/5 位數商品上，1 pip = 10 points。
- 串流（1 秒）使延遲維持在低點；`Ctrl+C` 透過取消事件觸發優雅關閉。
- `dry_run=True` 會記錄每個預計的修改/平倉而不觸及帳戶 — 用它來安全地觀察邏輯。

## 另請參閱

- [策略 — 總覽](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC 串流](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
