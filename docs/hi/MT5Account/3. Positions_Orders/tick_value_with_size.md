# Symbols के Tick Value और Contract Size प्राप्त करें

> **Request:** कई symbols के tick value और contract size की जानकारी प्राप्त करें।

**API जानकारी:**

* **Low-level API:** `MT5Account.tick_value_with_size(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.AccountHelper`
* **Proto परिभाषा:** `TickValueWithSize` (defined in `mt5-term-api-account-helper.proto`)
* **इस method में enums:** 0 enums (सरल data structure)

### RPC

* **सेवा:** `mt5_term_api.AccountHelper`
* **विधि:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **जनरेट किया गया Low-level client:** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** एक ही call में कई symbols के tick values और contract sizes देता है।
* **इसकी ज़रूरत क्यों पड़ती है।** account currency में position value, margin requirements और profit/loss की गणना के लिए।
* **कब इस्तेमाल करें।** risk की गणना के लिए tick value और contract size जानने हेतु trading से पहले इसका उपयोग करें।

---

## 🎯 उद्देश्य

ज़रूरी trading parameters पाने के लिए इसका उपयोग करें:

* tick value प्राप्त करें (एक tick की कीमत में बदलाव का मूल्य)।
* tick size प्राप्त करें (कीमत में न्यूनतम बदलाव)।
* contract size प्राप्त करें (lot size)।
* हर tick पर profit/loss की गणना करें।
* margin requirements समझें।
* कई symbols की जानकारी एक साथ लें।

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [tick_value_with_size - यह कैसे काम करता है](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## Method Signature

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**Request message:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Reply message:**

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

## 🔽 इनपुट

| पैरामीटर     | प्रकार                    | विवरण                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (required)  | query करने के लिए symbol names की सूची                           |
| `deadline`    | `datetime` (optional)   | gRPC call की समय-सीमा (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | operation रद्द करने के लिए event                    |

**उदाहरण:**

```python
from datetime import datetime, timedelta, timezone

# कई symbols की जानकारी एक साथ लें
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ आउटपुट - `TickValueWithSizeData`

| फ़ील्ड                    | प्रकार                      | Python प्रकार            | विवरण                              |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | हर symbol के tick value/size की जानकारी की सूची |

**हर TickSizeSymbol में ये शामिल हैं:**

| फ़ील्ड                  | प्रकार     | Python प्रकार | विवरण                                          |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | परिणामों में index                              |
| `Name`                 | `string` | `str`       | symbol का नाम                                          |
| `TradeTickValue`       | `double` | `float`     | tick value (profit और loss दोनों के लिए)                |
| `TradeTickValueProfit` | `double` | `float`     | profit की गणना के लिए tick value                    |
| `TradeTickValueLoss`   | `double` | `float`     | loss की गणना के लिए tick value                      |
| `TradeTickSize`        | `double` | `float`     | कीमत में न्यूनतम बदलाव (tick size)                     |
| `TradeContractSize`    | `double` | `float`     | contract size (lot size, जैसे EURUSD के लिए 100000)    |

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **Batch query:** बेहतर efficiency के लिए कई symbols को एक call में query करें।
* **Tick value:** एक tick movement का मान account currency में।
* **Contract size:** एक standard lot का size (जैसे EURUSD के लिए 100000 units)।
* **Profit/Loss calculation:** हर pip/tick का P/L निकालने के लिए tick value और tick size इस्तेमाल करें।
* **Automatic reconnection:** अस्थायी gRPC errors से बचने के लिए built-in सुरक्षा।
* **Connection required:** पहले `connect_by_host_port()` या `connect_by_server_name()` call करें。
* **Thread safety:** कई asyncio tasks से एक साथ call करना सुरक्षित है।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) कई symbols के tick values प्राप्त करें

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
            print(f"  tick value: ${info.TradeTickValue:.2f}")
            print(f"  tick size: {info.TradeTickSize}")
            print(f"  contract size: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) हर pip का profit निकालें

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """दिए गए symbol और volume के लिए हर pip का profit निकालें।"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # गणना करें: profit per pip (assuming 10 ticks per pip for most pairs)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  हर pip का profit: ${profit_per_pip:.2f}")

    return profit_per_pip

# इस्तेमाल:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) margin requirement की गणना करें

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """position के लिए margin requirement की गणना करें।"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Margin = (Contract Size * Lots * Price) / Leverage के आधार पर margin निकालें
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"{symbol} के लिए margin की गणना:")
    print(f"  Volume: {lots} lots")
    print(f"  कीमत: {price}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  contract size: {info.TradeContractSize:.0f}")
    print(f"  ज़रूरी margin: ${margin:.2f}")

    return margin

# इस्तेमाल:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) सभी प्रमुख pairs की tick जानकारी प्राप्त करें

```python
async def get_major_pairs_info(account: MT5Account):
    """मुख्य currency pairs की tick value की जानकारी प्राप्त करें।"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nमुख्य currency pairs की tick जानकारी:")
    print(f"{'symbol':<10} {'tick value':<12} {'tick size':<12} {'contract size':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# इस्तेमाल:
await get_major_pairs_info(account)
```

### 5) position value की गणना करें

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """position की कुल value की गणना करें।"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Position value = Contract Size * Lots * Price के आधार पर position की value निकालें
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

    print(f"\nposition value की गणना:")
    print(f"  symbol: {symbol}")
    print(f"  Volume: {lots} lots")
    print(f"  कीमत: {price}")
    print(f"  contract size: {info.TradeContractSize:.0f}")
    print(f"  position की value: ${position_value:,.2f}")

    return result

# इस्तेमाल:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) अलग-अलग symbols के tick values की तुलना करें

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """कई symbols की tick values की तुलना करें।"""
    data = await account.tick_value_with_size(symbols=symbols)

    # tick value के आधार पर sort करें
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\ntick value के अनुसार क्रमबद्ध symbols:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} हर tick पर")

    return sorted_infos

# इस्तेमाल:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) stop loss की दूरी निकालें

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """अधिकतम स्वीकार्य loss के आधार पर SL की अधिकतम दूरी निकालें।"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # गणना करें: pips allowed
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\n{symbol} के लिए Stop Loss की गणना:")
    print(f"  Volume: {lots} lots")
    print(f"  अधिकतम हानि: ${max_loss:.2f}")
    print(f"  हर pip का profit: ${profit_per_pip:.2f}")
    print(f"  Max SL distance: {max_pips:.1f} pips")

    return max_pips

# इस्तेमाल:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) symbols मौजूद हैं या नहीं, पुष्टि करें

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """जाँचें कि कौन-से symbols मान्य और उपलब्ध हैं।"""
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

    print(f"\nsymbol की जाँच:")
    print(f"  मान्य symbols: {valid}")
    if invalid:
        print(f"  अमान्य symbols: {invalid}")

    return result

# इस्तेमाल:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## आम इस्तेमाल के तरीके

### प्राप्त करें: tick value for single symbol

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """किसी एक symbol की tick value प्राप्त करें।"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### गणना करें: risk per position

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """SL वाली position के लिए जोखिम की राशि निकालें।"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 यह भी देखें

* [opened_orders](./opened_orders.md) - मौजूदा खुली positions प्राप्त करें
* [positions_total](./positions_total.md) - खुली positions की संख्या प्राप्त करें
