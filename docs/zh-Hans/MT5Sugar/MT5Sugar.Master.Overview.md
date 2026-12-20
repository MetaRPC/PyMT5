# MT5Sugar - 总览

> 用于 MetaTrader 5 自动化交易的 Python 高层便捷方法

**MT5Sugar** 封装一个 `MT5Service` 实例（采用组合方式，而非继承），并提供以下便捷方法：

- 按风险计算头寸规模（风险百分比、以 pip 为单位的 SL/TP）
- 自动规范化交易量和价格
- 批量操作（平掉所有头寸、管理多笔交易）
- 历史分析和统计
- 下单前校验和保证金检查
- 实时监控 P/L 并跟踪头寸
- 简化连接管理

---

## 按类别导航

### 🔌 [01] 连接

**连接 MT5 终端并检查连接状态**

| 方法 | 描述 | 文档 |
|--------|-------------|---------------|
| `quick_connect()` | 使用集群名称连接（推荐） | [文档](1.%20Connection/quick_connect.md) |
| `is_connected()` | 检查是否已连接到 MT5 | [文档](1.%20Connection/is_connected.md) |
| `ping()` | 确认连接仍然有效 | [文档](1.%20Connection/ping.md) |

---

### 💰 [02] 账户属性

**快速读取账户余额和保证金指标**

| 方法 | 描述 | 文档 |
|--------|-------------|---------------|
| `get_balance()` | 账户余额（只反映已实现盈利） | [文档](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | 当前净值（余额 + 浮动 P/L） | [文档](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | 当前已用保证金 | [文档](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | 可用于开立新头寸的保证金 | [文档](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | 保证金水平百分比（Equity / Margin × 100） | [文档](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | 所有未平仓头寸的浮动 profit/loss 总额 | [文档](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | 一次调用获取完整账户快照 | [文档](2.%20Account_Properties/get_account_info.md) |

**属性语法：**

- `balance` -- async 属性，等同于 `get_balance()` | [文档](2.%20Account_Properties/balance_property.md)

**数据结构：**

- `AccountInfo` -- login、balance、equity、profit、margin、free_margin、margin_level、leverage、currency、company、trade_allowed、trade_expert、server_name、server_time

---

### 💹 [03] 价格和报价

**读取当前市场价格**

| 方法 | 描述 | 文档 |
|--------|-------------|---------------|
| `get_bid()` | symbol 的当前 BID 价格 | [文档](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | symbol 的当前 ASK 价格 | [文档](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | 当前点差（ASK - BID），以价格单位表示 | [文档](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | 完整价格快照（bid、ask、spread、time） | [文档](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | 在指定超时时间内等待有效价格 | [文档](3.%20Prices_Quotes/wait_for_price.md) |

**数据结构：**

- `PriceInfo` -- symbol、bid、ask、spread、time

---

### 📦 [04] 简单交易

**下达市价单和挂单，不设置 SL/TP**

#### 市价单

| 方法 | 描述 | 文档 |
|--------|-------------|---------------|
| `buy_market()` | 按当前 ASK 价格执行 BUY | [文档](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | 按当前 BID 价格执行 SELL | [文档](4.%20Simple_Trading/sell_market.md) |

#### 挂单

| 方法 | 描述 | 文档 |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- 价格低于当前价时买入 | [文档](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- 价格高于当前价时卖出 | [文档](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- 价格高于当前价时买入（突破交易） | [文档](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- 价格低于当前价时卖出（跌破交易） | [文档](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] 设置 SL/TP 的交易

**一次调用即可下达带 Stop Loss 和 Take Profit 的订单**

既可以使用绝对价格，也可以通过 `sl_pips` / `tp_pips` 参数指定 pip 距离。

#### 带 SL/TP 的市价单

| 方法 | 描述 | 文档 |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | 设置 SL/TP 的 BUY（按价格或 pips） | [文档](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | 设置 SL/TP 的 SELL（按价格或 pips） | [文档](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### 带 SL/TP 的挂单

| 方法 | 描述 | 文档 |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | 设置 SL/TP 的 Buy Limit | [文档](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | 设置 SL/TP 的 Sell Limit | [文档](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**示例：**
```python
# 买入 EURUSD：SL 为 50 pips，TP 为 100 pips（风险收益比 1:2）
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] 头寸管理

**修改或平掉已有头寸**

| 方法 | 描述 | 文档 |
|--------|-------------|---------------|
| `close_position()` | 根据 ticket 平掉整个头寸 | [文档](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | 按指定交易量部分平仓 | [文档](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | 平掉所有未平仓头寸（可按 symbol 筛选） | [文档](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | 修改 SL 和/或 TP（传入 None 表示保持不变） | [文档](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | 只修改 Stop Loss | [文档](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | 只修改 Take Profit | [文档](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] 头寸信息

**查询和分析未平仓头寸**

| 方法 | 描述 | 文档 |
|--------|-------------|---------------|
| `get_open_positions()` | 获取所有未平仓头寸 | [文档](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | 按 ticket 获取指定头寸（未找到时为 None） | [文档](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | 获取指定 symbol 的所有头寸 | [文档](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | 检查是否存在头寸（可按 symbol 筛选） | [文档](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | 获取未平仓头寸总数 | [文档](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | 所有头寸的浮动 P/L 总额 | [文档](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | 获取指定 symbol 的浮动 P/L | [文档](7.%20Position_Information/get_profit_by_symbol.md) |

**数据结构：**

- `PositionInfo` -- ticket、symbol、volume、type、profit、sl、tp、open_price、open_time

---

### 📊 [08] 历史记录和统计

**获取交易历史并分析交易表现**

| 方法 | 描述 | 文档 |
|--------|-------------|---------------|
| `get_deals()` | 获取指定时间段内的已平仓头寸 | [文档](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | 获取指定时间段的已实现 P/L 总额 | [文档](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | 获取每日完整统计数据 | [文档](8.%20History_Statistics/get_daily_stats.md) |

**`get_deals()` 的便捷封装：**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK（周一至当前时间）
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**`get_profit()` 的便捷封装：**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**数据结构：**

- `DailyStats` -- date、deals_count、profit、commission、swap、volume

---

### 🏷️ [09] Symbol 信息

**symbol 属性和交易条件**

| 方法 | 描述 | 文档 |
|--------|-------------|---------------|
| `get_symbol_info()` | 一次调用获取完整的 symbol 参数 | [文档](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | 列出经纪商提供的所有 symbol | [文档](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | 检查 symbol 是否存在且可用 | [文档](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | SL/TP 的最小距离，单位为 points | [文档](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | 获取 symbol 价格的小数精度 | [文档](9.%20Symbol_Information/get_symbol_digits.md) |

**数据结构：**

- `SymbolInfo` -- name、bid、ask、spread、digits、point、volume_min、volume_max、volume_step、contract_size

---

### 🛡️ [10] 风险管理

**头寸规模计算、保证金计算和下单前校验**

| 方法 | 描述 | 文档 |
|--------|-------------|---------------|
| `calculate_position_size()` | 根据风险百分比自动计算手数 | [文档](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | 计算指定头寸所需的保证金 | [文档](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | 通过 MT5 order_check 执行完整的下单前校验 | [文档](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | 获取 symbol 允许的最大交易量 | [文档](10.%20Risk_Management/get_max_lot_size.md) |

**示例：**
```python
# 自动计算手数：风险为 2%，SL 为 50 pips
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## 常见用法

### 1. 简单市价单
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"头寸已开立：#{ticket}")
```

### 2. 按 pips 设置 SL/TP 的市价单
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} 已开立（风险收益比 1:2）")
```

### 3. 按风险计算头寸规模
```python
symbol = "EURUSD"
risk_percent = 2.0      # 承担余额的 2% 风险
sl_pips = 50            # 止损距离为 50 pips

# 自动计算手数
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# 交易前校验
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"无法交易：{reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"头寸 #{ticket} 已开立（风险为 {risk_percent}%）")
```

### 4. 完整交易流程
```python
# 步骤 1：连接
await sugar.quick_connect("FxPro-MT5 Demo")

# 步骤 2：检查 symbol
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Symbol 不可用")

# 步骤 3：计算头寸规模（风险为 2%）
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# 步骤 4：校验
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"无法交易：{reason}")

# 步骤 5：下单
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"头寸 #{ticket} 已开立")
```

### 5. 监控头寸并在回撤时平仓
```python
total_profit = await sugar.get_total_profit()
print(f"浮动 P/L：${total_profit:.2f}")

if total_profit < -500:
    print("回撤达到 $500——正在平掉所有头寸")
    closed_count = await sugar.close_all_positions()
    print(f"已平掉 {closed_count} 个头寸")
```

### 6. 每日表现报告
```python
info = await sugar.get_account_info()
print(f"账户：#{info.login}，余额：${info.balance:.2f}，净值：${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"今天 -- 成交：{stats.deals_count} 笔，盈利：${stats.profit:.2f}")
```

### 7. 按 symbol 分析
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} 是否有未平仓头寸：{has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} 浮动 P/L：${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"已平掉 {closed} 个 {symbol} 头寸")
```

### 8. 校验后提交挂单
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# 获取当前价格
price_info = await sugar.get_price_info(symbol)
print(f"当前 bid：{price_info.bid}，ask：{price_info.ask}")

# 校验保证金
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("保证金不足")

# 在当前价格下方提交 Buy Limit
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit 已提交：#{ticket}")
```

### 9. 跟踪每周表现
```python
deals = await sugar.get_deals_this_week()
print(f"本周交易笔数：{len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"胜率：{win_rate:.1f}%")
    print(f"盈利总额：${total_profit:.2f}")
```

### 10. 多 symbol 投资组合
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("投资组合状态")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}：{count} 个头寸，P/L：${profit:.2f}")

print(f"\n浮动 P/L 总额：${total_floating:.2f}")
```

---

## 相关文档

- **MT5Account** -- 底层 gRPC/Proto 方法 | [MT5Account 概览](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- 中层服务层 | [MT5Service 概览](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar**（本文档）-- 高层便捷方法

---

## 架构

```
MT5Sugar（高层）  <-- 当前所在层
    |  简化交易、风险管理、分析
    v
MT5Service（中层）
    |  类型转换、超时管理
    v
MT5Account（底层）
    |  直接调用 gRPC/Protobuf
    v
MetaTrader 5 终端
```

**各层对比：**

| 特性 | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| 复杂度 | 底层 Proto | 中层类型化接口 | 高层便捷接口 |
| 学习难度 | 较高 | 中等 | 较低 |
| 代码冗长程度 | 高 | 中 | 低 |
| 风险管理 | 手动处理 | 手动处理 | 内置 |
| 头寸规模计算 | 手动处理 | 手动处理 | 自动 |
| SL/TP | 仅接受价格 | 仅接受价格 | 可按 pips 或价格设置 |
| 适用场景 | 自定义封装 | 标准应用 | 交易机器人 |

---

## 约定

- 所有方法都是 async，调用时始终使用 `await`
- 价格始终使用绝对值（例如 1.08500），不是相对值
- 交易量始终以 lots 表示（例如 0.1），不是货币单位
- **Points** -- 最小价格变动单位（5 位报价时为 0.00001）
- **Pips** -- 交易者常用的标准单位（5 位报价时，1 pip = 10 points = 0.0001）
- `sl_pips` / `tp_pips` 参数接受 pips
- `get_min_stop_level()` 返回 points（不是 pips）
- 超时已内置（通常为 5 秒），无需单独指定
- 所有时间均为 MT5 服务器时间（不是本地时间）
- symbol 名称区分大小写，请使用大写（例如 `"EURUSD"`）
- `get_profit()` 返回毛盈利，不会扣除 commission/swap；要获取净额，请使用 `get_daily_stats()`
- 每次 `get_deals()` 请求最多返回 10,000 个头寸；较大的日期范围需要拆分查询

---

## 最佳实践

### 风险管理

```python
# 按风险交易时，始终使用 calculate_position_size
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # 推荐

# 不要使用固定手数，因为它不会随账户规模变化
# volume = 0.1  # 不推荐
```

### 下单前校验

```python
# 下单前始终进行校验
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"无法交易：{reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### 错误处理

```python
# 始终检查错误
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"成功：#{ticket}")
except RuntimeError as e:
    print(f"交易失败：{e}")
```

### 使用按 pip 设置的方法

```python
# 优先使用 pip 表示法（更直观）
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # 推荐

# 不要手动计算价格（容易出错）
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # 不推荐：手动计算
```

### 连接管理

```python
# 交易前检查连接
if not sugar.is_connected():  # is_connected() 是同步方法（无需 await）
    await sugar.quick_connect("FxPro-MT5 Demo")

# 使用 ping 确认连接
if not await sugar.ping():
    raise RuntimeError("连接已断开")
```

---

## 快速开始

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. 创建实例
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. 连接
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. 计算头寸规模（风险为 2%）
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. 校验
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"无法交易：{reason}")

    # 5. 按 pips 设置止损和止盈后下单
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"头寸 #{ticket} 已开立")
    print("风险：2% | SL：50 pips | TP：100 pips | 风险收益比：1:2")
```

建议从 `buy_market_with_sltp()`、`calculate_position_size()` 和 `can_open_position()` 开始使用；这三个方法可以满足大多数交易需求。
