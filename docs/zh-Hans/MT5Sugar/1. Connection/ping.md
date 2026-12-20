# Ping MT5 服务器（`ping`）

> **Sugar 方法：** 通过轻量请求测试服务器响应能力。

**API 信息：**

* **方法：** `sugar.ping(timeout: float = 5.0)`
* **返回值：** 服务器有响应时为 `True`，否则为 `False`
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | 否 | `5.0` | ping 请求的超时时间（秒） |

---

## 返回值

| 类型 | 说明 |
|------|-------------|
| `bool` | 服务器在超时时间内响应时返回 `True`，否则返回 `False` |

---

## 🏛️ 基本说明

**功能：**

- 向 MT5 服务器发送轻量请求
- 在超时时间内等待响应
- 检查服务器的实际运行状态（而不只是 channel 状态）
- 超时或发生任何错误时返回 False

**主要行为：**

- 使用 get_symbols_total() 作为 ping 请求
- 默认超时时间为 5 秒
- 捕获 TimeoutError 和其他所有异常
- 不会修改任何状态

---

## ⚡ 内部实现

```
MT5Sugar.ping()
    ↓ 使用 asyncio.timeout 包装
MT5Service.get_symbols_total(selected_only=True)
    ↓ 调用
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5 Terminal
```

**调用链：**

1. Sugar 使用 asyncio.timeout 上下文包装请求
2. 调用 Service.get_symbols_total()，并设置 selected_only=True
3. Service 转发请求至 Account.symbols_total()
4. Account 向终端发送 gRPC 请求
5. 在超时时间内收到响应时返回 True
6. 超时或发生异常时返回 False

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:318`
- Service：`src/pymt5/mt5_service.py:377`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## 适用场景

**以下情况使用 `ping()`：**

- 测试服务器是否能实际响应
- 超时后确认连接是否正常
- 在监控系统中执行健康检查
- 执行关键操作前检查

**以下情况不要使用：**

- 只需要检查 channel 状态（使用 `is_connected()`）
- 准备执行实际操作（通常无需预先 ping）
- 需要高频检查（会产生较多额外开销）

---

## 🔗 示例

### 示例 1：基本服务器 ping

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ping 服务器
    responsive = await sugar.ping()

    if responsive:
        print("服务器响应正常")
    else:
        print("服务器没有响应")

# 输出：
# Server is responsive
```

### 示例 2：使用自定义超时时间 ping

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 设置 2 秒超时，快速 ping
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("服务器在 2 秒内响应")
    else:
        print("服务器响应较慢或没有响应")
```

### 示例 3：连接健康监控

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # 同时检查 channel 和服务器
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("运行状态：正常")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"运行状态：异常（{consecutive_failures}/{max_failures}）")

            if consecutive_failures >= max_failures:
                print("正在重新连接……")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## 常见问题

**问题 1：每次操作前都 ping**
```python
# 不推荐：每次操作前都 ping
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # 额外开销太大！
```

**解决方法：** 定期 ping，不要每次操作前都 ping
```python
# 开始时 ping 一次
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# 之后执行操作时无需反复 ping
for _ in range(100):
    balance = await sugar.get_balance()
```

**问题 2：超时时间太短**
```python
# 错误：0.1 秒超时时间太短
responsive = await sugar.ping(timeout=0.1)
# 即使连接正常也可能失败
```

**解决方法：** 设置合理的超时时间（2 到 5 秒）
```python
# 给网络往返留出足够时间
responsive = await sugar.ping(timeout=3.0)
```

**问题 3：没有处理 False 返回值**
```python
# ping 失败时没有采取任何操作
if not await sugar.ping():
    pass  # 接下来怎么办？
```

**解决方法：** 实现恢复逻辑
```python
if not await sugar.ping():
    print("Ping 失败，正在尝试重新连接")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"重新连接失败：{e}")
```

---

## 实用技巧

**技巧 1：与 is_connected 结合进行完整检查**

```python
# 完整的连接检查
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # 快速检查 channel
    server_ok = await sugar.ping()     # 实际测试服务器

    return channel_ok and server_ok

# 执行关键操作前检查
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**技巧 2：逐步增加超时时间**
```python
# 先快速 ping，失败后再延长超时时间
async def smart_ping(sugar):
    # 快速尝试（1 秒）
    if await sugar.ping(timeout=1.0):
        return True

    # 较慢的尝试（5 秒）
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**技巧 3：记录 ping 延迟**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # 毫秒

    if responsive:
        print(f"Ping：{latency:.1f}ms")
    else:
        print("Ping：超时")

    return responsive
```

---

## 📚 另请参阅

- [is_connected](is_connected.md) - 检查 channel 状态
- [quick_connect](quick_connect.md) - 连接到 MT5 集群

