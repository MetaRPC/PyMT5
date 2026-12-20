# 倉位加碼協調器（Position Scaler Orchestrator）

> 喺預設價位為現有倉加 volume — **金字塔**加贏緊嘅倉，或者**攤平**加蝕緊嘅倉 — 同時守死總手數上限。

!!! warning "淨係示範 — 唔係正式環境用"
    呢個協調器展示策略意念同背後嘅 API 呼叫。真正部署要有妥當倉位大小、滑價控制、日誌、監控同大量測試。**淨係**喺**模擬帳戶**跑。

→ 原始碼：[`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## 做咩

分段為一張底倉加碼。每次價去到下一個設定價位，就加一截 volume，並記低該價位已觸發（唔會同一價位加兩次）。總敞口永遠唔會超過 `max_total_volume`。

## 點運作

1. 揀一張底倉（冇傳入就自己開測試倉），經 `stream_position_profits()` 串流 P&L。
2. 每次更新按 `scale_levels_pips` 用 pips 量度盈虧。
3. 到價就加 `scale_volume_percent` 底倉比例 — 新總手數要低過 `max_total_volume` 同保證金夠先會落單。
4. 每個價位**只觸發一次**。即時進度條同定期狀態會顯示總手數同加碼次數。

### 兩種模式

- **Pyramiding**（跟趨勢）：喺 **盈利** 倉、`+30/+60/+90` pips 加碼。風險較低，需要真趨勢。
- **Averaging**（均值回歸）：喺 **蝕緊** 倉、`−30/−60/−90` pips 加碼。風險較高 — 限額要緊。

## 參數

| 參數 | 型別 | 預設 | 意思 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | 串流、報價、帳戶摘要。 |
| `sugar` | `MT5Sugar` | — | `buy_market`／`sell_market`、保證金同商品 helper、`close_position`。 |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` 或 `AVERAGING`。 |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | 加碼嘅 pip 價位。 |
| `scale_volume_percent` | `float` | `50.0` | 每個價位加邊個百分比底倉 volume。 |
| `max_total_volume` | `float` | `0.50` | 合計手數硬上限（lot）。 |
| `update_interval_ms` | `int` | `1000` | 倉位串流間隔（ms）。 |
| `dry_run` | `bool` | `False` | 模擬加碼，唔真落單。 |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` 跑主迴圈。冇 `base_ticket` 時示範會自己開測試倉。

## 範例情境（pyramiding）

喺 1.2000 BUY EURUSD，底倉 `0.10`，價位 `+30/+60/+90`，每級加 50%（`0.05`），上限 `0.30`：

- 價 → 1.2030（+30p）→ 加 0.05 → 總計 0.15
- 價 → 1.2060（+60p）→ 加 0.05 → 總計 0.20
- 價 → 1.2090（+90p）→ 加 0.05 → 總計 0.25

## 點跑

```bash
cd examples
python main.py scaler        # 或者：positionscaler，或者選單 [12]
```

## 最簡用法

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType 喺協調器模組（12_position_scaler.py）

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

## 用到嘅 API 方法

- **MT5Service：** `stream_position_profits()`（核心）、`get_opened_orders()`、`get_symbol_tick()`、`get_account_summary()`。
- **MT5Sugar：** `buy_market()`／`sell_market()`、`calculate_required_margin()`、`get_account_info()`、`get_symbol_info()`、`close_position()`。

## 備註

- 永遠守 `max_total_volume`，加碼前會查可用保證金。
- **Averaging** 係加蝕倉 — 風險較高；`max_total_volume` 要收緊。
- 示範開 2 個細測試倉，第一張做底倉、第二張備用，退出時**淨係**平自己開嘅測試倉。

## 另見

- [策略 — 總覽](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)