# 持仓加仓编排器

> 在预设价格位为现有头寸增加交易量——可以对盈利头寸进行**金字塔加仓**，也可以对亏损头寸进行**摊平加仓**；同时严格限制总交易量。

!!! warning "仅供演示，不可直接用于生产环境"
    此编排器展示了策略思路及相关 API 调用。实际部署还需要完善的头寸规模控制、滑点处理、日志记录、监控和充分测试。请**仅在模拟账户**上运行。

→ 源码：[`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## 功能

分阶段扩大单个基础头寸。每当价格到达下一个设定价位时，就增加一部分交易量，并记录该级别已触发，避免在同一级别重复加仓。总风险敞口始终不会超过 `max_total_volume`。

## 工作方式

1. 选择一个基础头寸（如果没有传入头寸，就开立测试头寸），并通过 `stream_position_profits()` 跟踪其 P&L。
2. 每次收到更新时，根据 `scale_levels_pips` 中设定的价位计算盈亏 pips。
3. 到达某个价位时，增加基础交易量的 `scale_volume_percent`；前提是增加后的总量不超过 `max_total_volume`，且保证金充足。
4. 每个价位只触发**一次**。实时进度条和定期状态信息会显示总交易量及加仓次数。

### 两种模式

- **金字塔加仓**（趋势跟随）：在盈利头寸达到 `+30/+60/+90` pips 时加仓。风险较低，但需要市场有明确趋势。
- **摊平加仓**（均值回归）：在亏损头寸达到 `−30/−60/−90` pips 时加仓。风险较高，请严格限制总交易量。

## 参数

| 参数 | 类型 | 默认值 | 含义 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | 用于 streaming、获取报价和账户摘要。 |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`、保证金和 交易品种 辅助方法、`close_position`。 |
| `scale_type` | `ScaleType` | `PYRAMIDING` | 可选 `PYRAMIDING` 或 `AVERAGING`。 |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | 触发加仓的 pip 价位。 |
| `scale_volume_percent` | `float` | `50.0` | 每个价位增加的交易量占基础交易量的百分比。 |
| `max_total_volume` | `float` | `0.50` | 总交易量上限，单位为 lots。 |
| `update_interval_ms` | `int` | `1000` | 头寸 stream 的更新间隔，单位为 ms。 |
| `dry_run` | `bool` | `False` | 模拟加仓，不实际执行。 |

调用 `await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` 可启动循环。如果省略 `base_ticket`，演示程序会自行开立测试头寸。

## 场景示例（金字塔加仓）

在 1.2000 买入 EURUSD，基础交易量为 `0.10`，价位为 `+30/+60/+90`，每级增加 50%（`0.05`），总量上限为 `0.30`：

- 价格升至 1.2030（+30p）→ 增加 0.05 → 总量 0.15
- 价格升至 1.2060（+60p）→ 增加 0.05 → 总量 0.20
- 价格升至 1.2090（+90p）→ 增加 0.05 → 总量 0.25

## 运行

```bash
cd examples
python main.py scaler        # 或：positionscaler，或在菜单中选择 [12]
```

## 最简用法

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType 位于 编排器模块（12_position_scaler.py）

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

## 使用的 API 方法

- **MT5Service：**`stream_position_profits()`（核心方法）、`get_opened_orders()`、`get_symbol_tick()`、`get_account_summary()`。
- **MT5Sugar：**`buy_market()` / `sell_market()`、`calculate_required_margin()`、`get_account_info()`、`get_symbol_info()`、`close_position()`。

## 说明

- 始终遵守 `max_total_volume` 限制，并在加仓前检查可用保证金。
- **摊平加仓**会继续加仓亏损头寸，风险较高；请将 `max_total_volume` 设得保守。
- 演示程序会开立 2 个小额测试头寸，以第一个作为基础头寸、第二个作为备用；退出时**只平掉自己开立的测试头寸**。

## 另请参阅

- [Strategies — 总览](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
