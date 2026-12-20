# 网格交易编排器

> 在当前价格上下按固定间距布置一组挂单。每当某个订单触发并平仓后，都会在对应价位重新补单，使网格在整个运行期间保持完整。

!!! warning "仅供演示，不可直接用于生产环境"
    此编排器展示了策略思路及相关 API 调用。实际部署还需要完善的头寸规模控制、滑点处理、日志记录、监控和充分测试。请**仅在模拟账户**上运行。

→ 源码：[`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## 功能

以中心价格为基准，按固定 pip 间距在上下方布置挂单，并将每个订单的 take-profit 设在下一个网格价位。当订单触发并在 TP 价位平仓后，策略会在原价位重新挂单，让网格持续运作。这种方式适用于横盘和震荡行情。

## 工作方式

1. 读取当前价格，并以此为中心计算网格价位。
2. 布置挂单；对双向网格，在上方放置 `BUY_STOP`，下方放置 `SELL_STOP`。
3. 通过 `stream_opened_tickets()` 轮询订单和头寸的 ticket。
4. 某个价位的订单触发并在 TP 平仓后，在该价位重新挂单。
5. 按 `duration_minutes` 指定的时长维持网格，停止时取消所有挂单。

### 两种模式

- **双向网格：**上方放置 `BUY_STOP`，下方放置 `SELL_STOP`，从两个方向的价格波动中获利。
- **单向网格：**只放置 `BUY_STOP` 或 `SELL_STOP`，跟随明确趋势，交易活动较少。

## 参数

| 参数 | 类型 | 默认值 | 含义 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | 用于下单、获取 ticket stream 和报价。 |
| `sugar` | `MT5Sugar` | — | 使用 `get_symbol_info()` 获取 point 和 digits。 |
| `grid_type` | `GridType` | `HEDGING` | 可选 `HEDGING` 或 `DIRECTIONAL`。 |
| `grid_step_pips` | `float` | `20.0` | 网格价位之间的距离。 |
| `levels_above` | `int` | `3` | 中心价位上方的层数。 |
| `levels_below` | `int` | `3` | 中心价位下方的层数。 |
| `volume_per_level` | `float` | `0.01` | 每个订单的交易量。 |
| `take_profit_pips` | `float \| None` | `None` | TP 距离（`None` → 使用 `grid_step_pips`）。 |
| `update_interval_ms` | `int` | `1000` | 轮询间隔，单位为 ms。 |
| `dry_run` | `bool` | `False` | 仅模拟，不提交真实订单。 |

调用 `await start(symbol, duration_minutes=3.0, cancellation_event=None)` 可启动循环。

## 网格示例

EURUSD，中心价 1.2000，间距 20 pips，上方和下方各 3 层（双向网格）：

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

价格到达 1.2020 并触发 BUY 订单后，若该订单在 TP 价位 1.2040 平仓，策略就会在 1.2020 重新放置 `BUY_STOP`。

## 运行

```bash
cd examples
python main.py grid          # 或：gridtrading，或在菜单中选择 [13]
```

## 最简用法

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType 位于 编排器模块（13_grid_trader.py）

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = GridTradingOrchestrator(
        service, sugar,
        grid_type=GridType.HEDGING,
        grid_step_pips=20.0,
        levels_above=3,
        levels_below=3,
        volume_per_level=0.01,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## 使用的 API 方法

- **MT5Service：**`stream_opened_tickets()`（核心轮询方法）、`place_order()`、`close_order()`、`get_symbol_tick()`。
- **MT5Sugar：**`get_symbol_info()`、`get_balance()`、`get_price_info()`。

## 说明

- 最适合**横盘行情**；如果出现强劲的单边趋势，价格可能不断触及不利方向的止损（此时应改用 `DIRECTIONAL`）。
- 使用 `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` 和 `OrderSendRequest` 下单；通过 `close_order()` 取消挂单。
- ticket 通过轮询跟踪（`stream_opened_tickets()`），而不是使用基于事件的 `stream_trade_updates()`。
- 优雅退出时会取消网格创建的所有挂单。

## 另请参阅

- [Strategies — 总览](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
