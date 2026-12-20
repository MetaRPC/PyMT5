# 获取 BID 价格（`get_bid`）

> **Sugar 方法：** 获取指定 symbol 当前的 BID 价格。

**API 信息：**

* **方法：** `sugar.get_bid(symbol)`
* **返回值：** BID 价格（`float`）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ 输入/输出

| 输入 | 类型 | 说明 |
|-------|------|-------------|
| `symbol` | `Optional[str]` | 交易 symbol（例如 "EURUSD"）。为 None 时使用 default_symbol |

| 输出 | 类型 | 说明 |
|--------|------|-------------|
| `bid` | `float` | 当前 BID 价格 |

---

## 🏛️ 基本说明

* **是什么：** BID 价格，也就是 SELL（平多/开空）时的成交价格。
* **为什么需要：** 查看当前市场价格、计算入场/出场点位。
* **请记住：** BID 始终低于 ASK（Spread = ASK - BID）

---

## ⚡ 内部实现

```
MT5Sugar.get_bid(symbol)
    ↓ 调用
MT5Service.get_symbol_tick(symbol)
    ↓ 调用
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**执行过程：**

1. **Sugar 层：** 校验 symbol，并从 tick 中提取 bid 字段
2. **Service 层：** 返回 SymbolTick 数据类
3. **Account 层：** 通过 gRPC 获取最近的 tick
4. **结果：** 当前 BID 价格

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:488`
- Service：`src/pymt5/mt5_service.py:680`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## 适用场景

**平掉多头持仓** - 按 BID 价格卖出

**开立空头持仓** - 空头的入场价格

**监控价格** - 跟踪当前市场价格

**计算 Spread** - 比较 BID 和 ASK

**校验订单** - 检查价格是否合适

---

## 🔗 使用示例

### 1) 获取当前 BID 价格

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID：{bid:.5f}")
# 输出：EURUSD BID: 1.08530
```

---

### 2) 平多前检查价格是否合适

```python
# 你的多头持仓开仓价为 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"已达到目标！利润：{profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"继续等待……当前利润：{profit_pips:.1f} pips")
```

---

### 3) 计算 Spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # 转换为 pips

print(f"BID：    {bid:.5f}")
print(f"ASK：    {ask:.5f}")
print(f"Spread： {spread:.1f} pips")
```

---

## 相关方法

**价格方法：**

* `get_ask()` - ASK 价格（买入价）
* `get_spread()` - Spread（点数）
* `get_price_info()` - 完整价格信息（BID、ASK、Spread、时间）
* `wait_for_price()` - 等待价格更新

**BID 与 ASK：**

```python
# BID = 卖出成交价（平多、开空）
bid = await sugar.get_bid("EURUSD")

# ASK = 买入成交价（开多、平空）
ask = await sugar.get_ask("EURUSD")

# Spread = 经纪商收取的价差成本
spread = ask - bid
```

---

## 常见问题

### 1) 需要 ASK 时却使用 BID

```python
# 错误 - 用 BID 开立多头持仓
bid = await sugar.get_bid("EURUSD")
# 多头持仓按 ASK 开仓，不是 BID！

# 正确 - 开多时使用 ASK
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) 没有指定 symbol

```python
# 错误 - 没有设置默认 symbol
sugar = MT5Sugar(service)  # 没有 default_symbol
bid = await sugar.get_bid()  # ValueError！

# 正确 - 指定 symbol 或设置默认值
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # 可以正常获取
# 或者
bid = await sugar.get_bid("EURUSD")  # 始终有效
```

---

## 实用技巧

1. **平多时看 BID** - 按 BID 价格卖出

2. **开空时看 BID** - 空头按 BID 价格入场

3. **BID 始终低于 ASK** - BID + Spread = ASK

4. **使用 get_price_info()** - 一次获取 BID、ASK 和 Spread

5. **实时更新** - 价格随每个 tick 变化

---

## 📚 另请参阅

- [get_ask](get_ask.md) - 获取 ASK 价格
- [get_spread](get_spread.md) - 获取 Bid-Ask Spread
- [get_price_info](get_price_info.md) - 一次获取 BID、ASK 和 Spread

