# 風險管理協調器（Risk Manager Orchestrator）

> 即時帳戶守門員：監察帳戶健康，一旦任何風險限額被突破就**平晒所有倉** — 回撤、單日蝕損、保證金水平或倉位數量。

!!! warning "淨係示範 — 唔係正式環境用"
    呢個協調器展示策略意念同背後嘅 API 呼叫。真正部署要有完整風險管理、錯誤處理、日誌、監控同大量測試。**淨係**喺**模擬帳戶**跑。

→ 原始碼：[`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## 做咩

記低起始餘額，之後**即時**監察**所有**未平倉。任何設定門檻一過線，就一次過平晒所有倉，防止回撤失控、追孖 call 同過度槓桿。同其他協調器唔同，佢係全帳戶視角，唔係只管單一策略。

## 點運作

1. 開 2 個測試倉（BUY + SELL，各 `0.01` lot）俾示範用。
2. 記錄帳戶初始餘額。
3. 經 `stream_position_profits()` 串流所有倉嘅 P&L。
4. 大約每 10 秒印：現時回撤、單日 P&L %、保證金水平、未平倉數、總 P&L。
5. **自動保護** — 任何限額穿就平晒：
   - 回撤 > `max_drawdown_percent`；
   - 單日蝕損 > `max_daily_loss_percent`；
   - 保證金水平 < `min_margin_level`；
   - 未平倉數 > `max_positions`。
6. 記低每次違規同平倉，最後印風險報告。退出時清理測試倉。

## 參數

建構子接受 `service` 同可選 `RiskLimits`：

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

`RiskLimits` 欄位：

| 欄位 | 型別 | 預設 | 意思 |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | 淨值由起始餘額跌咁多就平晒。 |
| `max_daily_loss_percent` | `float` | `5.0` | 今日蝕損超過就平晒。 |
| `min_margin_level` | `float` | `150.0` | 保證金水平低過就平晒（%）。 |
| `max_positions` | `int` | `10` | 未平倉超過就平晒。 |
| `max_risk_per_trade_percent` | `float` | `2.0` | 留俾日後每筆交易 sizing。 |

`await start(duration_minutes=3.0)` 跑監察。（選單入口會叫模組嘅 `run_risk_manager_example()` 包裝。）

## 範例情境

- **回撤：** 起始 $10,000，上限 10%。淨值 → $8,900（−11%）→ 平晒 3 張倉。
- **單日蝕損：** 上限 5%（$500）。今日 −$550（−5.5%）→ 平晒。
- **防追孖：** 保證金水平 140% < 150% → 平倉釋放保證金。
- **倉位上限：** 12 張未平 > 10 → 平晒。

## 點跑

```bash
cd examples
python main.py risk          # 或者：riskmanager，或者選單 [14]
```

## 最簡用法

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits 喺協調器模組（14_risk_manager.py）

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # 俾多啲空間
        max_daily_loss_percent=3.0,  # 單日上限更緊
        min_margin_level=200.0,      # 保證金緩衝更高
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## 用到嘅 API 方法

- **MT5Service：** `stream_position_profits()`（核心）、`get_opened_orders()`、`get_account_summary()`、`close_order()`（違規時批量平倉，經 `OrderCloseRequest`）。
- **MT5Sugar：** `buy_market()`／`sell_market()` — 只係示範 helper 開測試倉用（協調器本身只收 `service`）。

## 備註

- 全帳戶保護 — 對**每張**未平倉出手，唔淨係自己開嘅（示範收工只清理自己測試單除外）。
- 每次串流更新都會查門檻，一穿就幾乎即刻平倉。
- 可以喺你自己嘅 runner 同其他協調器一齊用，加多層安全網。

## 另見

- [策略 — 總覽](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)