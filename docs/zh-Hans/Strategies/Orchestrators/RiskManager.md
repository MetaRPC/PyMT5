# 风险管理编排器

> 实时账户守护程序：持续监控账户状况，一旦任何风险限制被突破，就会**平掉所有头寸**。监控项目包括回撤、每日亏损、保证金水平和头寸数量。

!!! warning "仅供演示，不可直接用于生产环境"
    此编排器展示了策略思路及相关 API 调用。实际部署还需要完善的风险管理、错误处理、日志记录、监控和充分测试。请**仅在模拟账户**上运行。

→ 源码：[`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## 功能

记录初始余额，然后实时监控**所有**未平仓头寸。只要超过任一已配置的阈值，就会立即平掉所有头寸，以避免回撤持续扩大、触发追加保证金通知或过度使用杠杆。与其他编排器不同，它监控的是整个账户，而不是某个单独策略。

## 工作方式

1. 演示程序开立 2 个测试头寸（BUY 和 SELL 各一个，每个 `0.01` lot）。
2. 记录账户初始余额。
3. 通过 `stream_position_profits()` 跟踪所有头寸的 P&L。
4. 每隔约 10 秒打印当前回撤、每日 P&L 百分比、保证金水平、未平仓头寸数量和 P&L 总额。
5. **自动保护**——任一限制被突破时，平掉所有头寸：
   - 回撤 > `max_drawdown_percent`；
   - 每日亏损 > `max_daily_loss_percent`；
   - 保证金水平 < `min_margin_level`；
   - 未平仓头寸数量 > `max_positions`。
6. 记录每次违规和每次平仓，最后打印风险报告。退出时会清理测试头寸。

## 参数

构造函数接受 `service` 和可选的 `RiskLimits`：

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

`RiskLimits` 的字段：

| 字段 | 类型 | 默认值 | 含义 |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | 净值相对于初始余额下跌达到该百分比时，平掉所有头寸。 |
| `max_daily_loss_percent` | `float` | `5.0` | 当日亏损超过该百分比时，平掉所有头寸。 |
| `min_margin_level` | `float` | `150.0` | 保证金水平低于该百分比时，平掉所有头寸。 |
| `max_positions` | `int` | `10` | 未平仓头寸数量超过此值时，平掉所有头寸。 |
| `max_risk_per_trade_percent` | `float` | `2.0` | 为未来的逐笔交易规模计算预留。 |

调用 `await start(duration_minutes=3.0)` 可启动监控。（菜单项会调用模块中的 `run_risk_manager_example()` 封装函数。）

## 场景示例

- **回撤：**初始余额 $10,000，限制为 10%。净值降至 $8,900（−11%）→ 平掉全部 3 个头寸。
- **每日亏损：**限制为 5%（$500）。当日亏损达到 $550（−5.5%）→ 平掉所有头寸。
- **防止 追加保证金通知：**保证金水平为 140%，低于 150% → 平仓以释放可用保证金。
- **头寸数量限制：**当前有 12 个未平仓头寸，超过上限 10 个 → 平掉所有头寸。

## 运行

```bash
cd examples
python main.py risk          # 或：riskmanager，或在菜单中选择 [14]
```

## 最简用法

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits 位于 编排器模块（14_risk_manager.py）

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # 留出更大空间
        max_daily_loss_percent=3.0,  # 收紧每日亏损限制
        min_margin_level=200.0,      # 保持更高的保证金缓冲
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## 使用的 API 方法

- **MT5Service：**`stream_position_profits()`（核心方法）、`get_opened_orders()`、`get_account_summary()`、`close_order()`（触发限制时通过 `OrderCloseRequest` 批量平仓）。
- **MT5Sugar：**`buy_market()` / `sell_market()`——只由演示辅助程序调用，用于开立测试头寸（编排器本身只接收 `service`）。

## 说明

- 这是账户级保护机制，会作用于**所有**未平仓头寸，而不只是它自己开立的头寸（演示退出时清理自有测试交易除外）。
- 每次收到 stream 更新都会检查阈值，因此超过限制后几乎会立即触发平仓。
- 可以在自己的运行程序中将它与其他编排器 配合使用，为策略增加一道保护。

## 另请参阅

- [Strategies — 总览](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
