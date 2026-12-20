## account_info_string — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `account_info_string()` 获取**交易账户的字符串属性**。

此方法用于请求 MetaTrader 中以字符串表示的值，例如服务器名称、账户名称、存款货币以及其他文本参数。

该方法只执行**一次 request**，并返回**一个字符串值（`str`）**。

---

## 方法签名

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

要点：

* 此方法是异步方法，调用时必须使用 `await`
* `property_id` 用于指定要请求的**字符串属性**
* `deadline` 和 `cancellation_event` 用于控制执行时间
* 结果以普通 Python 字符串（`str`）返回

---

## 🧩 代码示例 — 验证服务器连接

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] 当前连接到 {server}，预期服务器为 {expected_server}")
        return False

    print(f"[OK] 已确认：当前连接到 {server}")
    return True
```

本示例使用 `account_info_string()` 获取服务器名称，并据此验证账户是否连接到了预期的交易环境。

---

## 🟢 详细说明

---

### 1️⃣ 请求字符串属性

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

此步骤会请求一个账户字符串属性。

* `ACCOUNT_SERVER` 用于指定**要获取的值**
* 此方法会异步等待 response
* 结果是一个普通 Python 字符串

此处**不会**执行以下操作：

* 不校验字符串内容
* 不统一大小写
* 不解释值的含义

此方法只会返回从终端收到的文本值。

---

### 2️⃣ 使用获取到的字符串

```python
if server.lower() != expected_server.lower():
```

获取该值后，便开始执行用户应用逻辑。

本示例中：

* `server` — 从终端收到的实际服务器名称
* `expected_server` — 用户或策略预期的服务器名称

将两个值都转换为小写，因此比较时不区分大小写。

---

### 3️⃣ 根据验证结果采取处理

```python
print(f"[WARNING] 当前连接到 {server}，预期服务器为 {expected_server}")
return False
```

如果服务器名称不匹配：

* 输出一条警告信息
* 函数返回 `False`

这是应用代码主动做出的决定。`account_info_string()` 方法本身：

* 不知道哪个服务器才是正确的
* 不会判断连接是否有效

---

```python
print(f"[OK] 已确认：当前连接到 {server}")
return True
```

如果服务器名称匹配：

* 输出确认信息
* 函数返回 `True`

---

## 总结

本示例将 `account_info_string()` 用作获取账户字符串参数的简单数据源。

该方法只返回一个字符串值；所有校验逻辑以及对结果的处理都由调用方代码负责。
