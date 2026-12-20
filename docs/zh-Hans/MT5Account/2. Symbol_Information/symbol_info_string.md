# 获取交易品种的 string 类型属性

> **请求：** 获取交易品种的 string 类型属性值。

**API 信息：**

* **底层 API：** `MT5Account.symbol_info_string(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.MarketInfo`
* **Proto 定义：** `SymbolInfoString`（定义于 `mt5-term-api-market-info.proto`）

### RPC

* **服务：** `mt5_term_api.MarketInfo`
* **方法：** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **底层客户端（自动生成）：** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 获取交易品种的单个 string 属性值（DESCRIPTION、CURRENCY_BASE、PATH 等）。
* **用途：** 读取特定的文本属性，例如货币代码、说明和元数据。
* **适用场景：** 需要获取多个属性时使用 `symbol_params_many()`；只查询单个属性时使用此方法。

---

## 🎯 用途

使用此方法查询指定的 string 类型交易品种属性：

* 获取交易品种说明和显示名称
* 获取货币代码（基础货币、盈利货币、保证金货币）
* 查看交易品种路径和分类
* 获取交易所和 ISIN 信息
* 查询交易品种公式和元数据
* 查看银行和国家信息

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [symbol_info_string - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## 方法签名

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**请求消息：**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**响应消息：**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 输入参数

| 参数 | 类型 | 描述 |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol` | `str`（必填） | 交易品种名称 |
| `property` | `SymbolInfoStringProperty`（enum） | 要获取的属性（DESCRIPTION、PATH 等） |
| `deadline` | `datetime`（可选） | gRPC 调用截止时间（UTC 时间） |
| `cancellation_event` | `asyncio.Event`（可选） | 用于取消操作的事件 |

---

## ⬆️ 输出

| 字段 | 类型 | Python 类型 | 描述 |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str` | 该属性对应的 string 值 |

**返回值：** 方法返回 `SymbolInfoStringData` 对象，所请求属性的值保存在 `value` 字段中。

---

## 🧱 相关 enum（来自 proto）

> **说明：** 在 Python 代码中，请使用 market_info 模块中的完整 enum 路径。

### `SymbolInfoStringProperty`

定义于 `mt5-term-api-market-info.proto`。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | 交易品种基础信息 |
| `SYMBOL_CATEGORY` | 1 | 交易品种类别 |
| `SYMBOL_COUNTRY` | 2 | 交易品种所属国家 |
| `SYMBOL_SECTOR_NAME` | 3 | 行业板块名称 |
| `SYMBOL_INDUSTRY_NAME` | 4 | 行业名称 |
| `SYMBOL_CURRENCY_BASE` | 5 | 基础货币 |
| `SYMBOL_CURRENCY_PROFIT` | 6 | 盈利货币 |
| `SYMBOL_CURRENCY_MARGIN` | 7 | 保证金货币 |
| `SYMBOL_BANK` | 8 | 报价银行 |
| `SYMBOL_DESCRIPTION` | 9 | 交易品种说明 |
| `SYMBOL_EXCHANGE` | 10 | 交易所名称 |
| `SYMBOL_FORMULA` | 11 | 自定义交易品种的计算公式 |
| `SYMBOL_ISIN` | 12 | ISIN 代码 |
| `SYMBOL_PAGE` | 13 | 网页 URL |
| `SYMBOL_PATH` | 14 | 交易品种树中的路径 |

**Python 用法：**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 获取交易品种说明
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"说明：{desc.value}")

# 获取货币对信息
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"货币对：{base.value}/{profit.value}")
```

---

## 🧩 说明与提示

* **自动重新连接：** 内置机制可防护临时 gRPC 错误，并通过 `execute_with_reconnect` 自动重新连接。
* **默认超时：** 如果 `deadline` 为 `None`，方法会一直等待，直到服务器超时或操作完成。
* **读取属性值：** 返回的 `SymbolInfoStringData` 对象通过 `.value` 字段提供 string 值。
* **货币属性：** CURRENCY_BASE、CURRENCY_PROFIT 和 CURRENCY_MARGIN 对保证金与盈利计算很重要。
* **路径格式：** SYMBOL_PATH 使用反斜杠分隔，例如 `Forex\\Majors\\EURUSD`。
* **空值：** 如果经纪商未设置某些属性，返回值可能是空 string。
* **ISIN 代码：** 仅股票、债券等证券通常提供此信息。

---

## 🔗 使用示例

### 1）获取交易品种说明

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 获取交易品种说明
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"说明：{result.value}")  # Output: Description: Euro vs US Dollar
```

### 2）获取三种货币代码（基础货币、盈利货币、保证金货币）

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 获取全部三种货币代码
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"XAUUSD 货币信息：")
print(f"  基础货币：{base.value}")      # XAU (Gold)
print(f"  盈利货币：{profit.value}")  # USD
print(f"  保证金货币：{margin.value}")  # USD
```

### 3）获取交易品种路径并解析层级

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# 解析路径层级
path = result.value
folders = path.split("\\")

print(f"交易品种路径：{path}")
print(f"层级：{' > '.join(folders)}")
# 输出：层级结构： Forex > Majors > EURUSD
```

### 4）获取股票的 ISIN 代码

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL 的 ISIN：{result.value}")
else:
    print("没有可用的 ISIN 信息")
```

### 5）获取交易所名称

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"交易所：{result.value}")
```

### 6）显示交易品种元数据

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """显示交易品种的完整 string 元数据"""

    # 获取说明
   desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # 获取路径
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # 获取货币代码
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"交易品种元数据：{symbol}")
    print(f"  说明：{desc.value}")
    print(f"  路径：{path.value}")
    print(f"  基础货币：{base_curr.value}")
    print(f"  盈利货币：{profit_curr.value}")

# 用法
await display_symbol_metadata(account, "EURUSD")
```

### 7）设置超时获取交易品种信息

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"说明：{result.value}")
except Exception as e:
    print(f"超时或发生错误：{e}")
```

---

## 📚 另请参阅

* [symbol_info_double](./symbol_info_double.md) - 获取 double 属性
* [symbol_info_integer](./symbol_info_integer.md) - 获取 integer 属性
* [symbol_params_many](./symbol_params_many.md) - 一次获取全部交易品种参数
