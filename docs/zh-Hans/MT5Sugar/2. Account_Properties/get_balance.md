# 获取账户余额（`get_balance`）

> **Sugar 方法：** 通过一次简洁调用获取当前账户余额。

**API 信息：**

* **方法：** `sugar.get_balance()`
* **返回值：** 当前余额（`float`）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def get_balance(self) -> float
```

---

## ℹ️ 输入/输出

| 输入 | 类型 | 说明 |
|-------|------|-------------|
| *无* | - | 无需参数 |

| 输出 | 类型 | 说明 |
|--------|------|-------------|
| `balance` | `float` | 当前账户余额 |

---

## 🏛️ 基本说明

* **是什么：** 获取账户余额，也就是计算未平仓持仓之前的账户资金。
* **为什么需要：** 检查可用资金、计算风险金额、交易前进行校验。
* **合理性检查：** Balance <= Equity（净值包含浮动 P/L）。

---

## ⚡ 内部实现

此方法展示了三层架构如何协同工作：

```
MT5Sugar.get_balance()
    ↓ 调用
MT5Service.get_account_summary()
    ↓ 调用
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**执行过程：**

1. **Sugar 层：** 无参数的简单异步方法
2. **Service 层：** 调用 `account_summary()`，并从 AccountSummary 数据类中提取 `balance` 字段
3. **Account 层：** 向 MT5 终端发起 gRPC 调用，返回 protobuf Data 对象
4. **结果：** 返回可直接使用的 float 数值

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:386`
- Service：`src/pymt5/mt5_service.py:254`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## 适用场景

**交易前** - 检查资金是否充足

**风险计算** - 根据余额计算持仓规模

**监控** - 跟踪账户金额

**报告** - 生成账户报告

**校验** - 确认交易资金充足

---

## 🔗 使用示例

### 1) 基本用法

```python
balance = await sugar.get_balance()
print(f"余额：${balance:.2f}")
# 输出：Balance: $10000.00
```

---

### 2) 交易前检查余额

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("账户余额不足，无法交易")
    return

print("余额充足，继续交易")
```

---

### 3) 计算风险金额

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"余额：      ${balance:.2f}")
print(f"风险（2%）： ${risk_amount:.2f}")

# 更推荐：使用 calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"手数：      {lot_size:.2f}")
```

---

## 相关方法

**其他余额相关方法：**

* `get_equity()` - 余额 + 浮动 P/L
* `get_margin()` - 已用保证金
* `get_free_margin()` - 可用于交易的保证金
* `get_floating_profit()` - 当前浮动利润/亏损
* `get_account_info()` - 一次获取全部账户信息

**推荐用法：**

```python
# 不必分别调用 get_balance、get_equity 等方法：
account_info = await sugar.get_account_info()
# 现在可以读取 balance、equity、margin、free_margin、profit 等
```

---

## 常见问题

### 1) 混淆 Balance 和 Equity

```python
# 错误 - 需要净值时却读取余额
balance = await sugar.get_balance()  # 不包含未平仓持仓！

# 正确 - 使用 Equity 查看账户总价值
equity = await sugar.get_equity()  # 包含浮动 P/L
```

### 2) 忘记使用 await

```python
# 错误 - 忘记 await
balance = sugar.get_balance()  # 返回 coroutine，不是 float！

# 正确 - 调用异步方法时始终使用 await
balance = await sugar.get_balance()
```

---

## 实用技巧

1. **使用 get_account_info()** - 比多次单独调用更高效

2. **用余额计算风险** - 计算持仓规模时使用 balance，而不是 equity

3. **交易前检查** - 始终确认资金充足

4. **跟踪变化** - 监控余额以衡量交易表现

5. **净值反映当前状态** - Balance 记录账户余额，Equity 反映当前账户价值

---

## 📚 另请参阅

- [get_equity](get_equity.md) - 获取净值（余额 + 浮动 P/L）
- [get_account_info](get_account_info.md) - 一次获取全部账户信息

