# 获取浮动盈亏总额（`get_total_profit`）

> **Sugar 方法：**返回所有未平仓头寸的未实现盈亏总额。

**API 信息：**

* **方法：**`sugar.get_total_profit()`
* **返回值：**浮动 P&L 总额，类型为 float
* **层级：**HIGH (MT5Sugar)

---

## 方法签名

```python
async def get_total_profit(self) -> float
```

---

## 🔽 输入参数

无

---

## 返回值

| 类型 | 描述 |
|------|-------------|
| `float` | 以账户货币计价的浮动 profit/loss 总额（正数表示盈利，负数表示亏损） |

---

## 🏛️ 核心要点

**功能：**

- 汇总所有未平仓头寸的 profit/loss
- 返回未实现 P&L 总额
- 没有头寸时返回 0.0
- 金额以账户货币计价（如 USD、EUR 等）

**主要行为：**

- 包含所有未平仓头寸
- 正数表示总盈利
- 负数表示总亏损
- 没有头寸时返回 0.0（而不是 None）
- 只统计浮动（未实现）P&L

---

## ⚡ 内部调用流程

```
MT5Sugar.get_total_profit()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ sums all pos.profit values
    ↓ returns total
```

**调用链：**

1. Sugar 调用 Service.get_opened_orders()
2. Sugar 遍历 position_infos
3. 汇总每个头寸的 pos.profit
4. 返回总和

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1377`
- Service：`src/pymt5/mt5_service.py:742`

---

## 适用场景

**在以下情况使用 `get_total_profit()`：**

- 监控账户整体表现
- 管理风险（亏损过大时平掉所有头寸）
- 跟踪每日盈亏
- 设置账户级 P&L 限额

**以下情况不建议使用：**

- 需要某个 symbol 的盈亏时（使用 `get_profit_by_symbol()`）
- 需要已实现盈利时（使用历史记录相关方法）
- 需要读取浮动盈利属性时（使用 `get_floating_profit()`）

---

## 🔗 示例

### 示例 1：查看基本 P&L

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 获取盈亏总额
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"总盈利：${total:.2f}")
    elif total < 0:
        print(f"总亏损：${abs(total):.2f}")
    else:
        print("盈亏平衡或没有头寸")
```

### 示例 2：亏损达到限额时平掉所有头寸

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # 亏损超过 $100 时平掉所有头寸

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"当前 P&L：${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"已达到最大亏损（${total_profit:.2f}），正在平掉所有头寸")
            closed = await sugar.close_all_positions()
            print(f"已平掉 {closed} 个头寸")
            break

        await asyncio.sleep(5)
```

### 示例 3：达到盈利目标

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 开立多个头寸
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"正在监控盈亏，目标总盈利为 ${target_profit}……")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"已达到目标：${total:.2f}")

            # 平掉所有头寸，锁定盈利
            await sugar.close_all_positions()
            break

        print(f"当前盈亏：${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## 常见问题

**问题 1：与 floating_profit 属性混淆**
```python
# 两者效果相同，只是调用方式不同
total1 = await sugar.get_total_profit()      # 方法
total2 = await sugar.get_floating_profit()   # 也是方法（Account_Properties）

# Account_Properties 组中的 get_floating_profit()
```

**问题 2：预期返回 None，而不是 0**
```python
# 没有头寸时返回 0.0，而不是 None
profit = await sugar.get_total_profit()

if profit:  # 0.0 会被视为 False，但它是有效返回值
    print("存在盈利或亏损")
```

**解决方法：**显式比较数值
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L：${profit:.2f}")
else:
    print("没有净盈亏或没有头寸")
```

**问题 3：将此方法用于已实现盈利**
```python
# 错误：get_total_profit() 只统计未平仓头寸
# 已平仓头寸的盈利不包含在内
profit = await sugar.get_total_profit()
# 这只是浮动（未实现）盈利
```

**解决方法：**查询已实现盈利时使用历史记录相关方法
```python
# 浮动盈利（未平仓头寸）
floating = await sugar.get_total_profit()

# 已实现盈利（今日平仓）
# realized = await sugar.get_profit_today()

print(f"浮动盈亏：${floating:.2f}")
# print(f"已实现盈利：${realized:.2f}")
```

---

## 实用技巧

**技巧 1：计算盈利百分比**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"浮动 P&L：${profit:.2f}（{profit_pct:+.2f}%）")
```

**技巧 2：与已用保证金进行比较**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"保证金回报率：{return_on_margin:+.2f}%")
```

**技巧 3：记录盈亏变化**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # 变化达到 $1 及以上时记录
            print(f"P&L 发生变化：${previous:.2f} → ${current:.2f} "
                  f"（{change:+.2f}）")
            previous = current
```

---

## 📚 另请参阅

- [get_profit_by_symbol](get_profit_by_symbol.md) - 获取指定 symbol 的盈亏
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - 与 get_total_profit 相同
- [get_open_positions](get_open_positions.md) - 获取所有头寸
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - 平掉所有头寸
