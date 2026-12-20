# 获取可用保证金（`get_free_margin`）

> **Sugar 方法：** 通过一次简洁调用获取可用于开立新持仓的保证金。

**API 信息：**

* **方法：** `sugar.get_free_margin()`
* **返回值：** 可用保证金（`float`）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ 输入/输出

| 输入 | 类型 | 说明 |
|-------|------|-------------|
| *无* | - | 无需参数 |

| 输出 | 类型 | 说明 |
|--------|------|-------------|
| `free_margin` | `float` | 可用于交易的保证金 |

---

## 🏛️ 基本说明

* **是什么：** 净值减去已用保证金后，剩余可用于开立新持仓的资金。
* **为什么需要：** 开仓前确认保证金是否充足。
* **公式：** Free Margin = Equity - Used Margin

---

## ⚡ 内部实现

```
MT5Sugar.get_free_margin()
    ↓ 调用
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ 调用
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**执行过程：**

1. **Sugar 层：** 使用 ACCOUNT_MARGIN_FREE 常量调用 service
2. **Service 层：** 从 account 请求指定属性
3. **Account 层：** 使用属性枚举通过 gRPC 调用终端
4. **结果：** MT5 计算并返回可用保证金

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:417`
- Service：`src/pymt5/mt5_service.py:298`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## 适用场景

**交易前** - 开立新持仓前务必检查

**持仓规模** - 计算安全的最大交易量

**风险管理** - 确保留有充足的保证金缓冲

**多笔订单** - 核对计划交易所需的保证金

**避免下单失败** - 避免出现“资金不足”错误

---

## 🔗 使用示例

### 1) 开仓前检查

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("可用保证金不足，无法交易")
    return

# 可以继续交易
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) 计算最大持仓规模

```python
free_margin = await sugar.get_free_margin()
# 假设 1 lot 大约需要 1000 的保证金
max_lots = free_margin / 1000

print(f"可用保证金：${free_margin:.2f}")
print(f"最大手数：  {max_lots:.2f}")

# 更推荐：使用 calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) 监控保证金状况

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"净值：        ${equity:.2f}")
print(f"已用保证金：  ${margin:.2f}")
print(f"可用保证金：  ${free_margin:.2f}")
print(f"保证金水平：  {margin_level:.0f}%")

if free_margin < 500:
    print("警告：可用保证金偏低！")
```

---

## 相关方法

**保证金相关方法：**

* `get_margin()` - 当前已用保证金
* `get_equity()` - 账户总价值
* `get_margin_level()` - 保证金水平百分比
* `calculate_required_margin()` - 计算计划交易所需保证金
* `can_open_position()` - 检查交易是否可执行

**保证金检查方式：**
```python
# 手动检查
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # 保证金充足，可以交易
    pass

# 或者使用辅助方法
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## 常见问题

### 1) 交易前没有检查保证金

```python
# 错误 - 没有检查保证金就下单
ticket = await sugar.buy_market("EURUSD", 1.0)  # 可能失败！

# 正确 - 先确认可用保证金
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # 粗略估算
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) 使用过期的保证金数据

```python
# 错误 - 只检查一次，之后重复使用
free_margin = await sugar.get_free_margin()
# ... 过一段时间 ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # 保证金可能已经变化！

# 正确 - 每次交易前都检查
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## 实用技巧

1. **每次都检查** - 未确认可用保证金前不要交易

2. **使用 calculate_required_margin()** - 比粗略估算更准确

3. **预留缓冲** - 不要用尽全部可用保证金，留出 20% 到 30% 的安全空间

4. **保证金会变化** - 可用保证金会随每次价格 tick 更新

5. **使用 can_open_position()** - 同时检查保证金及其他条件

---

## 📚 另请参阅

- [get_margin](get_margin.md) - 获取已用保证金
- [get_margin_level](get_margin_level.md) - 获取保证金水平百分比
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - 计算交易所需保证金

