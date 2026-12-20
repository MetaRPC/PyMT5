## symbol_info_tick — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `symbol_info_tick()` 获取品种的当前 tick，并在交易前**按自定义规则校验市场数据**。

tick 是当前最新的市场信息（Bid、Ask、时间等）。tick 本身并不能保证数据适合交易，因此本示例还演示如何在用户代码中校验这些数据。

---

## 方法签名

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时使用 `await`
* `symbol` — 交易品种名称
* 此方法返回一个包含最近已知 tick 的对象
* 此方法不会检查数据是否正确

---

## 🧩 代码示例 — 交易前校验 tick

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"价格无效： bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread 无效： {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"tick 已过期： {age} 秒")
                return False

        print("tick 校验通过")
        return True

    except Exception as e:
        print(f"检查时发生 error： {e}")
        return False
```

本示例展示了在**发送交易操作前**执行的一项常见安全检查。

---

## 🟢 详细说明

---

### 1️⃣ 获取最近的 tick

```python
tick = await account.symbol_info_tick(symbol)
```

在此步骤中：

* 执行一次异步调用
* 终端返回该品种最近一次已知的 tick
* `tick` 对象包含价格和时间

此方法原样返回数据，不对其进行解释。

---

### 2️⃣ 检查 Bid 和 Ask 价格

```python
if tick.bid <= 0 or tick.ask <= 0:
```

检查价格是否有效：

* 值小于或等于 `0` 表示没有有效报价
* 此类数据不能用于交易

---

### 3️⃣ 检查 Spread

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

此处检查价格在逻辑上是否合理：

* Ask 必须大于 Bid
* Spread 必须为正数

---

### 4️⃣ 检查 tick 是否过期

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

将 tick 时间与当前时间进行比较：

* `tick.time_utc` — Unix timestamp
* 计算 tick 的时间差（秒）

---

```python
if age > 10:
```

本示例使用一条自定义规则：

* 超过 10 秒的 tick 被视为不适合交易

这不是 API 规则，而是应用代码作出的判断。

---

### 5️⃣ 校验通过

```python
print("tick 校验通过")
return True
```

所有检查均通过后，tick 即视为有效。

---

### 6️⃣ error-handling

```python
except Exception:
    return False
```

获取或检查 tick 时发生任何 error，都会导致禁止交易。

---

## 低级方法的职责

职责边界如下：

**`symbol_info_tick()`**:

* 返回最近的 tick
* 不检查数据是否正确
* 不判断数据是否过期

**`validate_tick()`**:

* 检查价格
* 检查 Spread
* 检查 tick 的时间差
* 决定是否允许交易

---

## 总结

本示例说明了使用低级 API 的基本模式：

> **低级数据 → 自定义校验 → 交易决策**

`symbol_info_tick()` 提供原始市场数据；数据解释和校验逻辑均由用户代码负责。
