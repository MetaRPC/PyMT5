# MT5 返回码（RetCodes）参考 — Python

## 🛡️ 什么是 RetCode？

**RetCode**（Return Code，返回码）是 MT5 终端在执行交易操作后返回的状态码，用于说明操作成功，或指出失败原因。

RetCode **只会出现在交易方法中**，因为只有交易操作会经过 broker，并可能因各种原因被拒绝（例如保证金不足、价格无效或市场已关闭）。

### 快速示例：正确处理 RetCode

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# 下单
result = await service.place_order(request)

# ✅ 始终明确检查 returned_code
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ 交易成功！订单 #{result.order}")
else:
    print(f"✗ 交易失败：{get_retcode_message(result.returned_code)}")
    # 例如：“资金不足”（10019）或“市场已关闭”（10018）
```

**要点：** 没有抛出 exception，表示 API 调用成功；但要确认**交易是否成功**，仍然必须检查 RetCode。

---

## RetCode 的来源

RetCode 是 **MQL5 标准代码**，定义于 MetaQuotes 官方文档：

**MQL5 文档：** [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

这些代码：

- **所有语言统一**（C#、Python、Java、Node.js、Go、PHP）
- **与 MT5 终端统一** — 直接由交易服务器返回
- **在 protobuf 中定义** — 以 `uint32` 类型的 `returned_code` 字段返回在交易结果结构中
- **可作为 Python 常量使用** — 定义于 `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 API 中哪些地方会返回 RetCode？

所有会修改持仓或订单的**交易操作**都会返回 RetCode：

### 1. OrderSend（开立订单）

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# 使用 Sugar API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] 订单已开立：#{ticket}")
except ApiError as e:
    # 检查是否为带有 RetCode 的交易错误
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode：{retcode}")
    print(f"说明：{e.mql_error_trade_description()}")

# 使用 Service API（中层）
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] 订单已开立！Ticket：{result.order}")
else:
    print(f"[X] 订单失败：{get_retcode_message(result.returned_code)}")
```

### 2. OrderModify（修改 SL / TP）

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# 使用 Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP 修改成功")
except ApiError as e:
    print(f"[X] 修改失败：{e.mql_error_trade_description()}")

# 使用 Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP 修改成功")
else:
    print(f"[X] 修改失败：{get_retcode_message(result.returned_code)}")
```

### 3. PositionClose（平仓）

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# 使用 Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] 持仓已平仓")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] 持仓已经平仓")
    else:
        print(f"[X] 平仓失败：{e}")

# 使用 Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] 持仓已平仓")
```

---

## 👁️ 为什么只有交易方法会返回 RetCode？

**信息查询方法**（获取价格、symbol、余额等）**不会返回 RetCode**，因为：

- 它们不经过 broker
- 这类请求不会被 broker“拒绝”；要么数据存在，要么出现 gRPC 错误
- 它们读取的是终端本地数据

**交易方法**会返回 RetCode，因为：

- 请求会通过交易服务器发送给 broker
- broker 会检查保证金、symbol 规则、交易时段和各项限制
- broker 可能因几十种不同原因拒绝请求
- 每种原因都有对应的唯一代码

---

## 完整 RetCode 列表

### 成功代码

| 代码 | Python 常量 | 说明 | 返回时机 |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **请求已成功完成** | 市价单已开立 / 平仓 |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **部分成交** | 只成交了部分交易量 |
| **10008** | `TRADE_RETCODE_PLACED` | **挂单已提交** | Limit / Stop 订单已提交 |

### Requote 代码（建议重试）

| 代码 | Python 常量 | 说明 | 处理方式 |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | 价格已变化，请重试请求 |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **价格已变化** | 与 requote 类似，请重试 |

**辅助函数：**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # 使用更新后的价格重试
    pass
```

### ⚠️ 请求校验错误

| 代码 | Python 常量 | 说明 | 常见原因 |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **请求无效** | 参数不正确 |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **交易量无效** | 交易量小于 MinVolume 或大于 MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **价格无效** | 价格不符合 symbol 规则 |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **止损 / 止盈无效** | SL / TP 距离价格过近（检查 StopLevel） |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **到期时间无效** | 到期时间设置不正确 |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **订单成交类型无效** | 不允许指定的成交类型 |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **订单类型无效** | 此 symbol 禁止该订单类型 |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **平仓交易量无效** | 平仓交易量超过持仓交易量 |

### 🚫 交易限制

| 代码 | Python 常量 | 说明 | 原因 |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **交易已禁用** | 此 symbol 不允许交易 |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **市场已关闭** | 当前不在交易时段内 |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **服务器禁用了自动交易** | 服务器端禁用了自动交易 |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **客户端禁用了自动交易** | 终端禁用了自动交易 |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **仅限真实账户** | demo 账户无法执行此操作 |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **只允许做多** | 禁止做空持仓 |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **只允许做空** | 禁止做多持仓 |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **只允许平仓** | 禁止开立新持仓 |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **只允许按 FIFO 规则平仓** | 当前账户执行 FIFO 规则 |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **禁止持有反向持仓** | 已禁用对冲 |

### 💰 资源限制

| 代码 | Python 常量 | 说明 | 解决方法 |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **资金不足** | 检查可用保证金 |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **挂单数量已达上限** | 取消部分挂单 |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **交易量已达上限** | 减少持仓交易量 |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **持仓数量已达上限** | 平掉部分持仓 |

### 🔄 技术问题（可重试）

| 代码 | Python 常量 | 说明 | 是否可重试 |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **处理错误** | 否 |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **请求超时** | 是 |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **没有报价** | 是 |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **请求频率过高** | 是（稍作等待后） |
| **10028** | `TRADE_RETCODE_LOCKED` | **请求正在处理中，已锁定** | 是 |
| **10029** | `TRADE_RETCODE_FROZEN` | **订单或持仓被冻结** | 是 |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **没有连接** | 是 |

**辅助函数：**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # 使用指数退避安全地重试
    await asyncio.sleep(2)
    # 重试操作……
```

### 状态管理

| 代码 | Python 常量 | 说明 | 含义 |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **订单状态已变化** | 订单已被修改 / 平仓 |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **没有变化** | 新参数与当前参数相同 |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **持仓已平仓** | 持仓不存在 |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **平仓订单已存在** | 平仓量不能超过持仓量 |

### ❌ 拒绝代码

| 代码 | Python 常量 | 说明 | 原因 |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **请求被拒绝** | broker 拒绝了请求 |
| **10007** | `TRADE_RETCODE_CANCEL` | **请求已取消** | 交易者取消了请求 |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **挂单激活被拒绝** | 激活被拒绝，订单已取消 |

---

## 集中式 error handler（`package/MetaRpcMT5/helpers/errors.py`）

**PyMT5 提供了集中处理错误的模块**，让 RetCode 更容易使用。

无需手动检查返回码并编写错误消息，可使用 `package/MetaRpcMT5/helpers/errors.py` 中内置的辅助函数：

### 模块内容

- **所有 RetCode 常量**（例如 `TRADE_RETCODE_DONE`、`TRADE_RETCODE_NO_MONEY`）
- **检查返回码的辅助函数**（`is_retcode_success`、`is_retcode_requote` 等）
- **所有 RetCode 的易读错误说明**
- **常见场景的预置错误处理逻辑**

### 为什么使用它？

✅ **无需难以理解的数字** — 使用具名常量，而不是 `10009`、`10019`。

✅ **自动生成错误说明** — 获取任意 RetCode 对应的易读消息。

✅ **智能分类** — 轻松识别 requote、可重试错误等。

✅ **统一 error-handling** — 整个项目都使用同一套逻辑。

### 什么时候必须明确检查 RetCode

**重要：** 每次交易操作后都**必须明确检查** `returned_code`：

```python
# ❌ 错误 — 只捕获 exception 不够！
try:
    result = await service.place_order(request)
    print(f"订单已提交：{result.order}")  # ← 这并不代表交易成功！
except ApiError as e:
    print(f"错误：{e}")

# ✅ 正确 — 始终检查 returned_code
try:
    result = await service.place_order(request)

    # 必须明确检查 RetCode
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ 订单已提交：{result.order}")
    else:
        print(f"✗ 订单失败：{get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API 错误：{e}")
```

**原因：**

- 没有 exception，说明 **API 调用成功**（连接正常，终端已响应）
- 但这**不代表交易成功**（broker 仍可能拒绝交易）
- 必须检查 `returned_code` 才能知道**实际交易结果**

---

## Python 辅助函数

`package/MetaRpcMT5/helpers/errors.py` 模块提供了用于处理 RetCode 的辅助函数：

### is_retcode_success()

检查 RetCode 是否表示交易成功。

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# 用法
if is_retcode_success(result.returned_code):
    print("交易成功！")

# 只有 retcode == 10009（TRADE_RETCODE_DONE）时才返回 True
```

### is_retcode_requote()

检查 RetCode 是否表示价格变化（requote），这种情况可以立即安全重试。

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# 用法
if is_retcode_requote(result.returned_code):
    print("价格已变化，正在重试……")
    # 使用新价格重试

# 10004 或 10020 时返回 True
```

### is_retcode_retryable()

检查 RetCode 是否表示临时错误；稍作等待后可以安全重试。

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# 用法
if is_retcode_retryable(result.returned_code):
    # 这些错误是临时的，可在等待后重试
    await asyncio.sleep(2)
    # 重试操作

# 以下情况返回 True：Timeout、NoConnection、Frozen、Locked、TooManyRequests、NoQuotes
```

### get_retcode_message()

返回任意 RetCode 对应的易读说明。

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# 用法
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"错误：{get_retcode_message(result.returned_code)}")

# 返回任意 RetCode 对应的易读说明
```

### check_retcode()

打印带提示的格式化消息，并在操作成功时返回 `True`。

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# 用法
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"订单 ticket：{result.order}")

# 打印格式化消息，并为常见错误提供建议
```

---

## 使用示例

### 示例 1：下单并检查 RetCode

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # 创建 MT5Account 实例
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # 连接 MT5 服务器
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # 创建 service 和 sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # 下达 BUY 市价单
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # 市价单
        )

        result = await service.place_order(request)

        # 检查 RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] 订单已成功开立！")
            print(f"   Ticket：#{result.order}")
            print(f"   交易量：{result.volume:.2f} lots")
            print(f"   价格：{result.price:.5f}")
        else:
            print(f"[X] 订单失败！")
            print(f"   RetCode：{result.returned_code}")
            print(f"   说明：{get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### 示例 2：处理常见错误（if/elif 语句）

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] 订单 #{ticket} 已开立")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] 资金不足！")
        print("   解决方法：减少交易量或增加保证金")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] 市场已关闭")
        print("   解决方法：在交易时段内重试")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP 距离市场价格过近")
        print("   解决方法：增大距离（检查 StopLevel）")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] 交易量无效")
        # 获取 symbol 的交易量限制
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   最小值：{symbol_info.volume_min:.2f}，"
              f"最大值：{symbol_info.volume_max:.2f}，"
              f"步长：{symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] 价格已变化，正在重试……")
        await asyncio.sleep(0.1)
        # 重试订单

    else:
        print(f"[X] 错误：{e.mql_error_trade_description()}")
```

### 示例 3：临时错误的重试逻辑

```python
import asyncio
from MetaRpcMT5.helpers.errors import (
    ApiError,
    is_retcode_requote,
    is_retcode_retryable
)

async def place_order_with_retry(
    sugar,
    symbol: str,
    volume: float,
    max_retries: int = 3
):
    """使用自动重试逻辑下单。"""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # 成功
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote — 立即重试
            if is_retcode_requote(retcode):
                print(f"第 {attempt} 次尝试遇到 requote，正在重试……")
                await asyncio.sleep(0.1)
                continue

            # 可重试错误 — 使用指数退避
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1 秒、2 秒、3 秒
                print(f"第 {attempt} 次尝试遇到临时错误，等待 {wait_time} 秒……")
                await asyncio.sleep(wait_time)
                continue

            # 永久性错误 — 停止重试
            raise RuntimeError(
                f"永久性错误：{e.mql_error_trade_description()}"
            )

        except Exception as e:
            # 其他错误（网络等）
            raise

    raise RuntimeError(f"重试 {max_retries} 次后仍未成功")

# 用法
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"订单已提交：#{ticket}")
except Exception as e:
    print(f"下单失败：{e}")
```

### 示例 4：使用 check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode 会打印格式化消息，并在成功时返回 True
if check_retcode(result.returned_code, "Order placement"):
    print(f"订单 ticket：{result.order}")

# 成功时的实际输出：
#   [OK] Order placement successful (RetCode: 10009)

# 失败时的实际输出（例如市场已关闭）：
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      Hint: Market is closed - check trading hours
```

### 示例 5：验证并修改 SL / TP

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP 更新成功")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] 新 SL/TP 与当前值相同，无需操作")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] 持仓已由 SL/TP 自动平仓或已手动平仓")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] SL/TP 距离无效")
        # 获取 symbol 的 stop level
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   最小距离：{symbol_info.spread} points")

    else:
        print(f"[X] 修改失败：{get_retcode_message(retcode)}")
```

---

## 最佳实践

### 建议这样做：

1. **每次交易操作后都检查 `returned_code`**
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # 成功
       pass
   ```

2. **使用辅助函数**，让代码更清晰
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **遇到 requote 时重试**（10004、10020）
   ```python
   if is_retcode_requote(retcode):
       # 使用更新后的价格重试
       pass
   ```

4. **交易前检查保证金**，避免 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("保证金不足！")
   ```

### ❌ 避免这样做：

1. **不要忽略 `returned_code`** — 只捕获 exception 不够！
   ```python
   # ❌ 错误 — 有风险！看起来像是成功，但交易可能已经失败！
   try:
       result = await service.place_order(request)
       print(f"订单：{result.order}")  # ← 不要这样！交易失败时这里的值可能是 0
       # 不检查 RetCode 会导致错误被悄悄忽略！
   except ApiError:
       pass

   # ✅ 正确 — 始终检查 returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # 现在可以确认交易成功
           print(f"订单：{result.order}")
       else:
           # 交易失败 — 处理错误
           print(f"失败：{get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # 处理 API / 连接错误
       print(f"API 错误：{e}")
   ```

2. **不要使用难以理解的数字** — 请使用常量
   ```python
   # 错误：
   if retcode == 10009: ...

   # 正确：
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **不要重试永久性错误**（例如保证金不足、市场已关闭）
   ```python
   # 使用 is_retcode_retryable() 判断
   if is_retcode_retryable(retcode):
       # 可以安全地重试
       pass
   ```

4. **不要认为没有 exception 就表示成功**
   ```python
   # 必须同时检查 exception 和 RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"交易失败：{get_retcode_message(result.returned_code)}")
   except Exception as e:
       # 处理错误
       pass
   ```

---

## ℹ️ 快速参考表

| 类别 | RetCode | 处理方式 |
|----------|--------|--------|
| **成功** | 10008、10009、10010 | 正常继续 |
| **Requote** | 10004、10020 | 立即重试 |
| **临时错误** | 10012、10021、10024、10028、10029、10031 | 等待后重试 |
| **参数校验** | 10013–10016、10022、10030、10035、10038 | 修正参数 |
| **交易限制** | 10017、10018、10026、10027、10032、10042–10046 | 检查交易条件 |
| **资源限制** | 10019、10033、10034、10040 | 减少交易量 / 持仓 |
| **状态** | 10023、10025、10036、10039 | 检查当前状态 |
| **拒绝** | 10006、10007、10041 | 检查请求 |
| **技术错误** | 10011 | 联系支持人员 |

---

## 常量参考

所有 RetCode 常量都定义在 `package/MetaRpcMT5/helpers/errors.py`：

```python
# 成功代码
TRADE_RETCODE_SUCCESS = 0           # 成功（通用代码，很少使用；通常应优先使用 DONE）
TRADE_RETCODE_DONE = 10009          # 请求已成功完成
TRADE_RETCODE_DONE_PARTIAL = 10010  # 只完成了部分请求
TRADE_RETCODE_PLACED = 10008        # 订单已提交（挂单已激活）

# Requote 代码
TRADE_RETCODE_REQUOTE = 10004       # Requote（价格变化，需要重试）
TRADE_RETCODE_PRICE_CHANGED = 10020 # 价格已变化（与 requote 类似）

# 请求拒绝代码
TRADE_RETCODE_REJECT = 10006        # 服务器拒绝请求
TRADE_RETCODE_CANCEL = 10007        # 交易者取消请求
TRADE_RETCODE_INVALID_REQUEST = 10013       # 请求无效
TRADE_RETCODE_INVALID_VOLUME = 10014        # 请求中的交易量无效
TRADE_RETCODE_INVALID_PRICE = 10015         # 请求中的价格无效
TRADE_RETCODE_INVALID_STOPS = 10016         # 止损 / 止盈无效（与价格距离过近）
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # 订单到期时间无效
TRADE_RETCODE_INVALID_FILL = 10030          # 订单成交类型无效
TRADE_RETCODE_INVALID_ORDER = 10035         # 订单类型不正确或被禁止
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # 平仓交易量无效

# 向后兼容别名
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# 交易限制代码
TRADE_RETCODE_TRADE_DISABLED = 10017    # 已禁用交易
TRADE_RETCODE_MARKET_CLOSED = 10018     # 市场已关闭
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # 服务器禁用了自动交易
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # 客户端终端禁用了自动交易
TRADE_RETCODE_ONLY_REAL = 10032         # 此操作只允许真实账户执行
TRADE_RETCODE_LONG_ONLY = 10042          # 只允许做多持仓
TRADE_RETCODE_SHORT_ONLY = 10043         # 只允许做空持仓
TRADE_RETCODE_CLOSE_ONLY = 10044         # 只允许平仓操作
TRADE_RETCODE_FIFO_CLOSE = 10045         # 只允许按 FIFO 规则平仓
TRADE_RETCODE_HEDGE_PROHIBITED = 10046   # 禁止持有反向持仓（已禁用对冲）

# 资源限制代码
TRADE_RETCODE_NO_MONEY = 10019          # 资金不足（保证金不足）
TRADE_RETCODE_LIMIT_ORDERS = 10033      # 挂单数量已达上限
TRADE_RETCODE_LIMIT_VOLUME = 10034      # 订单和持仓的交易量已达上限
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # 未平仓持仓数量已达上限

# 技术问题代码
TRADE_RETCODE_ERROR = 10011             # 请求处理错误
TRADE_RETCODE_TIMEOUT = 10012           # 请求因超时而取消
TRADE_RETCODE_NO_QUOTES = 10021         # 没有可用于处理请求的报价
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # 请求过于频繁
TRADE_RETCODE_LOCKED = 10028            # 请求正在处理中，已锁定
TRADE_RETCODE_FROZEN = 10029            # 订单或持仓被冻结
TRADE_RETCODE_NO_CONNECTION = 10031     # 未连接到交易服务器

# 向后兼容别名
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# 状态管理代码
TRADE_RETCODE_ORDER_CHANGED = 10023     # 请求处理期间订单状态发生变化
TRADE_RETCODE_NO_CHANGES = 10025        # 请求中的参数没有变化
TRADE_RETCODE_POSITION_CLOSED = 10036   # 指定 ID 的持仓已平仓
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # 此持仓已有平仓订单
TRADE_RETCODE_REJECT_CANCEL = 10041     # 挂单激活被拒绝并已取消
```

## 交易结果未知（传输失败）

交易调用（`order_send`、`order_modify`、`order_close`）可能在 **transport 层**失败（gRPC `UNAVAILABLE`、`DEADLINE_EXCEEDED`、`UNKNOWN` 或 `INTERNAL`），但请求**可能已经到达终端**。重新发送可能导致交易**重复执行**，因此 SDK 不会自动重试，而是抛出 `TradeOutcomeUnknownError`。非交易类（只读）调用仍会自动重试 / 重新连接。

`TradeOutcomeUnknownError` 同时属于 `ApiError`（其 `error_code` 为 `"TRADE_OUTCOME_UNKNOWN"`）和 `grpc.aio.AioRpcError`；其 `code()` / `details()` 会保留原始 transport 状态，因此 `except ApiError` 和 `except grpc.RpcError` 都可以捕获它。它的 `operation` 属性会指出失败的调用。

**不要不加判断就重新发送。** 订单可能已经执行，也可能没有。先对照实际状态进行核查（`order_history`、`opened_orders`），确认交易未执行后再重发。

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # 请求可能已到达终端后 transport 才失败 — 不要重新发送。
    # 重试前先通过 order_history / opened_orders 核对实际状态。
    print(f"交易结果未知：{e.operation}：{e.code()} {e.details()}")
```

