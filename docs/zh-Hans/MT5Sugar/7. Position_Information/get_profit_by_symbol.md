# 按 symbol 获取盈亏（`get_profit_by_symbol`）

> **Sugar 方法：**返回指定 symbol 的未实现盈亏总额。

**API 信息：**

* **方法：**`sugar.get_profit_by_symbol(symbol)`
* **返回值：**该 symbol 的浮动 P&L 总额，类型为 float
* **层级：**HIGH (MT5Sugar)

---

## 方法签名

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 描述 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 是 | - | 交易 symbol（例如 `"EURUSD"`） |

---

## 返回值

| 类型 | 描述 |
|------|-------------|
| `float` | 账户货币计价的该 symbol 浮动 P&L 总额（正数表示盈利，负数表示亏损） |

---

## 🏛️ 核心要点

**功能：**

- 汇总指定 symbol 所有头寸的 profit/loss
- 返回该 symbol 的未实现 P&L 总额
- 该 symbol 没有头寸时返回 0.0
- 金额以账户货币计价

**主要行为：**

- symbol 匹配区分大小写
- 同时统计 BUY 和 SELL 头寸
- 没有匹配头寸时返回 0.0
- 只统计浮动（未实现）P&L

---

## ⚡ 内部调用流程

```
MT5Sugar.get_profit_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters by symbol
    ↓ sums pos.profit where pos.symbol == symbol
    ↓ returns total
```

**调用链：**

1. Sugar 调用 Service.get_opened_orders()
2. Sugar 按 symbol 筛选 position_infos
3. 汇总匹配头寸的 pos.profit
4. 返回总和（没有匹配项时为 0.0）

**相关文件：**
- Sugar：`src/pymt5/mt5_sugar.py:1383`
- Service：`src/pymt5/mt5_service.py:742`

---

## 适用场景

**在以下情况使用 `get_profit_by_symbol()`：**

- 监控特定 symbol 的交易表现
- 按 symbol 管理风险
- 比较不同 symbol 的盈利情况
- 执行围绕特定 symbol 的策略

**以下情况不建议使用：**

- 需要所有 symbol 的总盈利时（使用 `get_total_profit()`）
- 需要某个头寸的盈利时（使用 `position.profit`）
- 需要已实现盈利时（使用历史记录相关方法）

---

## 🔗 示例

### 示例 1：查看某个 symbol 的基本 P&L

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 获取 EURUSD 的盈利
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD 盈利：${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD 亏损：${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD 持平或没有头寸")
```

### 示例 2：比较不同 symbol 的表现

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("Symbol 表现：")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "盈利" if profit > 0 else "亏损"
            print(f"  {symbol}: ${profit:+.2f}（{status}）")
        else:
            print(f"  {symbol}: 没有头寸")
```

### 示例 3：按 symbol 设置止损阈值

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # 亏损超过 $50 时平掉 EURUSD 头寸

    # 开立 EURUSD 头寸
    await sugar.buy_market(symbol, volume=0.1)

    print(f"正在监控 {symbol}，最大亏损为 ${max_loss}……")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L：${profit:.2f}")

        if profit <= max_loss:
            print(f"已达到最大亏损，正在平掉所有 {symbol} 头寸")

            # 平掉该 symbol 的所有头寸
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"已平掉 {closed} 个 {symbol} 头寸")
            break

        await asyncio.sleep(5)
```

---

## 常见问题

**问题 1：symbol 区分大小写**
```python
# 错误：symbol 的大小写必须一致
profit = await sugar.get_profit_by_symbol("eurusd")
# 如果头寸对应的是 "EURUSD"，这里会返回 0.0
```

**解决方法：**使用大写的 symbol
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**问题 2：预期返回 None，而不是 0**
```python
# 没有头寸时返回 0.0，而不是 None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 会被视为 False
    print("存在盈利或亏损")
```

**解决方法：**显式比较数值
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L：${profit:.2f}")
else:
    print("EURUSD 无净盈亏或没有头寸")
```

**问题 3：没有先检查是否存在头寸**
```python
# 查询没有头寸的 symbol 的盈亏
profit = await sugar.get_profit_by_symbol("XAUUSD")
# 返回 0.0，无法区分以下两种情况：
# 1. 没有头寸
# 2. 头寸盈亏平衡
```

**解决方法：**先检查头寸数量
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD 有 {count} 个头寸：${profit:.2f}")
else:
    print("没有 XAUUSD 头寸")
```

---

## 实用技巧

**技巧 1：找出表现最好和最差的 symbol**
```python
# 获取所有正在交易的 symbol
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# 找出表现最佳的 symbol
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"最佳：{best_symbol}（${profits[best_symbol]:.2f}）")
print(f"最差：{worst_symbol}（${profits[worst_symbol]:.2f}）")
```

**技巧 2：同时查看 symbol 风险敞口和 P&L**
```python
async def symbol_exposure(sugar, symbol):
    """获取 symbol 风险敞口的完整信息。"""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# 用法
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}：{exposure['count']} 个头寸，"
      f"{exposure['volume']} lots，${exposure['profit']:.2f}")
```

**技巧 3：symbol 亏损时平仓**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """当 symbol 的亏损超过阈值时平掉其头寸。"""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"已平掉 {closed} 个 {symbol} 头寸（亏损：${profit:.2f}）")
```

---

## 📚 另请参阅

- [get_total_profit](get_total_profit.md) - 获取所有 symbol 的总盈亏
- [get_positions_by_symbol](get_positions_by_symbol.md) - 获取指定 symbol 的头寸
- [count_open_positions](count_open_positions.md) - 按 symbol 统计头寸
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - 平掉该 symbol 的所有头寸
