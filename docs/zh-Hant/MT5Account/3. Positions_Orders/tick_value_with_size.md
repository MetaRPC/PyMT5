# 取得商品的 Tick Value 與合約規模

> **請求：** 多個商品的 tick value 與合約規模資訊。

**API 資訊：**

* **低階 API：** `MT5Account.tick_value_with_size(...)`（定義於 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服務：** `mt5_term_api.AccountHelper`
* **Proto 定義：** `TickValueWithSize`（定義於 `mt5-term-api-account-helper.proto`）
* **本方法中的列舉：** 0 個列舉（單純資料結構）

### RPC

* **服務：** `mt5_term_api.AccountHelper`
* **方法：** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **低階用戶端（產生的）：** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 重點摘要

* **它是什麼。** 在一次呼叫中取得多個商品的 tick value 與合約規模。
* **為何需要它。** 以帳戶貨幣計算部位價值、保證金需求與損益。
* **何時使用。** 交易前使用，以了解用於風險計算的 tick value 與合約規模。

---

## 🎯 用途

用它來取得關鍵的交易參數：

* 取得 tick value（一個 tick 移動的價值）
* 取得 tick size（最小價格變動）
* 取得合約規模（lot 大小）
* 計算每 tick 損益
* 了解保證金需求
* 有效率地批次查詢多個商品

---

## 📚 教學

如需含範例的逐行詳細說明，請參閱：
**-> [tick_value_with_size - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 方法簽章

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**請求訊息：**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**回覆訊息：**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 輸入

| 參數          | 型別                    | 說明                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]`（必填）     | 要查詢的商品名稱清單                                    |
| `deadline`    | `datetime`（選用）      | gRPC 呼叫的截止時間（UTC datetime）                    |
| `cancellation_event` | `asyncio.Event`（選用） | 用於取消操作的事件                               |

**用法：**

```python
from datetime import datetime, timedelta, timezone

# 查詢多個商品
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ 輸出 - `TickValueWithSizeData`

| 欄位                     | 型別                      | Python 型別            | 說明                                     |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | 每個商品的 tick value/size 資訊清單      |

**每個 TickSizeSymbol 包含：**

| 欄位                   | 型別     | Python 型別 | 說明                                                 |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | 結果集中的索引                                       |
| `Name`                 | `string` | `str`       | 商品名稱                                             |
| `TradeTickValue`       | `double` | `float`     | Tick value（獲利與虧損皆適用）                       |
| `TradeTickValueProfit` | `double` | `float`     | 用於獲利計算的 tick value                            |
| `TradeTickValueLoss`   | `double` | `float`     | 用於虧損計算的 tick value                            |
| `TradeTickSize`        | `double` | `float`     | 最小價格變動（tick size）                            |
| `TradeContractSize`    | `double` | `float`     | 合約規模（lot 大小，例如 EURUSD 為 100000）          |

---

## 🧩 注意事項與提示

* **批次查詢：** 在一次呼叫中查詢多個商品以提升效率。
* **Tick value：** 一個 tick 移動以帳戶貨幣計的價值。
* **合約規模：** 一個標準 lot 的大小（例如 EURUSD 為 100000 單位）。
* **損益計算：** 使用 tick value 與 tick size 計算每 pip/tick 的 P/L。
* **自動重新連線：** 內建保護機制，可在暫時性 gRPC 錯誤時運作。
* **需要連線：** 請先呼叫 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **執行緒安全：** 可從多個 asyncio 任務並行呼叫。

---

## 🔗 使用範例

### 1) 取得多個商品的 tick value

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  Tick Value: ${info.TradeTickValue:.2f}")
            print(f"  Tick Size: {info.TradeTickSize}")
            print(f"  Contract Size: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 計算每 pip 獲利

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """計算給定商品與量的每 pip 獲利"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"找不到商品 {symbol}")

    info = data.symbol_tick_size_infos[0]

    # 計算每 pip 獲利（假設多數貨幣對每 pip 為 10 個 tick）
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  量: {lots} lots")
    print(f"  每 pip 獲利: ${profit_per_pip:.2f}")

    return profit_per_pip

# 用法:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) 計算保證金需求

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """計算部位的保證金需求"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"找不到商品 {symbol}")

    info = data.symbol_tick_size_infos[0]

    # 保證金 = (合約規模 * Lots * 價格) / 槓桿
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"{symbol} 的保證金計算:")
    print(f"  量: {lots} lots")
    print(f"  價格: {price}")
    print(f"  槓桿: 1:{leverage}")
    print(f"  Contract Size: {info.TradeContractSize:.0f}")
    print(f"  所需保證金: ${margin:.2f}")

    return margin

# 用法:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) 取得所有主要貨幣對的 tick 資訊

```python
async def get_major_pairs_info(account: MT5Account):
    """取得主要貨幣對的 tick value 資訊"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\n主要貨幣對 Tick 資訊:")
    print(f"{'Symbol':<10} {'Tick Value':<12} {'Tick Size':<12} {'Contract Size':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# 用法:
await get_major_pairs_info(account)
```

### 5) 計算部位價值

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """計算總部位價值"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"找不到商品 {symbol}")

    info = data.symbol_tick_size_infos[0]

    # 部位價值 = 合約規模 * Lots * 價格
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "lots": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\n部位價值計算:")
    print(f"  Symbol: {symbol}")
    print(f"  量: {lots} lots")
    print(f"  價格: {price}")
    print(f"  Contract Size: {info.TradeContractSize:.0f}")
    print(f"  部位價值: ${position_value:,.2f}")

    return result

# 用法:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) 比較多個商品的 tick value

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """比較多個商品的 tick value"""
    data = await account.tick_value_with_size(symbols=symbols)

    # 依 tick value 排序
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\n依 tick value 排序的商品:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} 每 tick")

    return sorted_infos

# 用法:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) 計算 stop loss 距離

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """計算給定最大虧損下的最大 SL 距離"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"找不到商品 {symbol}")

    info = data.symbol_tick_size_infos[0]

    # 計算允許的 pips
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\n{symbol} 的 Stop Loss 計算:")
    print(f"  量: {lots} lots")
    print(f"  最大虧損: ${max_loss:.2f}")
    print(f"  每 pip 獲利: ${profit_per_pip:.2f}")
    print(f"  最大 SL 距離: {max_pips:.1f} pips")

    return max_pips

# 用法:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) 驗證商品是否存在

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """檢查哪些商品有效且可用"""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\n商品驗證:")
    print(f"  有效商品: {valid}")
    if invalid:
        print(f"  無效商品: {invalid}")

    return result

# 用法:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## 常見模式

### 取得單一商品的 tick value

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """取得單一商品的 tick value"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### 計算每個部位的風險

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """計算含 SL 之部位的風險金額"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 另請參閱

* [opened_orders](./opened_orders.md) - 取得目前未平倉部位
* [positions_total](./positions_total.md) - 取得未平倉部位計數
