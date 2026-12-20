# 检查连接状态（`is_connected`）

> **Sugar 方法：** 检查到 MT5 服务器的 gRPC 连接是否处于活动状态。

**API 信息：**

* **方法：** `sugar.is_connected()`
* **返回值：** 已连接时为 `True`，否则为 `False`
* **层级：** HIGH（MT5Sugar）
* **类型：** 同步方法（无需 async/await）

---

## 方法签名

```python
def is_connected(self) -> bool
```

---

## 🔽 输入参数

无

---

## 返回值

| 类型 | 说明 |
|------|-------------|
| `bool` | gRPC channel 状态为 READY 或 IDLE 时返回 `True`，否则返回 `False` |

---

## 🏛️ 基本说明

**功能：**

- 检查 gRPC channel 的连接状态
- 状态为 READY 或 IDLE 时返回 True
- channel 不可用或处于错误状态时返回 False
- 不会尝试建立连接（非阻塞检查）

**主要行为：**

- 同步方法（无需 await）
- 可随时安全调用（会捕获异常）
- 不会修改连接状态
- 发生任何异常时返回 False

---

## ⚡ 内部实现

```
MT5Sugar.is_connected()
    ↓ 访问
MT5Service.get_account()
    ↓ 检查 channel 状态
grpc.Channel.get_state(try_to_connect=False)
    ↓ 返回
ChannelConnectivity 枚举（READY/IDLE/...）
```

**调用链：**

1. Sugar 从 service 中获取底层 MT5Account
2. 检查 account 是否有 channel 属性
3. 调用 channel.get_state()，并设置 try_to_connect=False
4. 将状态与 READY 或 IDLE 比较
5. 已连接时返回 True，否则返回 False
6. 捕获所有异常并返回 False

**相关文件：**
- Sugar：`src/pymt5/mt5_sugar.py:291`

---

## 适用场景

**以下情况使用 `is_connected()`：**

- 执行操作前检查连接
- 实现连接健康监控
- 关键操作前校验连接状态
- 编写连接重试逻辑

**以下情况不要使用：**

- 想测试服务器是否响应（使用 `ping()`）
- 需要确认服务器实际响应能力
- 想建立连接（使用 quick_connect()）

---

## 🔗 示例

### 示例 1：基本连接检查

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# 创建 MT5Sugar 实例
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# 检查连接（同步调用，无需 await）
if sugar.is_connected():
    print("已连接到 MT5 服务器")
else:
    print("尚未连接")

# 输出：
# Connected to MT5 server
```

### 示例 2：按连接状态执行操作

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 先连接
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 操作前检查
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"余额：${balance}")
    else:
        print("无法获取余额 - 尚未连接")
```

### 示例 3：循环监控连接

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 每 10 秒检查一次连接
    while True:
        if sugar.is_connected():
            print("连接正常")
        else:
            print("连接已断开，正在重新连接……")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## 常见问题

**问题 1：与 ping 混淆**
```python
# is_connected() 只检查 channel 状态，不检查服务器是否正常
if sugar.is_connected():
    # channel 已打开，但服务器可能没有响应
    pass
```

**解决方法：** 使用 ping() 实际检查服务器状态
```python
# 检查 channel 状态
channel_ok = sugar.is_connected()

# 检查服务器响应能力
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("连接正常，服务器也能响应")
```

**问题 2：错误地使用 await（这是同步方法）**
```python
# 错误：is_connected() 不是 async 方法
connected = await sugar.is_connected()  # SyntaxError
```

**解决方法：** 调用时不要加 await
```python
# 正确：同步调用
connected = sugar.is_connected()
```

**问题 3：认为 False 表示永久故障**
```python
if not sugar.is_connected():
    print("连接已永久丢失")
    # 不一定如此 - 连接可能仍在初始化
```

**解决方法：** 配合重试逻辑使用
```python
if not sugar.is_connected():
    print("尚未连接，正在尝试连接")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## 实用技巧

**技巧 1：操作前快速检查**
```python
# 执行关键操作前检查连接
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# 继续执行操作
balance = await sugar.get_balance()
```

**技巧 2：调试时用断言检查**
```python
# 确保测试前已连接
assert sugar.is_connected(), "测试前必须建立连接"

# 执行测试操作
await sugar.buy_market(volume=0.01)
```

**技巧 3：记录连接状态变化**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("连接已恢复")
        else:
            print("连接已断开")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 另请参阅

- [ping](ping.md) - 检查服务器响应能力
- [quick_connect](quick_connect.md) - 连接到 MT5 集群

