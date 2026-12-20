# 快速连接到 MT5 集群（`quick_connect`）

> **Sugar 方法：** 通过集群名称连接 MT5 服务器的最简单方式。

**API 信息：**

* **方法：** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **返回值：** None（连接失败时抛出异常）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | 是 | - | MT5 集群标识符（例如，"FxPro-MT5 Demo"） |
| `timeout_seconds` | `int` | 否 | `30` | 等待终端就绪的秒数 |
| `**kwargs` | - | 否 | - | 为兼容后续版本而保留的连接选项 |

---

## 返回值

| 类型 | 说明 |
|------|-------------|
| `None` | 成功时不返回内容；失败时抛出异常 |

**可能抛出的异常：**

- MT5Account 中的凭据无法访问时抛出 `RuntimeError`
- 连接集群失败时抛出 `Exception`

---

## 🏛️ 基本说明

**功能：**

- 根据集群名称连接 MT5 服务器
- 使用 MT5Account 中的凭据
- 通过终端验证连接
- 最多等待 30 秒，直到终端就绪
- 根据服务器响应更新 session GUID

**主要行为：**

- 最简单的连接方式（只需提供集群名称）
- 内部使用 connect_by_server_name
- 阻塞等待终端就绪或超时
- 适合重新连接或切换账户

---

## ⚡ 内部实现

```
MT5Sugar.quick_connect()
    ↓ 校验凭据
    ↓ 调用
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 Terminal
    ↓ 等待终端就绪（30 秒超时）
    ↓ 更新 session GUID
```

**调用链：**

1. Sugar 获取底层 MT5Account
2. 校验 user 和 password 属性是否存在
3. 使用集群名称调用 Account.connect_by_server_name()
4. Account 向终端发送 ConnectEx gRPC 请求
5. 终端校验凭据并建立连接
6. 等待 terminal_is_alive，超时时间为 30 秒
7. 根据服务器响应更新 session GUID
8. 成功时返回，失败时抛出异常

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:340`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## 适用场景

**以下情况使用 `quick_connect()`：**

- 首次连接 MT5 服务器
- 连接断开后重新连接
- 在模拟账户/真实账户集群间切换
- 需要简单连接，无需复杂设置

**以下情况不要使用：**

- 需要自定义连接参数
- 不知道集群名称
- 需要非阻塞连接

---

## 🔗 示例

### 示例 1：基本连接

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # 使用凭据创建账户
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 连接 FxPro 模拟账户集群
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("连接成功")

    # 检查连接
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"余额：${balance}")
```

### 示例 2：使用自定义超时时间连接

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 最多等待 60 秒，直到终端就绪
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("已连接")
```

### 示例 3：连接失败时自动重试

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"第 {attempt}/{max_retries} 次尝试连接……")

            await sugar.quick_connect(cluster)

            print("连接成功")
            break

        except Exception as e:
            print(f"第 {attempt} 次尝试失败：{e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2、4、6 秒
                print(f"{wait_time} 秒后重试……")
                await asyncio.sleep(wait_time)
            else:
                print("所有连接尝试均失败")
                raise

    # 验证连接
    if await sugar.ping():
        print("服务器响应正常")
```

---

## 常见问题

**问题 1：集群名称错误**
```python
# 错误：集群不存在或名称拼写错误
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # 连字符错误
except Exception as e:
    print(e)  # 连接失败
```

**解决方法：** 使用经纪商提供的准确集群名称
```python
# 从经纪商文档中确认集群名称
await sugar.quick_connect("FxPro-MT5 Demo")  # 正确
```

**问题 2：未设置凭据**
```python
# 错误：创建 MT5Account 时没有提供凭据
account = MT5Account(id_=uuid4())  # 没有 user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**解决方法：** 始终使用带凭据的 create()
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**问题 3：没有处理连接失败**

```python
# 没有错误处理
await sugar.quick_connect("FxPro-MT5 Demo")
# 如果连接失败，程序会崩溃
```

**解决方法：** 使用 try-except 包装
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("已连接")
except Exception as e:
    print(f"连接失败：{e}")
    # 妥善处理
```

---

## 实用技巧

**技巧 1：在配置中保存集群名称**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**技巧 2：连接后验证连接状态**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# 同时验证 channel 和服务器
assert sugar.is_connected(), "Channel 尚未连接"
assert await sugar.ping(), "服务器没有响应"

print("连接成功，验证通过")
```

**技巧 3：在模拟账户和真实账户间切换**
```python
# 连接模拟账户
await sugar.quick_connect("FxPro-MT5 Demo")
print("当前在模拟账户交易")

# 之后切换到真实账户（如果使用不同账户）
# 注意：需要使用真实账户凭据创建新的 MT5Account
# quick_connect() 使用现有凭据
```

**技巧 4：使用上下文确保自动清理**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # 执行交易操作
        balance = await sugar.get_balance()
        print(f"余额：${balance}")

    finally:
        # 如有需要，执行清理
        print("会话已结束")
```

---

## 📚 另请参阅

- [is_connected](is_connected.md) - 检查连接状态
- [ping](ping.md) - 检查服务器响应能力

