# 部位加碼協調器（Position Scaler Orchestrator）

> 在預先定義的價位對既有部位加碼 volume — 可對獲利單進行**金字塔式加碼**，或對虧損單進行**攤平** — 同時遵守硬性的總量上限。

!!! warning "僅供示範 — 非正式環境可用"
    此協調器展示策略構想與其背後的 API 呼叫。真正的部署需要妥善的部位大小控制、滑價控制、記錄、監控與大量測試。請**僅**在**模擬帳戶**上執行。

→ 原始碼：[`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## 它做什麼

分步對單一基礎部位加碼。每當價格到達下一個設定的價位時，便加入一份 volume，並記錄該價位已觸發（如此便不會在同一價位重複加碼）。總曝險始終受 `max_total_volume` 約束。

## 運作方式

1. 挑選一個基礎部位（若未傳入則開立測試部位），並透過 `stream_position_profits()` 串流其 P&L。
2. 在每次更新時，依設定的 `scale_levels_pips` 以 pips 衡量獲利/虧損。
3. 當到達某個價位時，加入基礎 volume 的 `scale_volume_percent` — 只要新的總量保持在 `max_total_volume` 之下且保證金允許。
4. 每個價位觸發**一次**。即時進度條與定期狀態會顯示總 volume 與加碼次數。

### 兩種模式

- **金字塔式（Pyramiding）**（順勢）：在 `+30/+60/+90` pips 對**獲利**部位加碼。風險較低，需要真正的趨勢。
- **攤平（Averaging）**（均值回歸）：在 `−30/−60/−90` pips 對**虧損**部位加碼。風險較高 — 請採用嚴格限額。

## 參數

| 參數 | 型別 | 預設 | 意義 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | 串流、報價、帳戶摘要。 |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`、保證金與商品輔助函式、`close_position`。 |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` 或 `AVERAGING`。 |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | 加碼 volume 的 pip 價位。 |
| `scale_volume_percent` | `float` | `50.0` | 每個價位加入的基礎 volume 百分比。 |
| `max_total_volume` | `float` | `0.50` | 合計 volume 的硬性上限（lots）。 |
| `update_interval_ms` | `int` | `1000` | 部位串流間隔（ms）。 |
| `dry_run` | `bool` | `False` | 模擬加碼而不執行。 |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` 執行該迴圈。若省略 `base_ticket`，示範會開立自己的測試部位。

## 範例情境（金字塔式）

在 1.2000 BUY EURUSD，基礎 volume `0.10`，價位 `+30/+60/+90`，每個價位加 50%（`0.05`），上限 `0.30`：

- 價格 → 1.2030（+30p）→ 加 0.05 → 總計 0.15
- 價格 → 1.2060（+60p）→ 加 0.05 → 總計 0.20
- 價格 → 1.2090（+90p）→ 加 0.05 → 總計 0.25

## 執行它

```bash
cd examples
python main.py scaler        # 或：positionscaler，或選單項目 [12]
```

## 最簡用法

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType 位於協調器模組（12_position_scaler.py）中

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = PositionScalerOrchestrator(
        service, sugar,
        scale_type=ScaleType.PYRAMIDING,
        scale_levels_pips=[30.0, 60.0, 90.0],
        scale_volume_percent=50.0,
        max_total_volume=0.30,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## 使用到的 API 方法

- **MT5Service：** `stream_position_profits()`（核心）、`get_opened_orders()`、`get_symbol_tick()`、`get_account_summary()`。
- **MT5Sugar：** `buy_market()` / `sell_market()`、`calculate_required_margin()`、`get_account_info()`、`get_symbol_info()`、`close_position()`。

## 注意事項

- 始終遵守 `max_total_volume`，並在加碼前檢查可用保證金。
- **攤平**是對虧損單加碼 — 這是風險較高的模式；請將 `max_total_volume` 設得緊一些。
- 此示範開立 2 個小額測試部位，以第一個作為基礎、第二個作為備用，並在退出時**只**平掉它自己的測試部位。

## 另請參閱

- [策略 — 總覽](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
