# 投资组合再平衡编排器

> 将包含多个交易品种的投资组合维持在目标权重。根据账户净值计算头寸规模，监控各交易品种的占比，并在配置比例偏离超过阈值时通过交易进行调整。

!!! warning "仅供演示，不可直接用于生产环境"
    此编排器展示了策略思路及相关 API 调用。实际部署还需要完善的头寸规模控制、滑点处理、日志记录、监控和充分测试。请**仅在模拟账户**上运行。

→ 源码：[`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## 功能

维持多个交易品种的目标配置比例（例如 EURUSD 40% / GBPUSD 30% / USDJPY 30%）。根据当前净值计算每个目标对应的交易量，开立头寸后持续监控各交易品种在账户净值中的占比。当某个交易品种的配置比例偏离超过 `rebalance_threshold` 时，通过交易将比例调整回目标值。

## 工作方式

1. 读取账户净值，并根据目标百分比计算各交易品种的交易量。
   （例如：净值为 $9,600 时，EURUSD 配置 40% ≈ 0.64 lot，GBPUSD 配置 30% ≈ 0.48 lot。）
2. 开立投资组合头寸（每个目标对应一个头寸）。
3. 通过 `stream_position_profits()` 跟踪 P&L，并重新计算各 交易品种当前的配置比例。
4. 任一交易品种的偏差超过 `rebalance_threshold` 时，启动再平衡：减少配置过高的 交易品种，增加配置不足的 交易品种。
5. 按 `duration_minutes` 指定的时长运行，退出时平掉投资组合中的所有头寸。

## 参数

| 参数 | 类型 | 默认值 | 含义 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | 用于 streaming 和获取报价。 |
| `sugar` | `MT5Sugar` | — | 用于获取账户信息、头寸、交易品种 信息，以及开仓和平仓。 |
| `targets` | `list[PortfolioTarget]` | — | 目标配置（见下文）。 |
| `rebalance_threshold` | `float` | `5.0` | 触发再平衡的最小偏差百分比。 |
| `check_interval_ms` | `int` | `5000` | 重新检查配置比例的间隔，单位为 ms。 |
| `dry_run` | `bool` | `False` | 只记录再平衡操作，不实际执行。 |

`PortfolioTarget` 字段：`symbol: str`、`target_percent: float`（0–100）、`direction: str`（`"BUY"` 或 `"SELL"`）。

调用 `await start(duration_minutes=3.0, cancellation_event=None)` 可启动循环。

## 场景示例

目标配置为 EURUSD 40% / GBPUSD 30% / USDJPY 30%。价格变动后，EURUSD 占比升至 50%（+10%），GBPUSD 和 USDJPY 各降至 25%（−5%）。触发再平衡 → 减少 EURUSD，增加 GBPUSD 和 USDJPY → 恢复为 40/30/30。

## 运行

```bash
cd examples
python main.py rebalancer    # 或：portfolio，或在菜单中选择 [15]
```

## 最简用法

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget 位于 编排器模块（15_portfolio_rebalancer.py）

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    targets = [
        PortfolioTarget("EURUSD", 40.0, "BUY"),
        PortfolioTarget("GBPUSD", 30.0, "BUY"),
        PortfolioTarget("USDJPY", 30.0, "BUY"),
    ]
    orch = PortfolioRebalancerOrchestrator(
        service, sugar,
        targets=targets,
        rebalance_threshold=5.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## 使用的 API 方法

- **MT5Service：**`stream_position_profits()`、`get_symbol_tick()`、`close_order()`（通过 `OrderCloseRequest` 平仓）。
- **MT5Sugar：**`get_account_info()`、`get_open_positions()`、`buy_market()` / `sell_market()`。

## 说明

- 交易量根据账户净值和目标百分比计算，因此演示头寸可能较大（通常每个为 0.5–1.0 lot）；同时设有 5.0 lots 的安全上限。
- 此演示**可在模拟账户上运行**：使用简单的保证金估算（约 $6,000/lot），不调用 `order_check()` / `order_calc_margin()`。
- 运行结束时会自动平掉投资组合中的所有头寸。

## 另请参阅

- [Strategies — 总览](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
