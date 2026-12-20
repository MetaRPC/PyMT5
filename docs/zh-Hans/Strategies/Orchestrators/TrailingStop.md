# 移动止损编排器

> 自动跟踪止损并智能平仓。该策略会开立测试头寸、实时监控，并随着价格变化收紧 stop-loss 以锁定盈利；如果头寸停滞或亏损，则会平仓。

!!! warning "仅供演示，不可直接用于生产环境"
    此编排器展示了策略思路及相关 API 调用。实际部署还需要完善的头寸规模控制、滑点处理、日志记录、监控和充分测试。请**仅在模拟账户**上运行。

→ 源码：[`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## 功能

当头寸盈利时，让保护性 stop-loss 随价格移动。价格反转时，这样可以保住大部分利润，避免盈利全部回吐。此外，策略还设有两个安全退出条件：最大亏损限制，以及“等待过久仍未达到预期”的超时限制。

它**只管理自己开立的头寸**（通过 ticket 跟踪），不会影响账户中的其他头寸。

## 工作方式

1. 自动开立 2 个测试头寸（BUY 和 SELL 各一个，每个 `0.01` lot）。
2. 每秒通过 `stream_position_profits()` 获取这些头寸的实时 P&L。
3. **自动平仓检查**（每次更新时执行）：
   - 亏损超过 `max_loss_pips` → 立即平仓；
   - 在 `max_wait_minutes` 内盈利仍未达到 `activation_profit_pips` → 平仓。
4. **激活移动止损**（盈利 ≥ `activation_profit_pips`）：
   - 止损开始保持在当前价格后方 `trail_distance_pips` 的位置；
   - 止损只会向有利方向移动，不会放宽。
5. 每 30 秒打印一次详细状态和倒计时。
6. 运行 `duration_minutes` 指定的时长后，打印 P&L 汇总。

## 参数

| 参数 | 类型 | 默认值 | 含义 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | 用于 streaming、获取报价和调用 `modify_order` 的类型化 facade。 |
| `sugar` | `MT5Sugar` | — | 高层辅助方法（`buy_market`、`close_position`、`get_symbol_info`）。 |
| `trail_distance_pips` | `float` | `20.0` | 移动止损激活后，价格与止损之间保持的距离。 |
| `activation_profit_pips` | `float` | `30.0` | 激活移动止损所需的最低盈利。 |
| `update_interval_ms` | `int` | `1000` | 头寸 stream 的更新间隔，单位为 ms。 |
| `symbols` | `list \| None` | `None` | 仅管理这些交易品种（`None` = 全部）。 |
| `dry_run` | `bool` | `False` | 只记录计划执行的操作，不修改订单。 |
| `max_wait_minutes` | `float` | `2.0` | 在此时间内移动止损仍未激活时自动平仓。 |
| `max_loss_pips` | `float` | `50.0` | 亏损超过此值时自动平仓。 |
| `managed_tickets` | `list \| None` | `None` | 只管理这些 ticket（`None` = 所有头寸）。 |

调用 `await start(duration_minutes=3.0, cancellation_event=None)` 可启动循环。

## 场景示例

在 1.2000 买入 EURUSD：移动距离 20 pips，激活盈利 30 pips，最大亏损 50 pips，最长等待 2 分钟。

- **盈利：**价格升至 1.2040（+40p），移动止损激活并设为 1.2020。价格升至 1.2060（+60p），止损移至 1.2040。价格回落至 1.2038 → 触发 1.2040 的止损，**锁定 +40 pips**。
- **未激活：**价格在 2 分钟内上下波动 ±10p，始终未达到 +30p → 在盈亏平衡附近自动平仓。
- **大幅亏损：**价格跌至 1.1950（−50p）→ 达到亏损上限，自动平仓。

## 运行

```bash
cd examples
python main.py trailing      # 或：trailingstop，或在菜单中选择 [11]
```

## 最简用法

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

## 使用的 API 方法

- **MT5Service：**`stream_position_profits()`（核心方法）、`get_opened_orders()`、`modify_order()`、`get_symbol_tick()`。
- **MT5Sugar：**`buy_market()`、`sell_market()`、`close_position()`、`get_symbol_info()`。

## 说明

- 止损**只向有利方向移动**，以锁定利润，不会扩大风险。
- pip 大小根据 交易品种 确定：对于 3 位或 5 位报价的 交易品种，1 pip = 10 points。
- 每秒更新一次 stream，以降低延迟；按 `Ctrl+C` 会通过 cancellation event 优雅退出。
- 设置 `dry_run=True` 后，策略会记录每项计划执行的修改或平仓操作，但不会操作账户；可用此模式安全观察策略逻辑。

## 另请参阅

- [Strategies — 总览](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
