# 获取账户净值（`get_equity`）

> **Sugar 方法：** 通过一次简洁调用获取当前净值（余额 + 浮动 P/L）。

**API 信息：**

* **方法：** `sugar.get_equity()`
* **返回值：** 当前净值（`float`）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def get_equity(self) -> float
```

---

## ℹ️ 输入/输出

| 输入 | 类型 | 说明 |
|-------|------|-------------|
| *无* | - | 无需参数 |

| 输出 | 类型 | 说明 |
|--------|------|-------------|
| `equity` | `float` | 当前净值（余额 + 浮动利润） |

---

## 🏛️ 基本说明

* **是什么：** 包含未平仓持仓浮动利润/亏损的当前账户价值。
* **为什么需要：** 查看实时账户价值、计算保证金水平、管理风险。
* **公式：** Equity = Balance + Floating Profit - Floating Loss

---

## ⚡ 内部实现

```
MT5Sugar.get_equity()
    ↓ 调用
MT5Service.get_account_summary()
    ↓ 调用
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**执行过程：**

1. **Sugar 层：** 简单异步方法，提取 equity 字段
2. **Service 层：** 返回 AccountSummary 数据类
3. **Account 层：** 通过 gRPC 调用终端
4. **结果：** 余额加上所有未平仓持仓的 P/L

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:396`
- Service：`src/pymt5/mt5_service.py:254`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## 适用场景

**风险管理** - 计算保证金水平和可用资金

**持仓监控** - 跟踪账户实时价值

**预防强制平仓** - 监控净值，避免触发 margin call

**表现跟踪** - 查看包含未平仓交易的账户总值

**交易前检查** - 确认净值足以建立新持仓

---

## 🔗 使用示例

### 1) 基本用法

```python
equity = await sugar.get_equity()
print(f"净值：${equity:.2f}")
# 输出：Equity: $10250.50
```

---

### 2) 比较余额和净值

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"余额：      ${balance:.2f}")
print(f"净值：      ${equity:.2f}")
print(f"浮动 P/L：  ${floating_pl:+.2f}")

# 输出：
# Balance:      $10000.00
# Equity:       $10250.50
# Floating P/L: +$250.50
```

---

### 3) 监控保证金水平

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"净值：        ${equity:.2f}")
    print(f"保证金：      ${margin:.2f}")
    print(f"保证金水平：  {margin_level:.2f}%")

    if margin_level < 100:
        print("警告：保证金水平偏低！")
```

---

## 相关方法

**账户价值相关方法：**

* `get_balance()` - 不包含未平仓持仓的余额
* `get_floating_profit()` - 只返回未平仓持仓的 P/L
* `get_margin()` - 已用保证金
* `get_margin_level()` - 保证金水平百分比
* `get_account_info()` - 一次获取全部账户信息

**主要区别：**
```python
# Balance：账户余额和已平仓交易的结果
balance = await sugar.get_balance()

# Equity：余额 + 浮动 P/L（当前账户价值）
equity = await sugar.get_equity()

# 两者之差就是未平仓持仓的 P/L
floating = equity - balance
```

---

## 常见问题

### 1) 检查保证金时使用余额而不是净值

```python
# 错误 - 余额没有反映未平仓持仓
balance = await sugar.get_balance()
if balance < 1000:
    print("资金不足")  # 判断可能不准确！

# 正确 - equity 显示账户实际价值
equity = await sugar.get_equity()
if equity < 1000:
    print("资金不足")  # 判断更准确
```

### 2) 忽略浮动亏损

```python
# 错误 - 只检查余额
balance = await sugar.get_balance()
print(f"我的资金有 ${balance:.2f}")  # 持仓亏损时会产生误导

# 正确 - 用 equity 查看当前情况
equity = await sugar.get_equity()
print(f"当前账户价值：${equity:.2f}")  # 显示账户实际状况
```

---

## 实用技巧

1. **Equity 反映当前情况** - 查看当前账户价值时始终使用净值

2. **保证金水平公式** - (Equity / Margin) * 100

3. **留意 stop-out** - 保证金水平低于经纪商阈值（通常为 20% 到 50%）时，经纪商会平仓

4. **使用 get_account_info()** - 一次读取净值、余额和保证金

5. **跟踪净值变化** - 持续监控净值以衡量表现

---

## 📚 另请参阅

- [get_balance](get_balance.md) - 获取当前账户余额
- [get_floating_profit](get_floating_profit.md) - 获取当前浮动利润/亏损
- [get_margin_level](get_margin_level.md) - 获取保证金水平百分比

