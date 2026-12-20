# 获取已用保证金（`get_margin`）

> **Sugar 方法：** 通过一次简洁调用获取当前已用保证金（被冻结的资金）。

**API 信息：**

* **方法：** `sugar.get_margin()`
* **返回值：** 已用保证金（`float`）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def get_margin(self) -> float
```

---

## ℹ️ 输入/输出

| 输入 | 类型 | 说明 |
|-------|------|-------------|
| *无* | - | 无需参数 |

| 输出 | 类型 | 说明 |
|--------|------|-------------|
| `margin` | `float` | 当前已用保证金 |

---

## 🏛️ 基本说明

* **是什么：** 所有未平仓持仓占用的保证金总额。
* **为什么需要：** 开立新交易前检查可用保证金，计算保证金水平。
* **公式：** 维持当前未平仓持仓所需的保证金总额。

---

## ⚡ 内部实现

```
MT5Sugar.get_margin()
    ↓ 调用
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ 调用
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**执行过程：**

1. **Sugar 层：** 使用 ACCOUNT_MARGIN 常量调用 service
2. **Service 层：** 使用保证金的 property_id 调用 account
3. **Account 层：** 通过 gRPC 和指定属性枚举调用终端
4. **结果：** 以 float 形式返回已用保证金

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:406`
- Service：`src/pymt5/mt5_service.py:298`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## 适用场景

**交易前** - 检查是否有足够的可用保证金开立新持仓

**风险管理** - 监控保证金占账户资金的比例

**计算保证金水平** - 计算 (Equity / Margin) * 100

**确定持仓规模** - 确保不超过保证金限制

**多笔持仓** - 跟踪保证金占用总额

---

## 🔗 使用示例

### 1) 基本用法

```python
margin = await sugar.get_margin()
print(f"已用保证金：${margin:.2f}")
# 输出：Used Margin: $500.00
```

---

### 2) 交易前检查可用保证金

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"净值：        ${equity:.2f}")
print(f"已用保证金：  ${margin:.2f}")
print(f"可用保证金：  ${free_margin:.2f}")

if free_margin < 100:
    print("可用保证金不足，无法交易")
```

---

### 3) 计算保证金水平

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"保证金水平：{margin_level:.2f}%")

    if margin_level < 200:
        print("警告：保证金水平偏低")
    elif margin_level < 100:
        print("危险：有触发 stop-out 的风险！")
else:
    print("没有未平仓持仓")
```

---

## 相关方法

**保证金相关方法：**

* `get_free_margin()` - 可用于交易的保证金
* `get_margin_level()` - 保证金水平百分比
* `get_equity()` - 当前账户价值
* `calculate_required_margin()` - 计算计划交易所需保证金
* `get_account_info()` - 获取包含保证金在内的全部账户信息

**保证金计算：**

```python
# 手动计算
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# 或使用专门的方法
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## 常见问题

### 1) 把保证金和余额混为一谈

```python
# 错误 - margin 不是余额
margin = await sugar.get_margin()
print(f"我有 ${margin:.2f}")  # 这部分资金已被占用，不能作为可用资金！

# 正确 - 使用 balance 或 equity
balance = await sugar.get_balance()
print(f"余额：${balance:.2f}")
```

### 2) 交易前不检查保证金

```python
# 错误 - 没有检查保证金就开仓
ticket = await sugar.buy_market("EURUSD", 1.0)  # 可能失败！

# 正确 - 先核对可用保证金
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("保证金不足")
```

---

## 实用技巧

1. **已用保证金为零 = 没有占用保证金** - 没有未平仓持仓时，保证金为 0

2. **杠杆影响保证金** - 杠杆越低，所需保证金越多

3. **留意保证金水平** - 为确保安全，保证金水平应保持在 200% 以上

4. **使用 get_free_margin()** - 比自行计算 equity - margin 更简单

5. **交易前先计算** - 使用 `calculate_required_margin()` 规划交易

---

## 📚 另请参阅

- [get_free_margin](get_free_margin.md) - 获取可用于交易的保证金
- [get_margin_level](get_margin_level.md) - 获取保证金水平百分比
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - 计算交易所需保证金

