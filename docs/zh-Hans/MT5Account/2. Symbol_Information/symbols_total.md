# 获取交易品种总数

> **请求：** 获取交易平台上可用交易品种的总数。

**API 信息：**

* **底层 API：** `MT5Account.symbols_total(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.MarketInfo`
* **Proto 定义：** `SymbolsTotal`（定义于 `mt5-term-api-market-info.proto`）

### RPC

* **服务：** `mt5_term_api.MarketInfo`
* **方法：** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **底层客户端（自动生成）：** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 获取平台上可用交易品种的总数。
* **用途：** 查看可用交易品种数量，可统计全部品种，也可只统计 Market Watch 中的品种。
* **适用场景：** 快速统计交易品种。遍历交易品种时，优先使用 `symbol_params_many()`（一次调用），而不是多次调用 `symbol_name()`。

---

## 🎯 用途

使用此方法统计交易品种：

* 查看平台上的交易品种总数
* 统计 Market Watch 中的交易品种
* 验证交易品种是否可用
* 遍历交易品种前快速检查数量
* 监控交易品种列表的变化

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [symbols_total - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## 方法签名

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**请求消息：**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**响应消息：**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**参数映射：**
- Python 参数 `selected_only` 对应 protobuf 字段 `mode`

---

## 🔽 输入参数

| 参数 | 类型 | 描述 |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool`（必填） | True = 仅统计 Market Watch 中的交易品种；False = 统计全部 |
| `deadline` | `datetime`（可选） | gRPC 调用截止时间（UTC 时间） |
| `cancellation_event` | `asyncio.Event`（可选） | 用于取消操作的事件 |

**用法：**

```python
from datetime import datetime, timedelta

# 统计全部交易品种
data = await account.symbols_total(selected_only=False)

# 仅统计 Market Watch 中的交易品种
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ 输出 - `SymbolsTotalData`

| 字段 | 类型 | Python 类型 | 描述 |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int` | 交易品种总数 |

**返回值：** 方法返回 `SymbolsTotalData` 对象，数量保存在 `total` 字段中。

---

## 🧱 相关 enum（来自 proto）

此方法不使用 enum。

---

## 🧩 说明与提示

* **自动重新连接：** 内置机制可防护临时 gRPC 错误。
* **Market Watch 与全部品种：** `selected_only=True` 仅统计 Market Watch 中可见的交易品种；`False` 则统计全部可用交易品种。
* **需要先连接：** 请先调用 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **线程安全：** 可在多个 asyncio 任务中并发调用。
* **性能：** 这是一个轻量级调用，可在执行操作前用于验证。
* **返回类型：** 方法返回 `SymbolsTotalData` protobuf 对象（Python 类型与字段类型相符）。

---

## 🔗 使用示例

### 1）获取交易品种总数

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # 统计全部交易品种
        data_all = await account.symbols_total(selected_only=False)
        print(f"可用交易品种总数：{data_all.total}")

        # 统计 Market Watch 中的交易品种
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Market Watch 中的交易品种：{data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2）比较 Market Watch 与全部交易品种

```python
async def compare_symbol_counts(account: MT5Account):
    """比较 Market Watch 与全部可用交易品种的数量"""
    # 获取数量
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\n交易品种统计：")
    print(f"  全部可用：{all_symbols.total}")
    print(f"  Market Watch：{mw_symbols.total}")
    print(f"  不在 Market Watch 中：{all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# 用法：
stats = await compare_symbol_counts(account)
```

### 3）检查是否有可用交易品种

```python
async def has_symbols(account: MT5Account) -> bool:
    """检查是否有可用交易品种"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] 有 {data.total} 个可用交易品种")
        return True
    else:
        print("[WARNING] 没有可用交易品种")
        return False

# 用法：
if await has_symbols(account):
    print("可以开始交易")
```

### 4）监控交易品种数量变化

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """监控交易品种数量是否变化"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] 已将交易品种添加到 Market Watch：当前共 {count} 个")
                else:
                    print(f"[-] 已从 Market Watch 移除交易品种：当前共 {count} 个")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch：{count} 个交易品种")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 用法：
# await monitor_symbol_count(account, interval=60.0)
```

### 5）遍历前验证交易品种数量

```python
async def iterate_symbols_safe(account: MT5Account):
    """先验证，再安全遍历交易品种"""
    # 先检查数量
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Market Watch 中没有交易品种")
        return []

    print(f"[OK] 找到 {data.total} 个交易品种")

    # 现在可以开始遍历
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# 用法：
symbols = await iterate_symbols_safe(account)
print(f"交易品种：{symbols}")
```

### 6）计算 Market Watch 使用率

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """统计 Market Watch 使用情况"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nMarket Watch 使用情况：")
    print(f"  已使用 {total} 个可用交易品种中的 {used} 个（{usage_pct:.1f}%）")

    return result

# 用法：
usage = await calculate_mw_usage(account)
```

### 7）等待交易品种加载

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """等待至少指定数量的交易品种变为可用"""
    import time
    start_time = time.time()

    print(f"正在等待至少加载 {min_symbols} 个交易品种……")

    while True:
        # 检查是否超时
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"超时：{timeout_seconds} 秒后交易品种仍未加载")

        # 检查交易品种数量
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] 已加载 {count} 个交易品种")
            return count

        print(f"[INFO] 等待中……（当前 {count} 个交易品种）")
        await asyncio.sleep(check_interval)

# 用法：
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8）记录交易品种统计信息

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """记录完整的交易品种统计信息"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("SYMBOL STATISTICS")
    logging.info("=" * 60)
    logging.info(f"可用交易品种总数：{all_data.total}")
    logging.info(f"Market Watch 中的交易品种：{mw_data.total}")
    logging.info(f"隐藏的交易品种：{all_data.total - mw_data.total}")
    logging.info("=" * 60)

# 用法：
await log_symbol_statistics(account)
```

---

## 常见模式

### 快速统计

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """获取 Market Watch 中的交易品种数量"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### 验证交易品种已加载

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """检查交易品种是否已加载"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 另请参阅

* [symbol_params_many](./symbol_params_many.md) - 获取全部交易品种的完整参数（遍历时推荐使用）
* [symbol_name](./symbol_name.md) - 根据索引获取交易品种名称
* [symbol_exist](./symbol_exist.md) - 检查指定交易品种是否存在
* [symbol_select](./symbol_select.md) - 在 Market Watch 中添加或移除交易品种
