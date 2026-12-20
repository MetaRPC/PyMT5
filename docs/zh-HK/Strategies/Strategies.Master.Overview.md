# 策略 — 總覽

> 一頁快速 orient：PyMT5 SDK 附帶邊啲協調器、點樣揀、點樣跑，同埋通往每份策略規格嘅連結。

---

!!! warning "淨係供教學同示範用途"
    呢度每個協調器都係**示範範例**，用嚟展示 PyMT5 API，兼做你自己砌策略嘅範本。佢哋**唔係**可以上正式環境嘅交易系統：市場分析經過簡化、風險控制好少，執行邏輯亦只係基本（冇滑價處理、冇不利情況偵測）。

    **淨係用模擬帳戶。** 任何實盤之前：要理解每一行、做回測、喺模擬帳戶長時間 forward-test、加真正嘅風險管理，同埋監控／警示。交易有大幅虧損風險；你自己要為決定負責。

---

## 呢啲協調器

五個都喺 [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators)，可以經互動選單（`examples/main.py`）跑。

| # | 策略 | 做咩 | 最啱 | 執行 |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | 將 SL 跟喺贏緊嘅倉後面；自動平走停滯／蝕緊嘅倉。 | 安全咁俾盈利跑 | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | 喺各價位加 volume — 金字塔或攤平 — 受總手數上限約束。 | 順勢分批加碼 | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | 掛單網格，價位一成交就重新補單。 | 區間／震盪市 | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | 全帳戶守門員；限額一穿就平晒。 | 保護帳戶 | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | 將多商品配置維持喺目標權重。 | 多商品組合 | `python main.py rebalancer` |

## 按目標揀

- **保護一張未平、贏緊嘅倉** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **逐步砌大倉位** → [Position Scaler](Orchestrators/PositionScaler.md)
- **自動炒橫行區間** → [Grid Trader](Orchestrators/GridTrader.md)
- **執行帳戶層級風險限額** → [Risk Manager](Orchestrators/RiskManager.md)
- **用固定權重持有多隻商品** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## 協調器點樣坐喺 SDK 上面

協調器喺三層 API 之上 — 佢哋係驅動 `MT5Service` 同 `MT5Sugar` 嘅純 Python class：

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  非同步迴圈，串流倉位 P&L，做決定，落單
        ▼
MT5Sugar      高層 helper  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    有型別 facade        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    底層 gRPC
```

每個協調器都係**非同步**，大多經串流方法（多數係 `stream_position_profits()`）監察倉位，並經取消事件喺撳 `Ctrl+C` 時優雅收工。串流模型睇 [gRPC 串流](../All_Guides/GRPC_STREAM_MANAGEMENT.md)。

## 通用跑法

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) 連線
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) 設定 + 跑某個協調器
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) 斷線
    await account.disconnect()

asyncio.run(main())
```

試邊個都快 — 用選單：

```bash
cd examples
python main.py              # 互動選單
python main.py trailing     # 或者直接跑其中一個：trailing / scaler / grid / risk / rebalancer
```

## 共通行為

- **模擬安全：** 每個示範都會開自己細額測試倉，退出時**淨係**平走嗰啲倉。
- **pips vs points：** 每隻商品會計 pip 大細（3／5 位數商品上 1 pip = 10 points）。
- **Dry run：** 多數協調器接受 `dry_run=True`，只記低打算做嘅交易，唔郁帳戶。
- **優雅停止：** `Ctrl+C` 會取消串流並清理掛單／倉位。

---

## 相關文件

- [MT5Account — 總覽](../MT5Account/MT5Account.Master.Overview.md) — 底層 gRPC API。
- [MT5Service](../MT5Service/MT5Service.Overview.md) — 有型別包裝方法。
- [MT5Sugar — 總覽](../MT5Sugar/MT5Sugar.Master.Overview.md) — 高層 helper。
- [gRPC 串流](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — 訂閱同取消。
- [Sync vs Async](../All_Guides/SYNC_VS_ASYNC.md) — 非同步模式。
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — 寫你自己嘅策略。

## 快速跳轉

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)