# 获取账户信息（`get_account_info`）

> **Sugar 方法：** 以结构化数据类的形式返回完整账户信息。

**API 信息：**

* **方法：** `sugar.get_account_info()`
* **返回值：** 包含 10 个字段的 `AccountInfo` 数据类
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ 输入/输出

| 输入 | 类型 | 说明 |
|-------|------|-------------|
| *无* | - | 无需参数 |

| 输出 | 类型 | 说明 |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | 完整账户信息 |

**AccountInfo 字段：**

- `login`（int）- 账户号码
- `balance`（float）- 账户余额
- `equity`（float）- 当前净值
- `profit`（float）- 浮动 P/L
- `margin`（float）- 已用保证金
- `free_margin`（float）- 可用保证金
- `margin_level`（float）- 保证金水平百分比
- `leverage`（int）- 账户杠杆
- `currency`（str）- 账户货币
- `company`（str）- 经纪商名称

---

## 🏛️ 基本说明

* **是什么：** 一次调用即可获取全部账户信息。
* **为什么需要：** 比分别调用 10 多个方法更高效。
* **优势：** 一次 API 调用即可获取数据，无需多次请求。

---

## ⚡ 内部实现

```
MT5Sugar.get_account_info()
    ↓ 调用
MT5Service.get_account_summary()
    ↓ 多次调用
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf（内部共 5 次调用）
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**执行过程：**

1. **Sugar 层：** 调用 service，并将结果封装为 AccountInfo 数据类
2. **Service 层：** 发起 5 次内部 gRPC 调用，返回 AccountSummary
3. **Account 层：** 组合调用 account_summary() 和 4 次 account_info_double()
4. **结果：** 一次返回完整的账户快照，数据已整理在一个数据类中

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:2031`
- Service：`src/pymt5/mt5_service.py:254`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## 适用场景

**账户面板** - 展示所有账户指标

**风险检查** - 一次核对多个参数

**日志记录** - 保存完整账户状态

**交易决策** - 在交易逻辑中使用所有账户数据

**提高效率** - 替代多次单独调用

---

## 🔗 使用示例

### 1) 一次获取全部账户数据

```python
info = await sugar.get_account_info()

print(f"账户：      {info.login}")
print(f"余额：      ${info.balance:.2f}")
print(f"净值：      ${info.equity:.2f}")
print(f"利润：      ${info.profit:+.2f}")
print(f"可用保证金：${info.free_margin:.2f}")
print(f"保证金水平：{info.margin_level:.2f}%")
print(f"杠杆：      1:{info.leverage}")
print(f"货币：      {info.currency}")
```

---

### 2) 高效与低效的调用方式

```python
# 低效 - 分别调用 6 次
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# 高效 - 一次调用即可获取全部数据
info = await sugar.get_account_info()
# 访问：info.balance、info.equity、info.margin 等
```

---

### 3) 完整的账户健康检查

```python
info = await sugar.get_account_info()

print("=" * 50)
print("账户健康报告")
print("=" * 50)
print(f"经纪商：    {info.company}")
print(f"账户：      {info.login}")
print(f"货币：      {info.currency}")
print(f"杠杆：      1:{info.leverage}")
print("-" * 50)
print(f"余额：      ${info.balance:>12,.2f}")
print(f"净值：      ${info.equity:>12,.2f}")
print(f"利润/亏损： ${info.profit:>12,.2f}")
print("-" * 50)
print(f"已用保证金：${info.margin:>12,.2f}")
print(f"可用保证金：${info.free_margin:>12,.2f}")
print(f"保证金水平：{info.margin_level:>11.2f}%")
print("=" * 50)

# 评估账户状态
if info.margin_level < 100:
    status = "CRITICAL"
elif info.margin_level < 200:
    status = "WARNING"
elif info.free_margin < 100:
    status = "LOW MARGIN"
else:
    status = "HEALTHY"

print(f"状态：{status}")
```

---

## 相关方法

**单项读取方法（效率较低）：**

* `get_balance()` - 只读取余额
* `get_equity()` - 只读取净值
* `get_margin()` - 只读取保证金
* `get_free_margin()` - 只读取可用保证金
* `get_margin_level()` - 只读取保证金水平
* `get_floating_profit()` - 只读取浮动 P/L

**推荐方式：**

```python
# 只需要 1 到 2 个值时：
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# 需要 3 个或更多值时：
info = await sugar.get_account_info()
# 使用 info.balance、info.equity、info.margin 等
```

---

## 常见问题

### 1) 明明一次调用就够，却分多次调用

```python
# 错误 - 浪费请求
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 需要 4 次独立的 gRPC 往返！

# 正确 - 更高效
info = await sugar.get_account_info()
# 一次调用即可读取所有字段
```

### 2) 没有直接使用数据类

```python
# 不推荐 - 又把已有字段逐个取出
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# 直接使用 info 即可！

# 正确 - 直接使用数据类
info = await sugar.get_account_info()
print(f"余额：${info.balance:.2f}")
print(f"净值：${info.equity:.2f}")
```

---

## 实用技巧

1. **用于账户面板** - 适合展示完整账户状态

2. **缓存结果提高效率** - 需要多个字段时，调用一次并重复使用结果

3. **数据类的优势** - 提供类型提示和 IDE 自动补全

4. **检查保证金状况** - 使用 `margin_level` 和 `free_margin` 监控风险

5. **一次调用的优势** - 比多次单独调用方法更高效

---

## 📚 另请参阅

- [get_balance](get_balance.md) - 获取当前账户余额
- [get_equity](get_equity.md) - 获取净值（余额 + 浮动 P/L）
- [get_margin](get_margin.md) - 获取已用保证金

