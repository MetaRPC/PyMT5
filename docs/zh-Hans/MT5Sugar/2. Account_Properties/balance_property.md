# 余额属性（`balance`）

> **异步属性：** 获取余额的另一种写法，与 `get_balance()` 等效。

**API 信息：**

* **属性：** `await sugar.balance`
* **返回值：** 当前余额（`float`）
* **层级：** HIGH（MT5Sugar）

---

## 属性签名

```python
@property
async def balance(self) -> float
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

* **是什么：** 使用 Python 属性语法获取余额。
* **为什么使用：** 比 `get_balance()` 写法更简洁，也更符合 Python 的使用习惯。
* **区别：** `await sugar.balance` 与 `await sugar.get_balance()` 完全等效。

---

## ⚡ 内部实现

```
await sugar.balance
    ↓ 内部调用
sugar.get_balance()
    ↓ 调用
MT5Service.get_account_summary()
    ↓ 调用
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 Terminal
```

**执行过程：**

1. **属性：** 转发到 `get_balance()` 方法
2. **调用链相同：** 与直接调用 `get_balance()` 完全一样

**相关文件：**
- Sugar：`src/pymt5/mt5_sugar.py:451`

---

## 适用场景

**写法更简洁** - 喜欢属性风格时使用

**快速访问** - 检查余额时可以少写一些代码

**符合 Python 习惯** - 使用更自然的 Python 语法

---

## 🔗 使用示例

### 1) 属性与方法两种写法

```python
# 使用属性（更简洁）
balance = await sugar.balance
print(f"余额：${balance:.2f}")

# 使用方法（传统写法）
balance = await sugar.get_balance()
print(f"余额：${balance:.2f}")

# 两种写法完全等效
```

---

### 2) 在表达式中使用

```python
# 属性写法更简洁
if await sugar.balance < 1000:
    print("余额偏低")

# 方法写法
if await sugar.get_balance() < 1000:
    print("余额偏低")
```

---

### 3) 一起读取多个属性

```python
# 使用属性读取更简洁
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"余额：${balance:.2f}")
print(f"净值：${equity:.2f}")
print(f"利润：${profit:+.2f}")
```

---

## 相关属性

**其他异步属性：**

* `equity` - 当前净值
* `margin` - 已用保证金
* `free_margin` - 可用保证金
* `margin_level` - 保证金水平
* `profit` - 浮动利润/亏损

**对应的方法：**

* `get_balance()` - 结果相同，写法不同
* `get_account_info()` - 一次获取全部账户信息

---

## 常见问题

### 1) 忘记使用 await

```python
# 错误 - 少了 await
balance = sugar.balance  # 返回 coroutine！

# 正确 - 属性也要使用 await
balance = await sugar.balance
```

### 2) 尝试设置属性

```python
# 错误 - 属性是只读的
sugar.balance = 10000  # 不允许！

# 属性只能读取
balance = await sugar.balance  # 正确
```

---

## 实用技巧

1. **选择喜欢的写法** - 属性和方法完全等效

2. **仍然是异步的** - 和方法一样，读取属性时必须使用 await

3. **只读属性** - 不能通过属性设置数值

4. **IDE 支持** - 属性也会显示在自动补全列表中

5. **一次读取多个值时使用 get_account_info()** - 效率更高

---

## 📚 另请参阅

- [get_balance](get_balance.md) - 通过方法读取余额
- [get_equity](get_equity.md) - 获取净值（余额 + 浮动 P/L）

