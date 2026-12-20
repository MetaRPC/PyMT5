# MT5Account - 交易品种信息 - 概览

> 交易品种价格、属性、参数和交易条件。可查询单个属性，也可获取完整的交易品种数据。

## 📁 本组内容

* **[symbols_total](./symbols_total.md)** - 可用交易品种的**数量**。
* **[symbol_exist](./symbol_exist.md)** - **检查交易品种是否存在**于平台中。
* **[symbol_name](./symbol_name.md)** - 根据索引位置**获取交易品种名称**。
* **[symbol_select](./symbol_select.md)** - 在 Market Watch 中**添加或移除交易品种**。
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **检查交易品种数据**是否已同步。
* **[symbol_info_double](./symbol_info_double.md)** - 获取单个 double 属性（BID、ASK、POINT 等）。
* **[symbol_info_integer](./symbol_info_integer.md)** - 获取单个 integer 属性（DIGITS、SPREAD 等）。
* **[symbol_info_string](./symbol_info_string.md)** - 获取单个 string 属性（DESCRIPTION、CURRENCY_BASE 等）。
* **[symbol_info_tick](./symbol_info_tick.md)** - 获取**当前 tick 数据**（BID、ASK、交易量、时间）。
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - 获取交易品种和订单类型对应的**保证金率**。
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - 获取每周各日的**报价时段**。
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - 获取每周各日的**交易时段**。
* **[symbol_params_many](./symbol_params_many.md)** - 一次获取**全部交易品种参数**（多个属性时推荐使用）。

---

## 📚 分步教程

想查看详细说明和逐行代码解析？请参阅以下指南：

* **[symbols_total - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 简要说明

* **symbols_total** - 统计可用交易品种（全部或仅 Market Watch 中的品种）。
* **symbol_exist** - 检查交易品种名称是否有效。
* **symbol_name** - 根据位置编号获取交易品种名称。
* **symbol_select** - 在 Market Watch 中显示或隐藏交易品种。
* **symbol_is_synchronized** - 确认交易品种数据是否为最新。
* **symbol_info_double** - 获取一个数值（价格、spread 等）。
* **symbol_info_integer** - 获取一个整数值（小数位数、spread 点数等）。
* **symbol_info_string** - 获取一个文本值（说明、货币等）。
* **symbol_info_tick** - 获取当前价格快照。
* **symbol_info_margin_rate** - 获取保证金要求。
* **symbol_info_session_quote/trade** - 获取报价和交易时段。
* **symbol_params_many** - 一次调用获取全部属性（效率最高）。

> 简单来说：需要**全部属性**时使用 `symbol_params_many()`（推荐）；需要**单个属性**时使用 `symbol_info_*`；需要**当前价格**时使用 `symbol_info_tick()`。

---

## 快速选择

| 需求 | 使用方法 | 返回值 | 主要输入参数 |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| 统计交易品种数量 | `symbols_total` | SymbolsTotalData（数量） | selected_only（bool） |
| 检查交易品种是否存在 | `symbol_exist` | SymbolExistData（bool） | 交易品种名称 |
| 根据位置获取交易品种名称 | `symbol_name` | SymbolNameData（string） | index、selected |
| 在 Market Watch 中添加或移除 | `symbol_select` | SymbolSelectData（bool） | symbol、select |
| 检查数据是否已同步 | `symbol_is_synchronized` | SymbolIsSynchronizedData | 交易品种名称 |
| 获取单个 double 值 | `symbol_info_double` | SymbolInfoDoubleData | symbol、property enum |
| 获取单个 integer 值 | `symbol_info_integer` | SymbolInfoIntegerData | symbol、property enum |
| 获取单个 string 值 | `symbol_info_string` | SymbolInfoStringData | symbol、property enum |
| 获取当前 tick（BID/ASK/交易量） | `symbol_info_tick` | MrpcMqlTick | 交易品种名称 |
| 获取保证金率 | `symbol_info_margin_rate` | SymbolInfoMarginRateData | symbol、order_type |
| 获取报价时段 | `symbol_info_session_quote` | SymbolInfoSessionQuoteData | symbol、day、session_index |
| 获取交易时段 | `symbol_info_session_trade` | SymbolInfoSessionTradeData | symbol、day、session_index |
| 获取全部交易品种参数（推荐） | `symbol_params_many` | SymbolParamsManyData | symbol_name（可选）、分页参数 |

---

## ℹ️ 相关说明与注意事项

* **symbol_params_many** - 推荐用于一次获取多个属性（一次调用即可，无需逐个查询）。
* **BID 与 ASK** - BID 是卖出价，ASK 是买入价。Spread = ASK - BID。
* **DIGITS** - 交易品种价格的小数位数（例如 EURUSD 为 5 位：1.12345）。
* **SPREAD** - 当前 spread 的点数，而不是 pips（对于 5 位报价：1 pip = 10 points）。
* **Market Watch** - 交易品种必须在 Market Watch 中，才能获取价格。
* **同步状态** - 交易前请使用 `symbol_is_synchronized()` 检查同步状态。
* **时段时间** - 返回值是距午夜经过的秒数（可转换为时:分）。
* **Tick 数据** - 使用 `symbol_info_tick()` 获取实时价格快照。

---

## 🟢 最简示例

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 获取完整的交易品种参数（推荐）
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"Bid：{info.bid}，Ask：{info.ask}")
    print(f"Spread：{info.spread}，小数位数：{info.digits}")
    print(f"合约大小：{info.trade_contract_size}")
```

```python
# 获取当前 tick
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"Bid：{tick.bid}，Ask：{tick.ask}")
print(f"Spread：{tick.ask - tick.bid}")
```

```python
# 获取指定属性
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"Bid：{bid_data.value:.{digits_data.value}f}")
```

```python
# 检查交易品种是否存在
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD 存在（{'自定义' if data.is_custom else '标准'}交易品种）")
```

```python
# 获取 Market Watch 中的全部交易品种
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Market Watch 中的交易品种：{symbols}")
```

```python
# 将交易品种添加到 Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] 已将交易品种添加到 Market Watch")
```

```python
# 计算以 pips 表示的 spread
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread：{spread_pips:.1f} pips")
```

```python
# 获取带参数的全部交易品种
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"交易品种总数：{data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}：Bid={info.bid}，Ask={info.ask}，Spread={info.spread}")
```

```python
# 获取保证金率
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"初始保证金：{rates.initial_margin_rate}")
print(f"维持保证金：{rates.maintenance_margin_rate}")
```

```python
# 检查交易时间
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

from_hours = getattr(session, 'from').seconds // 3600
from_mins = (getattr(session, 'from').seconds % 3600) // 60
to_hours = session.to.seconds // 3600
to_mins = (session.to.seconds % 3600) // 60

print(f"星期一交易时段：{from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 另请参阅

* **账户信息：** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - 获取账户余额、净值和杠杆
* **持仓与订单：** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - 管理未平仓持仓和订单
* **交易操作：** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - 下单和管理交易
