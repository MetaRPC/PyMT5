# 策略 — 總覽

> 一頁快速上手：PyMT5 SDK 隨附哪些協調器、如何選擇、如何執行，以及通往每份策略規格的連結。

---

!!! warning "僅供教學與示範用途"
    此處的每個協調器都是**示範範例**，用來展示 PyMT5 API，並作為你建立自有策略的範本。它們**並非**可用於正式環境的交易系統：市場分析經過簡化、風險控管極簡，且執行邏輯僅屬基本（無滑價處理、無不利條件偵測）。

    **僅使用模擬帳戶。** 在任何實盤操作之前：請理解每一行、進行回測、在模擬帳戶上長時間前向測試、加入真正的風險管理，並加入監控/警示。交易涉及重大虧損風險；你須對自己的決定負責。

---

## 這些協調器

全部五個都位於 [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators)，並從互動式選單（`examples/main.py`）執行。

| # | 策略 | 它做什麼 | 最適合 | 執行 |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | 將停損跟在獲利單後方；自動平倉停滯/虧損的交易。 | 讓獲利安全地奔跑 | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | 在各價位加碼 — 金字塔式或攤平 — 並受量上限約束。 | 順勢分批加碼 | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | 掛單網格，隨各價位成交而重新補單。 | 區間/震盪市場 | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | 全帳戶守門員；當限額被突破時平掉所有部位。 | 保護帳戶 | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | 將多商品配置維持在目標權重。 | 多商品投資組合 | `python main.py rebalancer` |

## 依目標挑選

- **保護一筆未平倉獲利單** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **逐步建立更大的部位** → [Position Scaler](Orchestrators/PositionScaler.md)
- **自動交易橫盤區間** → [Grid Trader](Orchestrators/GridTrader.md)
- **執行帳戶層級的風險限額** → [Risk Manager](Orchestrators/RiskManager.md)
- **以固定權重持有多個商品** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## 協調器如何融入 SDK

協調器位於三層 API 之上 — 它們是驅動 `MT5Service` 與 `MT5Sugar` 的純 Python 類別：

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  非同步迴圈，串流部位 P&L，決策，交易
        ▼
MT5Sugar      高階輔助函式  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    具型別的 facade        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    低階 gRPC
```

每個協調器都是**非同步**的，透過串流方法（大多是 `stream_position_profits()`）監控部位，並透過取消事件在 `Ctrl+C` 時優雅地關閉。串流模型請見 [gRPC 串流](../All_Guides/GRPC_STREAM_MANAGEMENT.md)。

## 通用執行模式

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

    # 2) 設定 + 執行某個協調器
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) 中斷連線
    await account.disconnect()

asyncio.run(main())
```

嘗試其中任何一個最快的方式就是選單：

```bash
cd examples
python main.py              # 互動式選單
python main.py trailing     # 或直接執行其中一個：trailing / scaler / grid / risk / rebalancer
```

## 共通行為

- **模擬安全：** 每個示範都會開立自己的小額測試部位，並在退出時**只**平掉那些部位。
- **pips vs points：** pip 大小依每個商品推算（在 3/5 位數商品上，1 pip = 10 points）。
- **Dry run：** 多數協調器接受 `dry_run=True`，以記錄預計的交易而不觸及帳戶。
- **優雅停止：** `Ctrl+C` 會取消串流並清理掛單/部位。

---

## 相關文件

- [MT5Account — 總覽](../MT5Account/MT5Account.Master.Overview.md) — 低階 gRPC API。
- [MT5Service](../MT5Service/MT5Service.Overview.md) — 具型別的包裝器方法。
- [MT5Sugar — 總覽](../MT5Sugar/MT5Sugar.Master.Overview.md) — 高階輔助函式。
- [gRPC 串流](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — 訂閱與取消。
- [Sync vs Async](../All_Guides/SYNC_VS_ASYNC.md) — 非同步模式。
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — 撰寫你自己的策略。

## 快速跳轉

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
