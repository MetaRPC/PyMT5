# MT5Account - 总览

> 一页快速了解：各内容所在位置、如何选择合适的 API，以及本组文档中所有**概览**和**方法说明**的快速链接。

---

## 🚦 从这里开始 - 各部分概览

* **[1. 账户信息 - 概览](./1.%20Account_Information/Account_Information.Overview.md)**
  账户余额、净值、保证金和杠杆；可获取完整快照，也可单独读取属性。

* **[2. Symbol 信息 - 概览](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  报价、symbol 属性、交易规则和 Market Watch 管理。

* **[3. 头寸和订单 - 概览](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  未平仓头寸、挂单、历史成交记录和订单历史。

* **[4. 市场深度（DOM）- 概览](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Level II 报价、订单簿数据和市场深度订阅。

* **[5. 交易操作 - 概览](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  订单执行、头寸管理、保证金计算和交易校验。

* **[6. Streaming 方法 - 概览](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  实时 stream：ticks、交易事件、盈利更新和交易事务日志。

---

## 🧭 如何选择 API

| 如果你需要…… | 请查看…… | 常用方法 |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| 账户快照 | 账户信息 | `account_summary()`、`account_info_double()`、`account_info_integer()` |
| 报价和 symbol 属性 | Symbol 信息 | `symbol_info_tick()`、`symbol_info_double()`、`symbols_total()` |
| 当前头寸和订单 | 头寸和订单 | `positions_total()`、`opened_orders()`、`opened_orders_tickets()` |
| 历史交易 | 头寸和订单 | `order_history()`、`positions_history()` |
| 用于计算 P/L 的 tick 值 | 头寸和订单 | `tick_value_with_size()` |
| Level II / 订单簿 | 市场深度（DOM） | `market_book_add()`、`market_book_get()`、`market_book_release()` |
| 交易操作 | 交易操作 | `order_send()`、`order_modify()`、`order_close()` |
| 下单前计算 | 交易操作 | `order_calc_margin()`、`order_check()` |
| 实时更新 | Streaming 方法 | `on_symbol_tick()`、`on_trade()`、`on_position_profit()` |

---

## 🔌 使用方式（Python async/await）

所有方法都遵循 async 模式，底层通过 gRPC 通信：

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # 使用 create() 创建 MT5Account 实例——推荐方式
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # 连接到 MT5 终端
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # 调用 async 方法——推荐使用 account_summary()
        summary = await account.account_summary()
        print(f"余额：${summary.account_balance:.2f}")
        print(f"净值：${summary.account_equity:.2f}")

    finally:
        # 始终关闭连接
        await account.channel.close()

asyncio.run(main())
```

---

所有方法都遵循相同的调用方式：

* **Async/Await：**请求-响应方法是 `async` 方法，调用时使用 `await`。Streaming 方法返回 async generator，使用 `async for` 消费（不要使用 `await`）。
* **自动重连：**普通 RPC 调用使用 `execute_with_reconnect` wrapper；Streaming 方法使用 `execute_stream_with_reconnect`。
* **Protobuf 消息：**底层使用 protobuf 结构传递 Request/Response。
* **返回码：**交易操作会返回状态码（10009 = 成功）。
* **Streaming 方法：**使用 `async for` 接收实时数据流。

**时间戳：**Unix 时间戳（从 epoch 开始的秒数）或 `datetime` 对象。

**Streaming 方法：**返回 async generator，使用 `async for` 循环接收更新。

---

# 📚 完整索引 - 所有方法说明

---

## 📄 1. 账户信息

* **概览：**[Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### 完整快照

* [account_summary.md](./1.%20Account_Information/account_summary.md) - 一次获取所有账户信息（余额、净值、保证金等）

### 单项属性

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - 获取单个 double 值（余额、净值、保证金、盈利等）
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - 获取单个 integer 值（login、杠杆、限价订单数量等）
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - 获取单个 string 值（名称、服务器、货币、公司）

---

## 📊 2. Symbol 信息

* **概览：**[Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Symbol 管理

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - 统计可用 symbol 的数量
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - 检查平台上是否存在某个 symbol
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - 根据索引位置获取 symbol 名称
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - 在 Market Watch 中添加或移除 symbol
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - 检查 symbol 数据是否已同步

### Symbol 属性

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - 获取单个 double 属性（BID、ASK、POINT 等）
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - 获取单个 integer 属性（DIGITS、SPREAD 等）
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - 获取单个 string 属性（DESCRIPTION、CURRENCY_BASE 等）
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - 获取当前 tick 数据（BID、ASK、交易量、时间）
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - 一次获取所有 symbol 参数（推荐）

### 交易条件

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - 获取 symbol 和订单类型对应的保证金比率
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - 获取每周各日的报价时段
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - 获取每周各日的交易时段

---

## 📦 3. 头寸和订单

* **概览：**[Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### 当前头寸和订单

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - 统计未平仓头寸数量（轻量查询）
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - 获取所有未平仓订单/头寸的完整详情
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - 只获取 ticket ID（数据量更小）

### 历史数据

* [order_history.md](./3.%20Positions_Orders/order_history.md) - 获取指定时间范围内的历史订单/成交记录
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - 获取历史已平仓头寸

### 计算

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - 获取用于计算 P/L 的 tick 值和合约大小

---

## 📈 4. 市场深度（DOM）

* **概览：**[Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Level II 报价

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - 订阅 symbol 的市场深度
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - 获取当前订单簿数据
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - 取消市场深度订阅

---

## 🛠 5. 交易操作

* **概览：**[Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### 订单执行和管理

* [order_send.md](./5.%20Trading_Operations/order_send.md) - 提交市价单或挂单
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - 修改 SL/TP 或订单参数
* [order_close.md](./5.%20Trading_Operations/order_close.md) - 全部或部分平仓

### 下单前计算

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - 计算交易所需保证金
* [order_check.md](./5.%20Trading_Operations/order_check.md) - 执行前校验交易请求

---

## 📡 6. Streaming 方法

* **概览：**[Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### 实时价格更新

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - 获取 symbol 的实时 tick stream

### 交易事件

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - 头寸/订单变更（开立、平仓、修改）
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - 详细交易事务日志（完整审计记录）

### 头寸监控

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - 定期获取 profit/loss 更新
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - 定期获取 ticket 列表（轻量查询）

---

## 🎯 按使用场景快速导航

| 我想要…… | 使用此方法 |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **账户信息** | |
| 获取完整账户快照 | [account_summary](./1.%20Account_Information/account_summary.md) |
| 获取账户余额 | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| 获取账户净值 | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| 获取账户杠杆 | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| 获取账户货币 | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **头寸和订单** | |
| 获取未平仓头寸数量 | [positions_total](./3.%20Positions_Orders/positions_total.md) |
| 获取所有未平仓订单/头寸 | [opened_orders](./3.%20Positions_Orders/opened_orders.md) |
| 只获取 ticket ID | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md) |
| 获取订单历史 | [order_history](./3.%20Positions_Orders/order_history.md) |
| 获取已平仓头寸历史 | [positions_history](./3.%20Positions_Orders/positions_history.md) |
| 获取用于计算 P/L 的 tick 值 | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md) |
| **市场深度** | |
| 订阅 Level II 报价 | [market_book_add](./4.%20Market_Depth/market_book_add.md) |
| 获取订单簿数据 | [market_book_get](./4.%20Market_Depth/market_book_get.md) |
| 取消 Level II 订阅 | [market_book_release](./4.%20Market_Depth/market_book_release.md) |
| **交易操作** | |
| 开立市价 BUY 头寸 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0) |
| 开立市价 SELL 头寸 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1) |
| 提交 BUY LIMIT 订单 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2) |
| 提交 SELL LIMIT 订单 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3) |
| 提交 BUY STOP 订单 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4) |
| 提交 SELL STOP 订单 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5) |
| 修改头寸的 SL/TP | [order_modify](./5.%20Trading_Operations/order_modify.md) |
| 平仓 | [order_close](./5.%20Trading_Operations/order_close.md) |
| 交易前计算保证金 | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md) |
| 执行前校验交易请求 | [order_check](./5.%20Trading_Operations/order_check.md) |
| **实时订阅** | |
| 获取实时价格 | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md) |
| 监控交易事件 | [on_trade](./6.%20Streaming_Methods/on_trade.md) |
| 跟踪盈利变化 | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md) |
| 监控 ticket 变化 | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| 查看详细交易事务日志 | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md) |

---

## 💡 关键概念

### 返回码（交易操作）

* **10009** = 成功 / DONE
* **10004** = Requote（重新报价）
* **10006** = 请求被拒绝
* **10013** = 请求无效
* **10014** = 交易量无效
* **10015** = 价格无效
* **10016** = 止损/止盈价格无效
* **10018** = 市场已关闭
* **10019** = 资金不足
* **10031** = 无法连接交易服务器

务必检查交易操作结果中的 `returned_code` 字段。

---

## 重要说明

* **检查返回码：**每项交易操作都会返回状态码（10009 = 成功）。
* **校验参数：**调用 `order_send()` 前使用 `order_check()`。
* **处理异常：**可能发生网络或协议错误。
* **Async 上下文：**所有方法都必须在 async 上下文中调用。
* **清理 stream：**使用 `cancellation_event` 正确取消 stream。
* **时间戳：**并非所有时间都是 UTC。`*_utc` 字段（例如 `time_utc`、`time_msc_utc`）使用 UTC；`time` / `time_msc` 使用经纪商服务器时区；交易时段时间则按各时段定义。请检查每个字段的类型。
* **经纪商限制：**并非所有经纪商都支持全部功能（DOM、hedging 等）。
* **自动重连：**所有方法都内置了重连逻辑。

---

“谨慎交易，保持代码整洁，愿你的 异步数据流始终顺畅运行。”
