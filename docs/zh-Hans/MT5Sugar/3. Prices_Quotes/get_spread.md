# 获取 Spread（`get_spread`）

> **Sugar 方法：** 获取当前 Spread（ASK - BID），单位为价格。

**API 信息：**

* **方法：** `sugar.get_spread(symbol)`
* **返回值：** Spread（`float`，价格单位，不是 pips）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ 输入/输出

| 输入 | 类型 | 说明 |
|-------|------|-------------|
| `symbol` | `Optional[str]` | 交易 symbol（例如 "EURUSD"）。为 None 时使用 default_symbol |

| 输出 | 类型 | 说明 |
|--------|------|-------------|
| `spread` | `float` | 当前 Spread（ASK - BID），单位为价格 |

---

## 🏛️ 基本说明

* **是什么：** Spread = ASK - BID，是每笔交易的经纪商成本。
* **为什么需要：** 评估交易成本，选择 Spread 较低的时段。
* **公式：** Spread（pips）= (ASK - BID) × 10000（EURUSD）

---

## ⚡ 内部实现

```
MT5Sugar.get_spread(symbol)
    ↓ 调用
MT5Service.get_symbol_tick(symbol)
    ↓ 调用
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**计算方式：** Sugar 层计算 `tick.ask - tick.bid`

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:516`
- Service：`src/pymt5/mt5_service.py:680`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## 适用场景

**成本分析** - 了解交易成本

**选择交易时机** - 选择 Spread 较低的时段

**比较经纪商** - 比较交易执行成本

**Scalping** - 对短线策略至关重要

**风险计算** - 在 P/L 计算中考虑 Spread

---

## 🔗 使用示例

### 1) 检查当前 Spread

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # 转换为 pips

print(f"EURUSD Spread：{spread:.5f}")
print(f"Spread（pips）：{spread_pips:.1f}")
# 输出：Spread (pips): 1.2
```

---

### 2) 交易前等待较低的 Spread

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Spread 合适：{spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread 太大：{spread_pips:.1f} pips，继续等待")
```

---

### 3) 计算盈亏平衡价格

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# 按 ASK 买入后，价格必须上涨一个 Spread 才能回本
breakeven = ask + spread

print(f"入场价（ASK）： {ask:.5f}")
print(f"Spread：       {spread:.5f}")
print(f"盈亏平衡价：   {breakeven:.5f}")
print(f"价格需上涨 {spread * 10000:.1f} pips 才能盈利")
```

---

## 相关方法

**价格方法：**

* `get_bid()` - BID 价格
* `get_ask()` - ASK 价格
* `get_price_info()` - 包含 Spread 的完整价格信息
* `get_symbol_info()` - symbol 参数，包括常见 Spread

**手动计算：**

```python
# 此方法会自动执行以下计算：
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# 也可以直接调用 get_spread()：
spread = await sugar.get_spread("EURUSD")
```

---

## 常见问题

### 1) 把价格单位和 pips 混淆

```python
# 错误 - Spread 的单位是价格，不是 pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread：{spread} pips")  # 错误！显示的是 0.00012，不是 1.2

# 正确 - 转换为 pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread：{spread_pips:.1f} pips")
```

### 2) 计算利润时没有考虑 Spread

```python
# 错误 - 忽略 Spread
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # 没有考虑 Spread！

# 正确 - Spread 已经计入买卖价格
# 按 ASK 买入，再按 BID 卖出时，Spread 会自动形成成本
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # 已包含 Spread 成本
```

---

## 实用技巧

1. **Spread 会随时段变化** - 流动性较低时（新闻发布、市场开盘/收盘）Spread 会扩大

2. **越低越好** - EURUSD 常见 Spread：0.5 到 2 pips

3. **容易忽略的成本** - 每笔交易都会产生 Spread 成本

4. **可能影响 Scalping 盈利** - Spread 较大时，短线交易可能无利可图

5. **使用 get_price_info()** - 一次调用即可获取 BID、ASK 和 Spread

---

## 📚 另请参阅

- [get_bid](get_bid.md) - 获取 BID 价格
- [get_ask](get_ask.md) - 获取 ASK 价格
- [get_price_info](get_price_info.md) - 一次获取 BID、ASK 和 Spread

