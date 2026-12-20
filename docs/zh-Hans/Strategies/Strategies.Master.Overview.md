# Strategies — 总览

> 一页快速了解：PyMT5 SDK 附带哪些 编排器、如何选择和运行，以及各策略说明文档的链接。

---

!!! warning "仅用于学习和演示"
    这里的每个 编排器都是**演示示例**，用于展示 PyMT5 API，并作为编写自定义策略的模板。它们**并非可直接用于生产环境的交易系统**：市场分析经过简化，风险控制较少，执行逻辑也比较基础（未处理滑点，也不会检测不利市场状况）。

    **请只使用模拟账户。**在进行任何实盘操作前，请先理解每一行代码，完成回测，并在模拟账户上进行充分的前向测试；还要加入完善的风险管理和监控/告警。交易有较大亏损风险，所有交易决策均由你自行负责。

---

## 编排器列表

这五个编排器都位于 [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators)，可通过交互菜单（`examples/main.py`）运行。

| # | 策略 | 功能 | 适用场景 | 运行命令 |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | 跟随盈利方向移动 stop-loss；交易停滞或亏损时自动平仓。 | 让利润继续增长，同时控制风险 | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | 在指定价位增加交易量，以金字塔加仓或摊平方式操作，并限制总交易量。 | 随行情逐步扩大头寸 | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | 使用挂单网格，订单成交后重新布置相应价位。 | 盘整或震荡行情 | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | 账户级风险守护程序；触及限制时平掉所有头寸。 | 保护账户 | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | 将多个交易品种的配置比例维持在目标权重。 | 持有多个交易品种的投资组合 | `python main.py rebalancer` |

## 按目标选择

- **保护一笔正在盈利的头寸** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **逐步扩大头寸** → [Position Scaler](Orchestrators/PositionScaler.md)
- **自动交易横盘区间** → [Grid Trader](Orchestrators/GridTrader.md)
- **执行账户级风险限制** → [Risk Manager](Orchestrators/RiskManager.md)
- **按固定权重持有多个交易品种** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## 编排器在 SDK 中的位置

编排器位于三层 API 之上。它们是普通的 Python 类，用于调用 `MT5Service` 和 `MT5Sugar`：

```
编排器（examples/4_orchestrators/）
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  异步循环，通过 stream 监控头寸 P&L，作出决策并执行交易
        ▼
MT5Sugar      高层辅助方法（buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    类型化 facade  (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    底层 gRPC
```

每个编排器都使用 **async**，通过流式方法（大多为 `stream_position_profits()`）监控头寸；收到 `Ctrl+C` 时会通过 cancellation event 优雅退出。关于数据流模型，请参阅 [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md)。

## 常见运行方式

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) 连接
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) 配置并运行 编排器
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) 断开连接
    await account.disconnect()

asyncio.run(main())
```

最快的试用方式是通过菜单启动：

```bash
cd examples
python main.py              # 打开交互菜单
python main.py trailing     # 或直接运行：trailing / scaler / grid / risk / rebalancer
```

## 各策略的共同特性

- **适合模拟账户：**每个演示都会开立少量测试头寸，退出时**只平掉自己开立的头寸**。
- **pip 与 point：**pip 大小根据 交易品种 确定（对于 3 位或 5 位报价的 交易品种，1 pip = 10 points）。
- **Dry run：**大多数 编排器支持 `dry_run=True`，只记录计划执行的交易，不会操作账户。
- **优雅停止：**按 `Ctrl+C` 会取消 stream，并清理挂单和头寸。

---

## 相关文档

- [MT5Account — 总览](../MT5Account/MT5Account.Master.Overview.md) — 底层 gRPC API。
- [MT5Service](../MT5Service/MT5Service.Overview.md) — 类型化封装方法。
- [MT5Sugar — 总览](../MT5Sugar/MT5Sugar.Master.Overview.md) — 高层辅助方法。
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — 订阅和取消订阅。
- [Sync 与 Async](../All_Guides/SYNC_VS_ASYNC.md) — async 使用模式。
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — 编写自定义策略。

## 快速跳转

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
