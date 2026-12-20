# 根据索引获取交易品种名称

> **请求：** 根据索引位置获取交易品种名称。

**API 信息：**

* **底层 API：** `MT5Account.symbol_name(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.MarketInfo`
* **Proto 定义：** `SymbolName`（定义于 `mt5-term-api-market-info.proto`）

### RPC

* **服务：** `mt5_term_api.MarketInfo`
* **方法：** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **底层客户端（自动生成）：** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 根据交易品种列表中的数字索引位置获取名称。
* **用途：** 按顺序枚举交易品种，并以编程方式遍历可用交易品种。
* **适用场景：** 与 `symbols_total()` 配合，遍历全部交易品种或 Market Watch 中的交易品种。

---

## 🎯 用途

使用此方法枚举交易品种：

* 遍历全部可用交易品种
* 根据位置获取 Market Watch 中的交易品种
* 以编程方式构建交易品种列表
* 实现交易品种选择界面
* 查找可用的交易工具
* 将索引位置映射为交易品种名称

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [symbol_name - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## 方法签名

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**请求消息：**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**响应消息：**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 输入参数

| 参数 | 类型 | 描述 |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index` | `int`（必填） | 交易品种索引，从 0 开始计数 |
| `selected` | `bool`（必填） | True = 仅限 Market Watch；False = 所有可用交易品种 |
| `deadline` | `datetime`（可选） | gRPC 调用截止时间（UTC 时间） |
| `cancellation_event` | `asyncio.Event`（可选） | 用于取消操作的事件 |

---

## ⬆️ 输出

| 字段 | 类型 | Python 类型 | 描述 |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str` | 指定索引位置上的交易品种名称 |

**返回值：** 方法返回 `SymbolNameData` 对象，交易品种名称保存在 `name` 字段中。

---

## 🧩 说明与提示

* **自动重新连接：** 内置机制可防护临时 gRPC 错误，并通过 `execute_with_reconnect` 自动重新连接。
* **默认超时：** 如果 `deadline` 为 `None`，方法会一直等待，直到服务器超时或操作完成。
* **读取结果：** 返回对象的 `.name` 字段包含交易品种名称字符串。
* **索引范围：** 有效索引为 0 到 `symbols_total() - 1`。超出范围的索引会引发错误。
* **已选中与全部交易品种：** `selected=True` 表示只查询 Market Watch 中的交易品种；`selected=False` 表示查询经纪商提供的全部交易品种。
* **顺序依赖：** 如果 Market Watch 内容发生变化，交易品种顺序可能也会变化。
* **从零开始计数：** 第一个交易品种的索引是 0，而不是 1。
* **与 symbols_total 配合使用：** 请先调用 `symbols_total()`，获取有效索引范围。

---

## 🔗 使用示例

### 1）获取 Market Watch 中的全部交易品种

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """获取 Market Watch 中的全部交易品种"""

    # 获取 Market Watch 中的交易品种总数
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Market Watch 中找到 {total} 个交易品种")

    # 遍历并收集全部交易品种名称
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# 用法
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Market Watch 中的交易品种：{mw_symbols}")
```

### 2）获取经纪商提供的全部可用交易品种

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """获取经纪商提供的全部可用交易品种"""

    # 获取全部交易品种的总数
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"经纪商共提供 {total} 个交易品种")

    # 遍历并收集全部交易品种名称
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# 用法
all_symbols = await get_all_broker_symbols(account)
print(f"可用交易品种总数：{len(all_symbols)}")
```

### 3）打印 Market Watch 中前 10 个交易品种

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """显示 Market Watch 中的前 N 个交易品种"""

    print(f"Market Watch 中的前 {count} 个交易品种：")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] 索引 {i}：{e}")
            break

# 用法
await print_first_symbols(account, count=10)
```

### 4）查找名称符合某种模式的交易品种

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """查找名称符合文本模式的交易品种"""

    # 获取交易品种总数
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # 搜索匹配项
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# 用法
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"找到 {len(usd_symbols)} 个名称包含 'USD' 的交易品种：{usd_symbols}")
```

### 5）比较 Market Watch 与全部可用交易品种

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """比较 Market Watch 中的交易品种与全部可用交易品种"""

    # 获取 Market Watch 中的交易品种
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # 获取经纪商提供的全部交易品种
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"交易品种统计：")
    print(f"  Market Watch：{mw_total} 个")
    print(f"  经纪商提供：{all_total} 个")
    print(f"  不在 Market Watch 中：{all_total - mw_total} 个")

# 用法
await compare_symbol_lists(account)
```

### 6）通过 error-handling 安全获取交易品种列表

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """通过健壮的 error-handling 获取交易品种"""

    symbols = []

    try:
        # 获取交易品种总数
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # 逐个遍历，并处理可能的 error
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"获取索引 {i} 处的交易品种时发生错误：{e}")
                # 继续处理下一个交易品种
                continue

        print(f"已成功获取 {len(symbols)}/{total} 个交易品种")

    except Exception as e:
        print(f"获取交易品种数量时发生错误：{e}")

    return symbols

# 用法
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7）设置超时获取交易品种名称

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# 设置截止时间
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"第一个交易品种：{symbol_data.name}")
except Exception as e:
    print(f"超时或发生错误：{e}")
```

### 8）构建包含元数据的交易品种字典

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """构建索引到交易品种信息的映射字典"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # 获取其他信息
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# 用法
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']}（digits={info['digits']}）")
```

---

## 📚 另请参阅

* [symbols_total](./symbols_total.md) - 获取交易品种总数（调用 symbol_name 前先使用）
* [symbol_exist](./symbol_exist.md) - 检查指定交易品种是否存在
* [symbol_select](./symbol_select.md) - 在 Market Watch 中添加或移除交易品种
