# 获取保证金水平（`get_margin_level`）

> **Sugar 方法：** 通过一次简洁调用获取保证金水平百分比（Equity/Margin × 100）。

**API 信息：**

* **方法：** `sugar.get_margin_level()`
* **返回值：** 保证金水平（`float`，百分比）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ 输入/输出

| 输入 | 类型 | 说明 |
|-------|------|-------------|
| *无* | - | 无需参数 |

| 输出 | 类型 | 说明 |
|--------|------|-------------|
| `margin_level` | `float` | 保证金水平百分比 |

---

## 🏛️ 基本说明

* **是什么：** 净值与已用保证金的比率，以百分比表示。
* **为什么需要：** 监控账户状况，避免触发 margin call。
* **公式：** Margin Level = (Equity / Used Margin) × 100

---

## ⚡ 内部实现

```
MT5Sugar.get_margin_level()
    ↓ 调用
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ 调用
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**执行过程：**

1. **Sugar 层：** 使用 ACCOUNT_MARGIN_LEVEL 常量调用 service
2. **Service 层：** 请求保证金水平属性
3. **Account 层：** 通过 gRPC 调用终端
4. **结果：** 返回 MT5 预先计算的保证金水平

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:428`
- Service：`src/pymt5/mt5_service.py:298`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## 适用场景

**风险监控** - 持续检查账户是否安全

**预防 stop-out** - 避免持仓被强制平仓

**持仓管理** - 决定何时平仓或减少持仓

**交易限制** - 设置保证金水平下限

**自动化系统** - 根据保证金水平触发提醒或操作

---

## 🔗 使用示例

### 1) 基本保证金水平检查

```python
margin_level = await sugar.get_margin_level()
print(f"保证金水平：{margin_level:.2f}%")

if margin_level < 200:
    print("警告：保证金水平偏低")
# 输出：Margin Level: 450.00%
```

---

### 2) 根据风险管理持仓

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("严重警告：即将触发 stop-out！")
    # 平掉亏损持仓
    await sugar.close_all_positions()
elif margin_level < 200:
    print("警告：降低风险敞口")
    # 平掉 50% 的持仓
elif margin_level > 500:
    print("保证金状况安全，可以交易")
```

---

### 3) 完整的保证金监控面板

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("保证金状况面板")
print("=" * 40)
print(f"净值：        ${equity:>10,.2f}")
print(f"已用保证金：  ${margin:>10,.2f}")
print(f"可用保证金：  ${free_margin:>10,.2f}")
print(f"保证金水平：  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "WARNING"
else:
    status = "HEALTHY"

print(f"状态：{status}")
```

---

## 相关方法

**保证金分析方法：**

* `get_equity()` - 账户总价值
* `get_margin()` - 已用保证金
* `get_free_margin()` - 可用保证金
* `get_balance()` - 账户余额
* `get_account_info()` - 一次获取全部账户信息

**理解保证金水平：**
```python
# 手动计算
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# 或直接从 MT5 获取
margin_level = await sugar.get_margin_level()

# 两者结果应一致
```

---

## 常见问题

### 1) 不了解保证金水平阈值

```python
# 错误 - 不清楚经纪商的限制
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("需要平仓")  # 采取行动太晚了！

# 正确 - 提前采取措施
if margin_level < 200:
    print("现在就降低风险敞口")
elif margin_level < 100:
    print("严重警告：立即平仓")
```

### 2) 忽略保证金为零的情况

```python
# 错误 - 没有持仓时会除以零
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # margin = 0 时出错！

# 正确 - 使用 get_margin_level() 或先检查
margin_level = await sugar.get_margin_level()
# 或在手动计算前检查：
level = (equity / margin * 100) if margin > 0 else 0
```

---

## 实用技巧

1. **经纪商阈值** - 常见 stop-out 水平为 20% 到 50%，margin call 通常为 80% 到 100%

2. **持续监控** - 实盘交易时每隔几分钟检查一次

3. **设置提醒** - 在 200%、150%、100% 等水平触发警告

4. **提前行动** - 不要等到 margin call；保证金水平降至 200% 时就减少持仓

5. **零表示没有已用保证金** - 没有未平仓持仓时，保证金水平为 0

---

## 📚 另请参阅

- [get_margin](get_margin.md) - 获取已用保证金
- [get_free_margin](get_free_margin.md) - 获取可用于交易的保证金
- [get_equity](get_equity.md) - 获取净值（余额 + 浮动 P/L）

