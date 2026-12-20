# 完全平仓（`close_position`）

> **Sugar 方法：** 通过一次调用按 ticket 编号平掉未平仓持仓。

**API 信息：**

* **方法：** `sugar.close_position(ticket: int)`
* **返回值：** 成功平仓时为 `True`，否则为 `False`
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 是 | - | 要平仓的持仓 ticket 编号 |

---

## 返回值

| 类型 | 说明 |
|------|-------------|
| `bool` | 持仓已平仓（return_code == 10009）时为 `True`，否则为 `False` |

---

## 🏛️ 基本说明

**功能：**

- 根据 ticket 编号平掉整个持仓
- 自动创建方向相反的市价单（BUY→SELL，SELL→BUY）
- 返回表示成功与否的布尔值
- 校验终端返回代码

**主要行为：**

- BUY 持仓按 BID 价格通过 SELL 平仓
- SELL 持仓按 ASK 价格通过 BUY 平仓
- 平仓失败时返回 False（不抛出异常）
- 成功后，持仓会从终端中移除

---

## ⚡ 内部实现

```
MT5Sugar.close_position()
    ↓ 创建 OrderCloseRequest
MT5Service.close_order()
    ↓ 调用
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**调用链：**

1. Sugar 创建包含 ticket 的 OrderCloseRequest
2. Sugar 调用 Service.close_order()
3. Service 转发给 Account.order_close()
4. Account 向终端发送 gRPC 请求
5. 终端创建方向相反的市价单以平仓
6. Sugar 检查 return_code 是否为 10009（TRADE_RETCODE_DONE）
7. 成功时返回 True，失败时返回 False

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1141`
- Service：`src/pymt5/mt5_service.py:996`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## 适用场景

**以下情况使用 `close_position()`：**

- 需要完全退出某个持仓
- 手动止盈或止损
- 紧急平仓
- 交易时段结束时清理持仓

**以下情况不要使用：**

- 只想部分平仓（使用 `close_position_partial()`）
- 想平掉全部持仓（使用 `close_all_positions()`）
- 持仓已经平仓

---

## 🔗 示例

### 示例 1：基本平仓

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 开立持仓
    ticket = await sugar.buy_market(volume=0.1)
    print(f"持仓已开立：#{ticket}")

    # 平仓
    success = await sugar.close_position(ticket)

    if success:
        print(f"持仓 #{ticket} 已成功平仓")
    else:
        print(f"持仓 #{ticket} 平仓失败")
```

### 示例 2：检查利润后平仓

```python
async def close_with_profit_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 开立持仓
    ticket = await sugar.buy_market(volume=0.1)

    # 监控利润
    while True:
        profit = await sugar.get_floating_profit()
        print(f"当前利润：${profit:.2f}")

        # 利润达到 $50 或亏损达到 $20 时平仓
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"持仓已平仓，平仓时 P/L：${profit:.2f}")
                break
            else:
                print("平仓失败，正在重试……")

        await asyncio.sleep(5)
```

### 示例 3：平掉多个持仓

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 开立多个持仓
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"持仓 {i+1}：#{ticket}")

    # 逐个平仓
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"已平仓：#{ticket}")
        else:
            print(f"平仓失败：#{ticket}")
```

---

## 常见问题

**问题 1：没有检查返回值**
```python
# 不推荐：假定平仓总会成功
await sugar.close_position(ticket)
# 如果平仓失败，持仓可能仍然存在！
```

**解决方法：** 始终检查返回值
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"持仓 {ticket} 平仓失败")
    # 处理失败情况（重试、提醒等）
```

**问题 2：尝试平掉已经平仓的持仓**
```python
# 平仓
await sugar.close_position(ticket)

# 错误：再次尝试平仓
await sugar.close_position(ticket)  # 返回 False
```

**解决方法：** 跟踪已经平仓的持仓
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# 之后平仓前先检查
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**问题 3：忽略市场状况**
```python
# 周末市场已关闭
success = await sugar.close_position(ticket)  # 返回 False
```

**解决方法：** 检查市场交易时间，或妥善处理失败
```python
success = await sugar.close_position(ticket)

if not success:
    # 可能是市场已收盘、连接异常等原因
    print("平仓失败，请检查市场状态")
```

---

## 实用技巧

**技巧 1：配合 try-except 提高可靠性**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("持仓已平仓")
    else:
        print("平仓方法返回了 False")

except Exception as e:
    print(f"平仓时发生异常：{e}")
```

**技巧 2：结合持仓利润检查**
```python
# 平仓前获取最终利润
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"持仓已平仓，利润：${profit:.2f}")
```

**技巧 3：按 magic number 平仓**
```python
# 获取全部持仓
positions_data = await sugar._service.get_opened_orders()

# 只平掉具有指定 magic number 的持仓
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"已平掉 magic {magic_to_close} 对应持仓：#{pos.ticket}")
```

---

## 📚 另请参阅

- [close_all_positions](close_all_positions.md) - 平掉所有未平仓持仓
- [close_position_partial](close_position_partial.md) - 部分平仓
- [buy_market](../4.%20Simple_Trading/buy_market.md) - 开立 BUY 持仓
- [sell_market](../4.%20Simple_Trading/sell_market.md) - 开立 SELL 持仓

