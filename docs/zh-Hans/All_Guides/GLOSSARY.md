# PyMT5 术语表

> 本项目专用的术语和概念。本术语表介绍代码库中使用的 PyMT5 架构、组件和交易自动化用语。

---

## 🏗️ 架构术语

### 三层架构

PyMT5 的核心设计模式，包含三个抽象层次：

- **第 1 层（MT5Account）：** 通过 gRPC 与 MT5 终端进行底层通信。
- **第 2 层（MT5Service）：** 使用 dataclass 和 Python 类型的封装方法。
- **第 3 层（MT5Sugar）：** 提供高层便捷方法和现成的调用模式。

---

### MT5Account

**🔹 第 1 层 — 底层 API**

通过 gRPC 协议直接访问 MT5 终端的基础层。

**主要特点：**

- 直接向 MT5 终端发送原始 gRPC 调用
- 内置连接容错和自动重连
- 使用 protobuf Request / Response 对象
- 控制能力完整，但复杂度最高
- 提供覆盖 MT5 全部操作的 **43 个 async 方法**
- 返回 protobuf Data 对象
- 使用指数退避自动重连
- 通过 UUID 跟踪和管理 session

**适用场景：** 需要细粒度控制、自定义集成或自行构建封装的进阶用户。

**位置：** `package/MetaRpcMT5/mt5_account.py`（约 1900 行）— 由 `MetaRpcMT5` 导出的类。

**文档：** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)

---

### MT5Service

**🔸 第 2 层 — 封装 API**

中间层提供简洁的方法签名，无需直接处理 proto 的复杂结构。

**主要特点：**

- 返回清晰的 Python 类型（float、int、str、datetime）
- 自动解包 protobuf 的 `.data` 封装
- 将 Timestamp 转换为 datetime 对象
- 执行类型转换（proto → Python 基本类型 / dataclass）
- 方法名称更简洁
- 不会自动规范化参数（精度由你控制）
- 覆盖常见场景的 **37 个方法**
- 主要用途：为 MT5Sugar 提供架构中间层

**价值分布：**

- ✅ **11 个高 / 很高价值的方法** — 汇总多个 RPC 调用，处理复杂的 protobuf 解包和 datetime 转换
- ⚪ **25 个无 / 低价值的方法** — 直接转发调用或简单提取单个字段

**适用场景：** 构建自定义策略，希望比 MT5Sugar 有更多控制，同时又不想承担 MT5Account 的复杂度。

**位置：** `src/pymt5/mt5_service.py`（1200 多行）

**文档：** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)

---

### MT5Sugar

**🔺 第 3 层 — 便捷 API**

面向常见交易操作的高层 API。

**主要特点：**

- 提供可立即访问的属性（`await sugar.balance`）
- 支持 context manager（`async with MT5Sugar(service) as sugar`）
- 使用 enums 代替难以理解的数字（`Period.TODAY`、`OrderType.BUY`）
- 方法统一，并提供合理的默认值
- 一行即可完成操作
- 全面使用类型提示
- API 最简单，并处理边界情况
- **适合 95% 的使用场景作为起点**
- **62 个方法 + 7 个属性，共 69 项**

**主要功能：**

- `buy_market(symbol, volume)` — 一行代码开立持仓
- `calculate_position_size(symbol, risk_percent, sl_pips)` — 根据风险自动计算交易量
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` — 按 pip 指定 SL / TP 并开仓
- `get_balance()`、`get_equity()` — 获取账户信息的 async 方法
- `close_all_positions()` — 紧急平仓

**适用场景：** 快速开发、原型验证、简单策略和临时脚本。

**位置：** `src/pymt5/mt5_sugar.py`（2100 多行）

**文档：** [MT5Sugar 概览](../MT5Sugar/MT5Sugar.Master.Overview.md)

---

## 🧩 Python 专属概念

### Async / Await 模式

Python 内置的异步编程模式。

**PyMT5 中的所有方法都是 async：**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 创建客户端并连接
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # 所有异步操作都必须使用 'await'
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# 运行 async 函数
asyncio.run(main())
```

**为什么使用 async？**

- gRPC 调用采用非阻塞 I/O
- 同时执行多个操作时性能更好
- 能够高效处理 streaming 数据
- 这是 Python 网络操作的标准模式

**文档：** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclass

Python 中用于组织数据的结构化容器。

**MT5Service 使用 dataclass 表示清晰的数据结构：**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # 账户登录号
    balance: float                                  # 账户余额
    equity: float                                   # 净值（余额 + 浮动盈亏）
    user_name: str                                  # 客户姓名
    leverage: int                                   # 账户杠杆（例如 100）
    trade_mode: Any                                 # 交易模式（demo / real / contest）
    company_name: str                               # broker 公司名称
    currency: str                                   # 入金货币
    server_time: Optional[datetime]                 # 服务器时间
    utc_timezone_shift_minutes: int                 # 与 UTC 的时区偏移（分钟）
    credit: float                                   # 信用额度
    margin: float                                   # 已用保证金
    free_margin: float                              # 可用保证金
    margin_level: float                             # 保证金水平（%）
    profit: float                                   # 浮动盈亏

# 用法
summary = await service.get_account_summary()
print(f"余额：{summary.balance}")  # 直接访问属性，结构清晰
print(f"时间：{summary.server_time}")  # 已经是 datetime 对象
```

**优点：**

- 类型提示可辅助 IDE 自动补全
- 通过属性访问数据，不需要 dict key
- 自动生成 `__repr__` 和 `__eq__`
- 使用 `frozen=True` 可设为不可变对象

---

### Async Generator

Python 中用于异步 streaming 数据的机制。

**Streaming 方法返回 async generator：**
```python
# Streaming 返回异步生成器
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Time: {tick.time}")

    # 可以随时退出循环
    if some_condition:
        break

# 循环退出时会自动清理
```

**重要规则：**

- 使用 `async for` 消费数据
- 执行 `break` 后 generator 会自动停止
- 无需手动清理
- 可以用 `async with` 控制 streaming 的作用范围

**带 timeout 的示例：**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("处理超时")
```

---

### ➕ Property

Python 中表现得像普通字段一样的计算属性。

**MT5Sugar 使用 property，方便立即读取：**

```python
# 属性名后不需要加括号！
balance = await sugar.balance       # 而不是 sugar.get_balance()
equity = await sugar.equity         # 而不是 sugar.get_equity()
margin = await sugar.margin         # 而不是 sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# 这些都是 async property
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**优点：**

- 语法更简洁
- 使用形式类似属性访问
- 底层仍然是 async
- 适合快速编写脚本

---

### Context Manager

Python 中自动清理资源的编程模式。

**MT5Sugar 支持 `async with`：**
```python
# 创建完整调用链
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# 使用 context manager 调用 Sugar
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# 完成后清理
await account.disconnect()
```

**为什么使用 context manager？**

- 代码结构更清楚
- 符合 Python 的常见用法
- 可将资源使用范围限制在代码块内

**重要：仍然需要手动清理连接**

操作结束时请调用 `await account.disconnect()`。它会关闭持久的 gRPC 连接（`account.channel`）并释放资源：

- 关闭持久的 gRPC 连接
- 释放网络资源
- 避免连接泄漏
- 避免退出时出现 DEADLINE_EXCEEDED 错误

如果不调用 `disconnect()`，连接会一直保持打开，可能导致资源泄漏或程序关闭时出错。

**建议使用以下模式妥善清理：**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 在这里执行操作
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # 始终执行清理
```

---

## 📦 技术概念

### 自动规范化（Auto-Normalization）

根据 broker 的要求自动调整交易参数。

**会规范化的内容：**

- **交易量：** 按 broker 的 volume step 进行取整（例如 0.01 lot）
- **价格：** 按 symbol 的 tick size / Digits 进行取整（例如 EURUSD 保留 5 位小数）
- **Stop Loss / Take Profit：** 调整到 symbol 支持的精度

**由谁处理：** MT5 终端本身会规范化参数，因此 MT5Service 和 MT5Sugar 都能受益。

**示例：**
```python
# 传入：volume=0.0234
# 如果 broker 的 step 为 0.01，终端会规范化为：volume=0.02
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**需要时也可以手动规范化：**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# 获取 volume step
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# 按 step 取整
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# 结果：0.02

# 获取 symbol 的 Digits，以便规范化价格
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# 按 Digits 对价格取整
price = 1.09876543
normalized_price = round(price, digits)
# 结果：1.09877（适用于 5 位报价的 broker）
```

---

### 按风险计算交易量（Risk-Based Volume Calculation）

根据金额风险计算持仓大小，而不是使用固定 lot。

**公式：** `volume = risk_amount / (stop_loss_pips * pip_value)`

**参数：**

- `risk_amount` — 你愿意承担的金额风险（例如 $50）
- `stop_loss_pips` — 到 SL 的距离，单位为 pip（例如 20 pip）
- 结果：如果触及 SL，所计算出的 lot 数会使亏损恰好为 $50

**MT5Sugar 方法：**

```python
# 根据指定风险计算交易量
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 风险为 2%，SL 为 50 pip

# 按风险计算后买入
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**用途：** 在所有交易中保持一致的风险管理。

---

### Point 与 Pip

**Point：** symbol 的最小价格变动（1 tick）。

**Pip：** 外汇市场常用的价格变动单位（大多数货币对为 0.0001）。

**换算关系：**

- **5 位报价的 broker：** 1 pip = 10 points（EURUSD：1.10000 到 1.10010 = 1 pip）
- **3 位报价的 broker：** 1 pip = 1 point（USDJPY：110.00 到 110.01 = 1 pip）

**PyMT5 中：** 为保持一致，所有 API 都使用 **points**。

**换算示例：**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# 获取 point 的价格大小
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# 对 5 位报价的 broker，point = 0.00001

# 将 pip 换算为 points
pips = 20
points = pips * 10  # 适用于 5 位报价的货币对
```

**为什么使用 points？** 这种单位适用于所有交易品种，包括外汇、金属、指数和加密货币。

---

### 基于 Pip 的方法（Pip-Based Methods）

面向外汇交易者的便捷方法，参数使用 pip 而不是 point。

**MT5Sugar 方法：**

```python
# 使用 pip 设置 SL / TP 的市价单
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# 也可以使用别名：
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# 也可以使用别名：
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# 按 pip 设置 SL / TP 的挂单（需要提供绝对价格）
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**优点：**

- 用 pip 指定 SL / TP，符合外汇交易者的习惯
- 自动换算为价格
- 比手动计算更不容易出错

---

### 移动止损（Trailing Stop）

随着价格向有利方向变动而跟随调整的动态 Stop Loss。

**工作方式：**

1. 开仓时设置初始 SL。
2. 盈利达到设定阈值（例如 +40 pip）后触发。
3. 将 SL 移至 breakeven 或更有利的位置。
4. 此后 SL 按固定距离继续跟随价格。
5. 价格继续向有利方向变动时，逐步锁定盈利。

**实现示例：**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # 获取持仓并检查盈亏
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # 美元
    trailing_distance_pips = 20  # 20 pip

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # 适用于 5 位报价

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # BUY 持仓只向上移动 SL
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**用途：** 在趋势行情中锁定盈利。

---

### 对冲（Hedging）

通过开立方向相反的持仓，锁定当前盈亏水平。

**工作方式：**

1. 已有主持仓（例如 BUY EURUSD，0.1 lot）。
2. 价格向不利方向变动（亏损 50 pip）。
3. 触发 hedge：SELL EURUSD，0.1 lot。
4. 净持仓为 0，亏损锁定在 -50 pip 左右。

**用途：**

- 通过锁定亏损来代替止损平仓
- 在波动或新闻发布期间保护持仓
- 等待更合适的退出时机

**实现方式：**
```python
# 主持仓
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ……价格向不利方向变动……

# 对冲
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# 净持仓为 0，亏损已锁定
```

**注意：** 并非所有 broker 或监管规则都允许对冲。美国 broker 通常不支持对冲。

---

### 挂单（Pending Order）

当价格达到指定水平时自动执行的订单。

**类型：**

- **BUY LIMIT：** 在低于当前价格的位置买入（预期价格回落后再上涨）
- **SELL LIMIT：** 在高于当前价格的位置卖出（预期价格上涨后再下跌）
- **BUY STOP：** 在高于当前价格的位置买入（预期向上突破）
- **SELL STOP：** 在低于当前价格的位置卖出（预期向下突破）

**MT5Sugar 方法：**

```python
# 不设置 SL / TP 的 Buy Limit
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# 设置 SL / TP 的 Buy Limit
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# 不设置 SL / TP 的 Sell Stop
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell Stop 没有专门设置 SL / TP 的方法，可先下单再修改。
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 gRPC 与协议术语

### gRPC

使用 HTTP/2 的高性能 RPC（Remote Procedure Call，远程过程调用）框架。

**在 PyMT5 中：**

- MT5Account 层向 MT5 终端发送 gRPC 请求
- 终端运行 gRPC server（通过 gateway 配置）
- 所有操作都使用 Request / Response 模式
- 使用 async/await 执行非阻塞调用

**连接配置：**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**文档：** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers 是 Google 推出的跨语言数据序列化格式。

**在 PyMT5 中：**

- 所有 MT5Account 方法都使用 protobuf Request / Response
- 消息由 `.proto` 文件生成
- 使用高效的二进制序列化
- 消息结构具有类型安全保障

**示例：**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account 层会在内部解包 protobuf 响应
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# 返回：float（例如 10000.0）
# 注意：方法在返回前会从 res.data.requested_value 中提取数值

# MT5Service 层结果相同，只是方法名称不同
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# 返回：float（例如 10000.0）
```

**MT5Account 和 MT5Service 都返回清晰的 Python 类型（float、int、str），而不是 protobuf 对象。**

---

### ℹ️ 返回码（Return Codes）

Protobuf 返回码，用于表示操作成功或失败。

**常见代码：**

- **10009** = 成功（TRADE_RETCODE_DONE）
- **10008** = 挂单已提交（TRADE_RETCODE_PLACED）
- **10004** = Requote
- **10006** = 请求被拒绝
- **10013** = 请求无效
- **10014** = 交易量无效
- **10015** = 价格无效
- **10016** = 止损 / 止盈无效
- **10018** = 市场已关闭
- **10019** = 资金不足
- **10031** = 未连接到交易服务器

**交易操作后务必检查 `returned_code`。**

**示例：**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"交易成功！Ticket：{result.order}")
elif result.returned_code == 10019:
    print("资金不足")
else:
    print(f"交易失败：返回码 {result.returned_code}")
```

**文档：** [返回码参考](RETURN_CODES_REFERENCE.md)

---

### 📡 Streaming 模式

通过 async generator 实时传输数据。

**Streaming 方法：**
```python
# Streaming 传输 tick 数据
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # 自动清理

# Streaming 传输交易事件
async for trade_data in account.on_trade():
    print(f"类型：{trade_data.type}")
    if trade_data.event_data:
        print(f"新订单：{len(trade_data.event_data.new_orders)}")

# Streaming 传输持仓盈亏（每 500ms 轮询一次）
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}：${pos.profit}")
```

**重要规则：**

- 使用 `async for` 消费 stream
- 执行 `break` 可停止 stream（自动清理）
- 无需手动清理
- 可使用 `asyncio.timeout` 限制时长（Python 3.11+）

**设置 timeout：**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # 最长运行 60 秒
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 及更早版本 — 使用 asyncio.wait_for
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**文档：** [gRPC Stream 管理](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ 交易术语

### 基础交易术语

每位 MT5 用户都应了解的核心交易概念。

| 术语 | 说明 | 示例 / 细节 |
|------|-------------|-------------------|
| **Bid** | broker 向你**买入**的价格（你以 Bid **卖出**） | EURUSD Bid：1.10000 |
| **Ask** | broker 向你**卖出**的价格（你以 Ask **买入**） | EURUSD Ask：1.10002 |
| **Spread** | Ask 与 Bid 的差值（broker 收取的交易成本） | Ask 1.10002 - Bid 1.10000 = 2 pip Spread |
| **Long / Buy** | 开立 BUY 持仓（价格上涨时获利） | 1.10000 买入 EURUSD，1.10050 平仓 = 盈利 50 pip |
| **Short / Sell** | 开立 SELL 持仓（价格下跌时获利） | 1.10000 卖出 EURUSD，1.09950 平仓 = 盈利 50 pip |
| **Position** | 可能产生盈亏的未平仓交易（BUY 或 SELL） | 以 1.10000 买入 0.1 lot EURUSD（当前浮盈 $50） |
| **Order** | 开立持仓的指令 | 市价单（立即执行）；挂单（到达指定价格时执行） |
| **Market Order** | 按当前价格立即执行的订单 | 按当前 Ask 价格买入 EURUSD |
| **Pending Order** | 价格到达指定水平时自动触发的订单 | 在 1.09950 设置 BUY LIMIT（价格跌至该水平时执行） |
| **Lot / Volume** | 持仓大小（1 lot = 100,000 单位基础货币） | 0.01 lot = 1,000 单位（micro lot） |
| **Stop Loss（SL）** | 自动限制亏损的退出价格 | SL 设为 1.09950，可将亏损限制在 50 pip |
| **Take Profit（TP）** | 自动止盈的价格 | TP 设为 1.10050，锁定 50 pip 盈利 |
| **Pip** | 标准价格变动单位（大多数外汇品种为 0.0001） | EURUSD：1.10000 到 1.10001 = 1 pip |
| **Point** | 最小价格变动（1 tick） | 对 5 位报价的 broker：1 pip = 10 points |
| **Leverage** | broker 提供的借入资金（例如 1:100） | 杠杆为 1:100 时，$1,000 保证金可控制 $100,000 头寸 |
| **Margin** | 为未平仓持仓冻结的担保资金 | 杠杆为 1:100 时开立 1 lot EURUSD，保证金为 $1,000 |
| **Free Margin** | 可用于开立新持仓的资金 | Balance $10,000 - Margin $1,000 = Free Margin $9,000 |
| **Balance** | 不计入未平仓持仓盈亏的账户资金 | 初始入金 + 已平仓交易的盈亏 |
| **Equity** | 当前账户价值（Balance ± 浮动盈亏） | Balance $10,000 + 浮盈 $500 = Equity $10,500 |
| **Floating P/L** | 未平仓持仓尚未实现的盈亏 | 当前持仓浮盈 $50（尚未平仓） |
| **Margin Level** | Equity 与 Margin 的比率（%） | Equity $10,500 / Margin $1,000 = 1050% |
| **Margin Call** | Margin Level 低于阈值时发出的警告 | broker 在 Margin Level 为 100% 时发出警告 |
| **Stop Out** | Margin Level 过低时强制平仓 | broker 在 Margin Level 为 50% 时平仓 |
| **Drawdown** | 账户余额 / 净值从峰值回落的幅度 | 峰值 $11,000，当前 $10,000 = 回撤 $1,000（9.09%） |
| **Slippage** | 预期价格与实际成交价格之间的差异 | 请求价格 1.10000，实际以 1.10003 成交 = 3 pip 滑点 |

**API 使用示例：**

```python
# 获取价格
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# 获取账户状态
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# 开仓
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# 平仓
await sugar.close_position(buy_ticket)

# 修改 SL / TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### 风险金额（Risk Amount）

如果触及 Stop Loss，你愿意承担的金额亏损。

**示例：** 单笔交易风险为 $50，意味着触及 SL 时亏损 $50。

**用法：**

```python
# 风险为 2%、SL 为 50 pip 时计算交易量
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# 根据风险计算后开仓
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# 风险恰好为余额的 2%
```

---

### Breakeven（盈亏平衡）

将 Stop Loss 移至入场价格，从而消除进一步亏损的风险。

**示例：**

- 入场：以 1.10000 买入
- 价格升至 1.10050（盈利 50 pip）
- 将 SL 从 1.09950 移至 1.10000（盈亏平衡点）
- 现在没有价格亏损风险：最差结果是盈亏平衡

**实现方式：**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pip

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### 网格交易（Grid Trading）

一种策略：在当前价格上下方按相同间隔布置多个挂单。

**工作方式：**

1. 在当前价格下方布置 Buy Limit（例如每隔 20 pip 一个）。
2. 在当前价格上方布置 Sell Limit（例如每隔 20 pip 一个）。
3. 价格来回波动时，挂单会触发，并在达到 TP 后平仓。
4. 在区间震荡行情中效果较好。

**示例：**
```
价格：1.10000
Buy Limit：  1.09980（-20 pip）、1.09960（-40 pip）、1.09940（-60 pip）
Sell Limit： 1.10020（+20 pip）、1.10040（+40 pip）、1.10060（+60 pip）
```

**实现方式：**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # 将 pip 换算为 points

    # 在 Ask 下方设置 Buy Limit
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # 在 Bid 上方设置 Sell Limit
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**注意：** 波动剧烈时可能有很多订单同时触发，导致风险敞口增大。

---

### 剥头皮交易（Scalping）

快速交易策略，目标是获取较小盈利（5–25 pip），并设置较紧的止损（10–20 pip）。

**特点：**

- 持仓时间很短（几秒到几分钟）
- 胜率较高，但每笔利润较小
- 风险回报比通常为 1:1 到 1:2
- 需要较低的 Spread

**实现方式：**
```python
# 使用 10 pip SL 和 15 pip TP 进行 scalping
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### 新闻交易（News Trading）

重大新闻发布前，在当前价格上下方同时设置订单。

**工作方式：**

1. 新闻发布前：在上方设置 Buy Stop，在下方设置 Sell Stop。
2. 新闻发布：价格向一个方向突破。
3. 其中一个订单触发后，取消另一个。
4. 尝试抓住波动行情。

**示例：**
```
当前价格：1.10000
Buy Stop：  1.10030（+30 pip）
Sell Stop：1.09970（-30 pip）
新闻发布 → 价格冲至 1.10050 → Buy Stop 触发 → 取消 Sell Stop
```

**实现方式：**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pip

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ……等待新闻发布……

# 注意：MT5Sugar 没有 delete_order 方法
# 要取消挂单，请使用 MT5Service 或 MT5Account 层的方法
```

**注意：** 新闻期间的滑点可能导致两个订单都触发。

---

### 交易量限制（Volume Limits）

broker 对交易量设置的限制。

**获取限制：**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**用途：** 验证交易量。

**验证示例：**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # 按 step 取整
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 配置术语

### settings.json

示例从 **`examples/0_common/settings.json`** 读取配置：这是由 `examples/0_common/demo_helpers.py` 中的 `load_settings()` 加载的普通 JSON 文件。本项目不使用 `.env` 或环境变量配置层。

**字段：**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **必填**（由 `load_settings()` 验证）：`user`、`password`、`grpc_server`、`mt_cluster`、`test_symbol`。
- **可选：** `api_key` — 未设置时依次回退到环境变量 `MRPC_API_KEY`，然后使用 `"TRIAL"`。
- `host`、`port` 和 `test_volume` 仅供参考；`load_settings()` / `create_and_connect_mt5()` 不会读取它们。

`grpc_server` 是 MetaRPC gateway 地址；`mt_cluster` 是传给 `connect_by_server_name()` 的 MT5 服务器名称。

**用法：**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # 读取 settings.json
account = await create_and_connect_mt5(config)  # 创建 MT5Account，再通过 connect_by_server_name(server_name=config["mt_cluster"]) 连接
```

**注意：** `settings.json` 中存放真实凭据，请勿提交到 git（应将它加入 `.gitignore`）。

---

## 跨组件术语

### 批量操作（Batch Operations）

一次对多个持仓 / 订单执行操作。

**MT5Sugar 方法：**
```python
# 平掉所有持仓
count = await sugar.close_all_positions()          # 所有持仓
count = await sugar.close_all_positions("EURUSD")  # 仅处理指定 symbol
```

**注意：** 要删除挂单，请使用 MT5Service 或 MT5Account 层的方法。

**用途：** 紧急退出、交易时段结束时清理、重置策略。

---

### 📝 历史记录查询（History Queries）

检索历史订单和持仓，以供分析。

**MT5Account 方法：**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# 获取订单历史
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# 获取持仓历史
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**用途：** 分析表现、查看交易日志、验证策略。

---

### 教学项目（Educational Project）

PyMT5 示例和辅助代码用于教学和演示 API，**不是**生产级交易系统。

**这意味着：**

- 阅读代码和调用模式（可以）
- 按需修改（可以）
- 在 demo 账户上测试（可以）
- 将示例作为构建自己策略的模板（可以）
- 不要未经修改就用于真实资金交易（不可以）
- 不要期待生产级风险管理（不可以）
- 不要期待所有边界情况都已妥善处理（不可以）

**请记住：** 这些是教学示例，不是经过实战验证的生产系统。

---

## Python 编程模式

### 异常处理（Exception Handling）

Python 中用于处理 API 错误的机制。

**自定义异常：**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"连接失败：{e}")
except ApiExceptionMT5 as e:
    print(f"API 错误：{e}")
```

**交易操作错误：**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"持仓已开立：ticket {ticket}")
except RuntimeError as e:
    # returned_code 不等于 10009 时，MT5Sugar 会抛出 RuntimeError
    print(f"交易失败：{e}")
except Exception as e:
    print(f"意外错误：{e}")
```

---

### 类型提示（Type Hints）

Python 的可选静态类型标注，可改善 IDE 支持。

**PyMT5 代码都使用类型提示：**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """获取账户余额。"""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """按市价开立 BUY 持仓。

    返回值：
        int: Ticket 编号
    """
    pass
```

**优点：**

- IDE 自动补全
- 静态类型检查（mypy）
- 提高文档可读性
- 在运行前发现错误

---

### 🧱 Enum

Python 中用于定义具名常量的枚举类型。

**PyMT5 使用 enum 代替难以理解的数字：**
```python
# MT5Sugar enums
from pymt5.mt5_sugar import OrderType, Period

# Protobuf enums
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# 使用具名值，而不是难以理解的数字
order_type = OrderType.BUY  # 而不是 0
period = Period.TODAY       # 而不是 0

# Symbol 属性
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # 而不是 1
)

# Account 属性
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # 而不是 0
)
```

**文档：** [Enum 使用参考](ENUMS_USAGE_REFERENCE.md)

---

## 另请参阅

- **[MT5Account 总览](../MT5Account/MT5Account.Master.Overview.md)** — 完整的底层 API 参考
- **[MT5Service API 概览](../MT5Service/MT5Service.Overview.md)** — 中层封装 API
- **[MT5Sugar API 参考](../MT5Sugar/MT5Sugar.Master.Overview.md)** — 高层 Sugar API
- **[gRPC Stream 管理](GRPC_STREAM_MANAGEMENT.md)** — streaming 订阅指南
- **[返回码参考](RETURN_CODES_REFERENCE.md)** — 完整返回码列表
- **[User Code Sandbox 指南](USERCODE_SANDBOX_GUIDE.md)** — 如何编写自定义代码
- **[你的第一个项目](Your_First_Project.md)** — 项目设置和快速入门
- **[Enum 使用参考](ENUMS_USAGE_REFERENCE.md)** — 所有可用的 enums
- **[Protobuf Inspector 指南](PROTOBUF_INSPECTOR_GUIDE.md)** — 浏览 protobuf 类型

---

“安全交易，整洁编码，愿你的 async 函数总能优雅地 await。”
