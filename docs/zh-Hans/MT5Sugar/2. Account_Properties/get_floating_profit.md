# 获取浮动利润（`get_floating_profit`）

> **Sugar 方法：** 返回所有未平仓持仓的未实现 P/L 总额。

**API 信息：**

* **方法：** `sugar.get_floating_profit()`
* **返回值：** 浮动利润/亏损（`float`）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ 输入/输出

| 输入 | 类型 | 说明 |
|-------|------|-------------|
| *无* | - | 无需参数 |

| 输出 | 类型 | 说明 |
|--------|------|-------------|
| `profit` | `float` | 浮动利润总额（正数）或亏损总额（负数） |

---

## 🏛️ 基本说明

* **是什么：** 所有未平仓持仓的未实现利润/亏损之和。
* **为什么需要：** 无需平仓即可跟踪实时表现。
* **公式：** Floating P/L = Equity - Balance

---

## ⚡ 内部实现

```
MT5Sugar.get_floating_profit()
    ↓ 调用
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ 调用
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**执行过程：**

1. **Sugar 层：** 使用 ACCOUNT_PROFIT 常量调用 service
2. **Service 层：** 从 account 请求利润属性
3. **Account 层：** 通过 gRPC 调用终端
4. **结果：** 返回所有未平仓持仓的 P/L 总额，每个 tick 更新一次

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:439`
- Service：`src/pymt5/mt5_service.py:298`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## 适用场景

**跟踪表现** - 不平仓也能监控利润

**风险管理** - 检查亏损是否超过限制

**止盈决策** - 判断何时平掉盈利持仓

**止损监控** - 跟踪亏损是否仍在可接受范围内

**面板展示** - 显示账户实时 P/L

---

## 🔗 使用示例

### 1) 基本浮动 P/L 检查

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"利润：+${profit:.2f}")
else:
    print(f"亏损：${profit:.2f}")

# 输出：Profit: +$125.50
```

---

### 2) 对照余额跟踪表现

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# 校验：equity 应等于 balance + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"初始余额：  ${balance:.2f}")
print(f"浮动 P/L：  ${floating_pl:+.2f}")
print(f"当前净值：  ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"收益率：    {profit_percent:+.2f}%")
```

---

### 3) 风险管理 - 超过亏损上限时平仓

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"余额：      ${balance:.2f}")
print(f"浮动 P/L：  ${floating_pl:+.2f}")
print(f"最大亏损：  -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("已超过亏损上限，正在平掉所有持仓")
    await sugar.close_all_positions()
```

---

## 相关方法

**P/L 跟踪方法：**

* `get_balance()` - 初始资金 + 已平仓交易结果
* `get_equity()` - 余额 + 浮动 P/L
* `get_total_profit()` - `get_floating_profit()` 的别名
* `get_profit_by_symbol()` - 指定 symbol 的 P/L
* `get_profit()` - 指定周期内的历史利润

**P/L 之间的关系：**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# 以下关系成立：
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## 常见问题

### 1) 混淆浮动利润和已实现利润

```python
# 错误 - 浮动利润尚未实现
floating_pl = await sugar.get_floating_profit()
print(f"我赚了 ${floating_pl:.2f}")  # 还不能这么说！

# 正确 - 持仓平仓后才实现利润
balance_before = await sugar.get_balance()
# ... 平掉持仓 ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"已实现利润：${realized_profit:.2f}")
```

### 2) 没有处理负数

```python
# 错误 - 假设利润总是正数
profit = await sugar.get_floating_profit()
print(f"利润：${profit:.2f}")  # 数值为负时会让人困惑！

# 正确 - 明确显示正负
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"利润：+${profit:.2f}")
else:
    print(f"亏损：${profit:.2f}")
```

---

## 实用技巧

1. **实时更新** - 浮动 P/L 会随每次价格 tick 变化

2. **平仓前尚未实现** - 浮动利润可能在平仓前消失

3. **用于监控** - 可跟踪浮动 P/L，但不要只凭它做决定

4. **净值公式** - Equity = Balance + Floating P/L（始终成立）

5. **按 symbol 跟踪** - 单独查看某个 symbol 时使用 `get_profit_by_symbol()`

---

## 📚 另请参阅

- [get_equity](get_equity.md) - 获取净值（余额 + 浮动 P/L）
- [get_balance](get_balance.md) - 获取当前账户余额
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - 获取指定 symbol 的利润

