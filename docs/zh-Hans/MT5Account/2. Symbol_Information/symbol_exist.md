# 检查交易品种是否存在

> **请求：** 检查交易平台上是否存在指定名称的交易品种。

**API 信息：**

* **底层 API：** `MT5Account.symbol_exist(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.MarketInfo`
* **Proto 定义：** `SymbolExist`（定义于 `mt5-term-api-market-info.proto`）

### RPC

* **服务：** `mt5_term_api.MarketInfo`
* **方法：** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **底层客户端（自动生成）：** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 检查交易品种是否存在，以及它是标准品种还是自定义品种。
* **用途：** 在交易或查询数据前验证交易品种名称。
* **适用场景：** 交易或订阅交易品种数据前使用。

---

## 🎯 用途

用于验证交易品种：

* 检查交易平台上是否存在该交易品种
* 区分标准品种和自定义品种
* 验证用户输入
* 避免查询不存在的交易品种时出错
* 交易前检查

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [symbol_exist - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## 方法签名

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**请求消息：**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**响应消息：**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 输入参数

| 参数 | 类型 | 描述 |
| --- | --- | --- |
| `symbol` | `str`（必填） | 要检查的交易品种名称 |
| `deadline` | `datetime`（可选） | gRPC 调用的截止时间（UTC 时间） |
| `cancellation_event` | `asyncio.Event`（可选） | 用于取消操作的事件 |

---

## ⬆️ 输出 - `SymbolExistData`

| 字段 | 类型 | Python 类型 | 描述 |
| --- | --- | --- | --- |
| `exists` | `bool` | `bool` | 如果交易品种存在则为 True |
| `is_custom` | `bool` | `bool` | 如果是自定义交易品种（非标准品种）则为 True |

---

## 🧩 说明与提示

* **自动重新连接：** 内置机制可防护临时 gRPC 错误。
* **区分大小写：** symbol 名称区分大小写。

---

## 🔗 使用示例

### 1）检查交易品种是否存在

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD 存在（{symbol_type}）")
    else:
        print("[ERROR] EURUSD 不存在")
```

### 2）交易前验证交易品种

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """交易前验证交易品种是否存在"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] 交易品种 {symbol} 不存在")
        return False

    print(f"[OK] 交易品种 {symbol} 已验证")
    return True

# 用法：
if await validate_symbol(account, "EURUSD"):
    # 下单
    pass
```

### 3）检查多个交易品种

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """检查哪些交易品种存在"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # 打印结果
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'存在' if exists else '未找到'}")

    return results

# 用法：
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4）筛选有效交易品种

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """筛除不存在的交易品种"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(symbols)} 个交易品种中有 {len(valid_symbols)} 个有效")
    return valid_symbols

# 用法：
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5）识别自定义交易品种

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """获取交易品种类型（标准/自定义/不存在）"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# 用法：
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"EURUSD 类型：{symbol_type}")
```

---

## 常见用法

### 快速检查是否存在

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """快速检查交易品种是否存在"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 另请参阅

* [symbols_total](./symbols_total.md) - 获取交易品种总数
* [symbol_name](./symbol_name.md) - 根据索引获取交易品种名称
* [symbol_select](./symbol_select.md) - 在 Market Watch 中添加或移除交易品种
