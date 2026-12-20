# 获取 ASK 价格（`get_ask`）

> **Sugar 方法：** 获取指定 symbol 当前的 ASK 价格。

**API 信息：**

* **方法：** `sugar.get_ask(symbol)`
* **返回值：** ASK 价格（`float`）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ 输入/输出

| 输入 | 类型 | 说明 |
|-------|------|-------------|
| `symbol` | `Optional[str]` | 交易 symbol（例如 "EURUSD"）。为 None 时使用 default_symbol |

| 输出 | 类型 | 说明 |
|--------|------|-------------|
| `ask` | `float` | 当前 ASK 价格 |

---

## 🏛️ 基本说明

* **是什么：** ASK 价格，也就是 BUY（开多/平空）时的成交价格。
* **为什么需要：** 开立多头持仓、平掉空头持仓、检查成交价格。
* **请记住：** ASK 始终高于 BID（你需要支付 Spread）

---

## ⚡ 内部实现

```
MT5Sugar.get_ask(symbol)
    ↓ 调用
MT5Service.get_symbol_tick(symbol)
    ↓ 调用
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:502`
- Service：`src/pymt5/mt5_service.py:680`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## 适用场景

**开立多头持仓** - 按 ASK 价格买入

**平掉空头持仓** - 空头平仓时的价格

**计算入场成本** - ASK + Spread

**监控 Spread** - ASK - BID

**校验订单** - 确认价格是否合适

---

## 🔗 使用示例

### 1) 按当前 ASK 价格开多

```python
ask = await sugar.get_ask("EURUSD")
print(f"按 ASK 开多：{ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# 持仓按 ASK 价格开立
```

---

### 2) 计算包含 Spread 的入场成本

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID：    {bid:.5f}")
print(f"ASK：    {ask:.5f}")
print(f"Spread： {spread:.5f}")
print(f"成本：   ASK + Spread = {ask:.5f}")
```

---

### 3) 等待更合适的 ASK 价格

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"价格合适！ASK：{ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## 相关方法

**价格方法：**

* `get_bid()` - BID 价格（卖出价）
* `get_spread()` - Spread（点数）
* `get_price_info()` - 完整价格信息
* `wait_for_price()` - 等待价格更新

**价格关系：**
```python
# ASK = 买入成交价
ask = await sugar.get_ask("EURUSD")

# BID = 卖出成交价
bid = await sugar.get_bid("EURUSD")

# 始终成立：
assert ask > bid
```

---

## 常见问题

### 1) 需要 BID 时却使用 ASK

```python
# 错误 - 用 ASK 平多
ask = await sugar.get_ask("EURUSD")
# 多头持仓按 BID 平仓，不是 ASK！

# 正确 - 按 BID 平多
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) 忘记考虑 Spread 成本

```python
# 错误 - 没有考虑 Spread
ask = await sugar.get_ask("EURUSD")
# 价格至少需要移动相当于 Spread 的幅度才能回本！

# 正确 - 把 Spread 纳入计算
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"至少需要 {spread_pips:.1f} pips 才能回本")
```

---

## 实用技巧

1. **开多时看 ASK** - 按 ASK 价格买入

2. **平空时看 ASK** - 空头按 ASK 价格平仓

3. **ASK 始终高于 BID** - ASK = BID + Spread

4. **Spread 是交易成本** - 盈利前必须先覆盖 Spread

5. **使用 get_price_info()** - 一次获取 BID 和 ASK

---

## 📚 另请参阅

- [get_bid](get_bid.md) - 获取 BID 价格
- [get_spread](get_spread.md) - 获取 Bid-Ask Spread
- [get_price_info](get_price_info.md) - 一次获取 BID、ASK 和 Spread

