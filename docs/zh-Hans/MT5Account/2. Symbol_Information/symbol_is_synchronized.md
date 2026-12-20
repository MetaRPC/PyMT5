# 检查交易品种是否已同步

> **请求：** 检查交易品种数据是否已与服务器同步。

**API 信息：**

* **底层 API：** `MT5Account.symbol_is_synchronized(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.MarketInfo`
* **Proto 定义：** `SymbolIsSynchronized`（定义于 `mt5-term-api-market-info.proto`）

### RPC

* **服务：** `mt5_term_api.MarketInfo`
* **方法：** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **底层客户端（自动生成）：** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 检查交易品种的市场数据当前是否已与经纪商服务器同步。
* **用途：** 在查询价格或下单前，确认交易品种数据有效且为最新。
* **适用场景：** 选中交易品种后、读取 tick 数据前，或验证交易品种是否可用时。

---

## 🎯 用途

使用此方法确认交易品种数据是否可用：

* 交易前检查交易品种同步状态
* 调用 `symbol_select()` 后验证数据
* 确保 tick 数据是最新且有效的
* 排查缺失或过时的市场数据
* 为交易品种选择流程实现重试逻辑
* 操作前确认交易品种连接状态

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [symbol_is_synchronized - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## 方法签名

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**请求消息：**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**响应消息：**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 输入参数

| 参数 | 类型 | 描述 |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol` | `str`（必填） | 要检查的交易品种名称 |
| `deadline` | `datetime`（可选） | gRPC 调用截止时间（UTC 时间） |
| `cancellation_event` | `asyncio.Event`（可选） | 用于取消操作的事件 |

---

## ⬆️ 输出

| 字段 | 类型 | Python 类型 | 描述 |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool` | 如果交易品种数据已同步，则为 True |

**返回值：** 方法返回 `SymbolIsSynchronizedData` 对象，其中包含布尔字段 `synchronized`。

---

## 🧩 说明与提示

* **自动重新连接：** 内置机制可防护临时 gRPC 错误，并通过 `execute_with_reconnect` 自动重新连接。
* **默认超时：** 如果 `deadline` 为 `None`，方法会一直等待，直到服务器超时或操作完成。
* **读取结果：** 返回对象包含 `.synchronized` 字段（不是 `.is_synchronized`）。
* **选中交易品种：** 如果 `synchronized` 为 `False`，请调用 `symbol_select(symbol, True)` 将交易品种添加到 Market Watch。
* **同步延迟：** 选中交易品种后，同步可能需要 1–2 秒。
* **重试逻辑：** 等待同步时，可通过间隔轮询实现重试。
* **Tick 数据依赖：** 如果交易品种尚未同步，`symbol_info_tick()` 可能返回零值或过时数据。
* **这不是错误：** 返回 `False` 是正常状态，并不表示发生了错误。

---

## 🔗 使用示例

### 1）检查交易品种是否已同步

```python

# 检查同步状态
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("交易品种已同步")
else:
    print("交易品种尚未同步")
```

### 2）获取 tick 前确保交易品种已同步

```python

async def get_synchronized_tick(account, symbol: str):
    """仅在交易品种已同步时获取 tick 数据"""

    # 检查同步状态
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"交易品种 {symbol} 尚未同步，正在选中……")

        # 选中交易品种
        await account.symbol_select(symbol, True)

        # 等待一会儿，让同步完成
        import asyncio
        await asyncio.sleep(1)

        # 再次检查
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"{symbol} 同步失败")

    # 现在可以安全获取 tick
    tick = await account.symbol_info_tick(symbol)
    return tick

# 用法
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid：{tick.bid}，Ask： {tick.ask}")
```

### 3）在超时时间内等待同步

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """在指定时间内等待交易品种完成同步"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # 检查当前状态
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} 已同步")
            return True

        # 检查是否超时
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"等待 {symbol} 同步超时")
            return False

        # 等待后再次检查
        await asyncio.sleep(check_interval)

# 用法
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("可以开始交易")
else:
    print("交易品种不可用")
```

### 4）批量检查多个交易品种

```python

async def check_symbols_sync(account, symbols: list[str]):
    """检查多个交易品种的同步状态"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"检查 {symbol} 时发生错误：{e}")
            results[symbol] = False

    # 显示结果
    print(f"{'交易品种':<10} {'状态':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "已同步" if is_synced else "未同步"
        print(f"{symbol:<10} {status:<15}")

    return results

# 用法
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5）选中交易品种并等待同步

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """选中交易品种并等待同步完成"""

    # 先检查是否已经同步
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} 已经同步")
        return True

    # 选中交易品种
    print(f"正在选中 {symbol}……")
    await account.symbol_select(symbol, True)

    # 使用指数退避方式重试
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5 秒、1 秒、1.5 秒、2 秒、2.5 秒

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} 已在第 {attempt + 1} 次尝试后同步")
            return True

        print(f"第 {attempt + 1}/{max_retries} 次尝试：仍在等待……")

    print(f"尝试 {max_retries} 次后，{symbol} 仍未同步")
    return False

# 用法
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick：{tick.bid}/{tick.ask}")
```

### 6）使用截止时间检查同步状态

```python
from datetime import datetime, timedelta, timezone

# 为调用设置截止时间
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("交易品种已同步")
    else:
        print("交易品种需要同步")
except Exception as e:
    print(f"超时或发生错误：{e}")
```

### 7）执行交易前验证准备状态

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    全面检查交易品种是否已准备好进行交易。
    只有交易品种存在、已选中且已同步时才返回 True。
    """

    # 第一步：检查交易品种是否存在
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"交易品种 {symbol} 不存在")
        return False
    print("交易品种存在")

    # 第二步：检查是否已选中
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print("交易品种尚未选中，正在添加到 Market Watch……")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # 第三步：检查同步状态
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print("正在等待同步……")

        # 最多等待 5 秒
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"交易品种 {symbol} 同步失败")
            return False

    print(f"交易品种 {symbol} 已准备好进行交易")
    return True

# 用法
if await validate_symbol_ready(account, "EURUSD"):
    # 可以安全下单
    print("继续执行交易……")
else:
    print("无法交易：交易品种尚未准备就绪")
```

---

## 📚 另请参阅

* [symbol_select](./symbol_select.md) - 在 Market Watch 中选中/取消选中交易品种
* [symbol_exist](./symbol_exist.md) - 检查交易品种是否存在
* [symbol_info_tick](./symbol_info_tick.md) - 获取当前 tick 数据（需要交易品种已同步）
* [symbol_info_integer](./symbol_info_integer.md) - 获取交易品种的 integer 类型属性
