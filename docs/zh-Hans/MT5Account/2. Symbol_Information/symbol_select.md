# 在 Market Watch 中添加或移除交易品种

> **请求：** 在 Market Watch 窗口中添加或移除交易品种，使其可用于交易和数据订阅。

**API 信息：**

* **底层 API：** `MT5Account.symbol_select(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.MarketInfo`
* **Proto 定义：** `SymbolSelect`（定义于 `mt5-term-api-market-info.proto`）

### RPC

* **服务：** `mt5_term_api.MarketInfo`
* **方法：** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **底层客户端（自动生成）：** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 在 Market Watch 窗口中添加或移除交易品种（使其可用或不可用于交易和订阅）。
* **用途：** 交易或订阅交易品种数据前需要先将其添加到 Market Watch；MT5 只允许对其中的交易品种执行这些操作。
* **适用场景：** 对某个交易品种执行交易操作或数据订阅前，以及清理不再使用的交易品种时。

---

## 🎯 用途

使用此方法管理 Market Watch：

* 交易前将交易品种添加到 Market Watch
* 启用交易品种的报价订阅
* 移除不再使用的交易品种，以减少额外开销
* 以编程方式准备交易环境
* 交易时段结束后清理 Market Watch
* 确认交易品种可用于相关操作

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [symbol_select - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## 方法签名

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**请求消息：**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**响应消息：**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 输入参数

| 参数 | 类型 | 描述 |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol` | `str`（必填） | 交易品种名称（例如 "EURUSD"、"BTCUSD"） |
| `select` | `bool`（必填） | `True` = 添加到 Market Watch，`False` = 移除 |
| `deadline` | `datetime`（可选） | gRPC 调用截止时间（UTC 时间） |
| `cancellation_event` | `asyncio.Event`（可选） | 用于取消操作的事件 |

---

## ⬆️ 输出

| 字段 | 类型 | Python 类型 | 描述 |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool` | 操作成功时为 `True`，失败时为 `False` |

**返回值：** 方法返回 `SymbolSelectData` 对象，其中包含操作是否成功的状态。

---

## 🧱 相关 enum

此方法不使用 enum。

---

## 🧩 说明与提示

* **交易前必须添加：** 交易品种必须位于 Market Watch 中，才能对其进行交易或订阅数据。
* **幂等操作：** 添加已选中的交易品种，或移除已移除的交易品种，都会返回成功。
* **不存在的交易品种：** 选中不存在的交易品种会返回 `success=False`。
* **管理 Market Watch：** 可使用此方法以编程方式管理 MT5 中显示的交易品种。
* **性能：** 从 Market Watch 中移除不再使用的交易品种，有助于提升性能并减少网络流量。
* **交易品种分组：** 某些经纪商会将交易品种分组；名称必须完全匹配，包括后缀。
* **区分大小写：** 交易品种名称区分大小写（通常使用大写字母）。
* **成功状态：** 请务必检查 `data.success`，确认操作已成功完成。

---

## 🔗 使用示例

### 1）将交易品种添加到 Market Watch（推荐）

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """交易前将交易品种添加到 Market Watch"""

    # 添加交易品种
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"已将 {symbol} 添加到 Market Watch")
        return True
    else:
        print(f"无法将 {symbol} 添加到 Market Watch")
        return False

# 用法
success = await add_to_market_watch(account, "EURUSD")
```

### 2）从 Market Watch 中移除交易品种

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """从 Market Watch 中移除交易品种"""

    # 移除交易品种
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"已从 Market Watch 中移除 {symbol}")
        return True
    else:
        print(f"无法移除 {symbol}")
        return False

# 用法
await remove_from_market_watch(account, "GBPJPY")
```

### 3）批量添加多个交易品种并处理 error

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """将多个交易品种添加到 Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"已添加：{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"添加失败：{symbol}")

    print(f"\n已添加：{len(results['added'])} 个，失败：{len(results['failed'])} 个")
    return results

# 用法
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4）设置交易环境

```python
async def setup_trading_symbols(account: MT5Account):
    """在交易时段开始前设置交易品种"""

    # 定义所需的交易品种
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("正在设置交易环境……")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} 已就绪")
        else:
            print(f"  {symbol} 添加失败 - 请检查交易品种名称")
            return False

    print("所有交易品种均已准备就绪！")
    return True

# 用法
if await setup_trading_symbols(account):
    print("开始执行交易策略……")
```

### 5）清理不再使用的交易品种

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """移除指定交易品种以外的所有品种"""

    # 获取 Market Watch 中当前的全部交易品种

    # 获取交易品种总数
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # 先收集所有名称：移除交易品种会导致索引变化，
    # 因此不要在按索引遍历时直接移除。
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # 再单独遍历列表，移除不在保留名单中的交易品种
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"已移除：{symbol}")

    print(f"\n已从 Market Watch 移除 {len(removed)} 个交易品种")
    return removed

# 用法
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6）设置超时并确认交易品种选择结果

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """在指定时间内选中或移除交易品种"""

    # 计算截止时间
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "已添加到 Market Watch" if select else "已从 Market Watch 中移除"
        verb = "添加" if select else "移除"
        if data.success:
            print(f"{symbol} {action}")
        else:
            print(f"无法{verb} {symbol}")

        return data.success

    except Exception as e:
        print(f"选择 {symbol} 时超时或发生 错误：{e}")
        return False

# 用法
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7）为策略准备交易品种

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    为交易策略配置 Market Watch。

    Args:
        strategy_symbols: 字典，键为交易品种，值表示是否应选中。
    """

    print("正在为策略配置 Market Watch……")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = f"{symbol} 已添加到 Market Watch" if should_select else f"{symbol} 已从 Market Watch 中移除"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = f"{status} {action}"
        print(action_word)

    print(f"\n结果：{success_count} 个成功，{fail_count} 个失败")

    if fail_count > 0:
        print("警告：部分交易品种操作失败，请检查名称")
        return False

    return True

# 用法
strategy_config = {
    "EURUSD": True,   # 添加
    "GBPUSD": True,   # 添加
    "USDJPY": True,   # 添加
    "XAUUSD": False,  # 移除
    "BTCUSD": False   # 移除
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch 配置成功！")
```

---

## 📚 另请参阅

* [symbol_exist](./symbol_exist.md) - 检查服务器上是否存在交易品种
* [symbol_name](./symbol_name.md) - 根据索引获取交易品种名称
* [symbols_total](./symbols_total.md) - 获取交易品种总数
* [symbol_info_tick](./symbol_info_tick.md) - 获取交易品种 tick 数据（需要先选中交易品种）
