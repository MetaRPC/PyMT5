# symbol-களின் tick மதிப்பு மற்றும் contract அளவைப் பெறுதல்

> பல வர்த்தகக் குறியீடுகளுக்கான tick மதிப்பையும் ஒப்பந்த அளவையும் ஒரே அழைப்பில் பெறலாம்.

**API தகவல்:**

* **கீழ்நிலை API:** `MT5Account.tick_value_with_size(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.AccountHelper`
* **Proto வரையறை:** `TickValueWithSize` (`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது)
* **இந்த method-இல் enum-கள்:** 0 enum (எளிய data அமைப்பு)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **உருவாக்கப்பட்ட Low-level client:** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** பல வர்த்தகக் குறியீடுகளின் tick மதிப்புகளையும் ஒப்பந்த அளவுகளையும் ஒரே அழைப்பில் வழங்குகிறது.
* **எதற்கு?** account currency-இல் position மதிப்பு, margin தேவை, லாபம்/நஷ்டம் ஆகியவற்றைக் கணக்கிட.
* **எப்போது?** risk கணக்கீட்டுக்கான tick மதிப்பு மற்றும் contract அளவை அறிய trading-க்கு முன் பயன்படுத்தவும்.

---

## 🎯 நோக்கம்

முக்கிய trading அளவுருக்களைப் பெற இதைப் பயன்படுத்தவும்:

* tick மதிப்பைப் பெறுதல் (ஒரு tick நகர்வின் மதிப்பு)
* tick அளவைப் பெறுதல் (குறைந்தபட்ச விலை மாற்றம்)
* contract அளவைப் பெறுதல் (lot அளவு)
* ஒவ்வொரு tick-க்கான லாபம்/நஷ்டத்தைக் கணக்கிடுதல்
* தேவையான margin-ஐப் புரிந்துகொள்ளுதல்
* பல symbol-களை ஒரே batch call-இல் திறமையாகக் கேட்கவும்

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [tick_value_with_size  - செயல்படும் விதம்](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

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

## 🔽 உள்ளீடு

| அளவுரு     | வகை                    | விளக்கம்                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (required)  | symbol பெயர்களின் பட்டியல் to query                           |
| `deadline`    | `datetime` (optional)   | gRPC call-க்கான deadline (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் நிகழ்வு                    |

**பயன்பாடு:**

```python
from datetime import datetime, timedelta, timezone

# பல symbol-களைக் கேட்பது
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ வெளியீடு - `TickValueWithSizeData`

| புலம்                    | வகை                      | Python வகை            | விளக்கம்                              |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | ஒவ்வொரு symbol-க்குமான tick மதிப்பு/அளவுத் தகவல் பட்டியல் |

**Each TickSizesymbol contains:**

| புலம்                  | வகை     | Python வகை | விளக்கம்                                          |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | முடிவுத் தொகுப்பில் உள்ள index                              |
| `Name`                 | `string` | `str`       | வர்த்தகக் குறியீட்டின் பெயர்                                          |
| `TradeTickValue`       | `double` | `float`     | tick மதிப்பு (லாபம் மற்றும் நஷ்டம் இரண்டிற்கும்)                |
| `TradeTickValueProfit` | `double` | `float`     | லாபக் கணக்கீட்டுக்கான tick மதிப்பு                    |
| `TradeTickValueLoss`   | `double` | `float`     | நஷ்டக் கணக்கீட்டுக்கான tick மதிப்பு                      |
| `TradeTickSize`        | `double` | `float`     | குறைந்தபட்ச விலை மாற்றம் (tick அளவு)                     |
| `TradeContractSize`    | `double` | `float`     | contract அளவு (lot அளவு; எ.கா., EURUSD-க்கு 100000)    |

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **Batch query:** திறனுக்காக பல symbol-களை ஒரே call-இல் கேட்கவும்.
* **Tick மதிப்பு:** ஒரு tick நகர்வின் மதிப்பை account currency-இல் காட்டும்.
* **Contract அளவு:** ஒரு standard lot-இன் அளவு (எ.கா., EURUSD-க்கு 100000 unit-கள்).
* **லாபம்/நஷ்டக் கணக்கீடு:** ஒவ்வொரு pip/tick-க்கான P/L-ஐக் கணக்கிட tick மதிப்பு மற்றும் tick அளவைப் பயன்படுத்தவும்.
* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழைகளைக் கையாள மீள்இணைப்பு வசதி உள்ளது.
* **இணைப்பு தேவை:** Call `connect_by_host_port()` or `connect_by_server_name()` first.
* **Thread பாதுகாப்பு:** பல asyncio task-களிலிருந்து ஒரே நேரத்தில் பாதுகாப்பாக அழைக்கலாம்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) பல symbol-களுக்கான tick மதிப்புகளைப் பெறுதல்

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
            print(f"  tick மதிப்பு: ${info.TradeTickValue:.2f}")
            print(f"  tick அளவு: {info.TradeTickSize}")
            print(f"  contract அளவு: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ஒவ்வொரு pip-க்கான லாபத்தைக் கணக்கிடுதல்

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """குறிப்பிட்ட symbol மற்றும் volume-க்கான pip லாபத்தைக் கணக்கிடுதல்"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # பெரும்பாலான pair-களில் ஒரு pip-க்கு 10 tick எனக் கொண்டு லாபத்தைக் கணக்கிடுதல்
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  வர்த்தக அளவு: {lots} lots")
    print(f"  pip-க்கான லாபம்: ${profit_per_pip:.2f}")

    return profit_per_pip

# பயன்பாடு:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) தேவையான margin-ஐக் கணக்கிடுதல்

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """position-க்குத் தேவையான margin-ஐக் கணக்கிடுதல்"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Margin = (contract அளவு * Lots * விலை) / Leverage
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"{symbol}-க்கான margin கணக்கீடு:")
    print(f"  வர்த்தக அளவு: {lots} lots")
    print(f"  விலை: {price}")
    print(f"  கடன் பெருக்க விகிதம்: 1:{leverage}")
    print(f"  contract அளவு: {info.TradeContractSize:.0f}")
    print(f"  தேவையான margin: ${margin:.2f}")

    return margin

# பயன்பாடு:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) முக்கிய pair-களின் tick தகவலைப் பெறுதல்

```python
async def get_major_pairs_info(account: MT5Account):
    """முக்கிய currency pair-களுக்கான tick மதிப்பைப் பெறுதல்"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nமுக்கிய pair-களின் tick தகவல்:")
    print(f"{'Symbol':<10} {'Tick Value':<12} {'Tick Size':<12} {'Contract Size':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# பயன்பாடு:
await get_major_pairs_info(account)
```

### 5) position மதிப்பைக் கணக்கிடுதல்

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """position-இன் மொத்த மதிப்பைக் கணக்கிடுதல்"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Position value = contract அளவு * Lots * விலை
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

    print(f"\nposition மதிப்புக் கணக்கீடு:")
    print(f"  வர்த்தகக் குறியீடு: {symbol}")
    print(f"  வர்த்தக அளவு: {lots} lots")
    print(f"  விலை: {price}")
    print(f"  contract அளவு: {info.TradeContractSize:.0f}")
    print(f"  position மதிப்பு: ${position_value:,.2f}")

    return result

# பயன்பாடு:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) symbol-களின் tick மதிப்புகளை ஒப்பிடுதல்

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """பல symbol-களின் tick மதிப்புகளை ஒப்பிடுதல்"""
    data = await account.tick_value_with_size(symbols=symbols)

    # tick மதிப்பின் அடிப்படையில் வரிசைப்படுத்துதல்
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\ntick மதிப்பின் அடிப்படையில் வரிசைப்படுத்தப்பட்ட symbol-கள்:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} per tick")

    return sorted_infos

# பயன்பாடு:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) stop loss தூரத்தைக் கணக்கிடுதல்

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """குறிப்பிட்ட அதிகபட்ச நஷ்டத்திற்கான அதிகபட்ச SL தூரத்தைக் கணக்கிடுதல்"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # அனுமதிக்கப்படும் pip எண்ணிக்கையைக் கணக்கிடுதல்
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop Loss கணக்கீடு for {symbol}:")
    print(f"  வர்த்தக அளவு: {lots} lots")
    print(f"  அதிகபட்ச நட்டம்: ${max_loss:.2f}")
    print(f"  pip-க்கான லாபம்: ${profit_per_pip:.2f}")
    print(f"  Max SL distance: {max_pips:.1f} pips")

    return max_pips

# பயன்பாடு:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) symbol-கள் உள்ளனவா எனச் சரிபார்த்தல்

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """எந்த symbol-கள் சரியானவை, கிடைக்கின்றன எனச் சரிபார்த்தல்"""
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

    print(f"\nSymbol சரிபார்ப்பு:")
    print(f"  செல்லுபடியான symbols: {valid}")
    if invalid:
        print(f"  செல்லுபடியாகாத symbols: {invalid}")

    return result

# பயன்பாடு:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## பொதுவான பயன்பாட்டு முறைகள்

### ஒரு symbol-க்கான tick மதிப்பைப் பெறுதல்

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """ஒரு symbol-க்கான tick மதிப்பைப் பெறுதல்"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### ஒவ்வொரு position-க்கான risk-ஐக் கணக்கிடுதல்

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """SL உடன் position-க்கான risk தொகையைக் கணக்கிடுதல்"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 மேலும் பார்க்க

* [opened_orders](./opened_orders.md) - தற்போது திறந்திருக்கும் position-களைப் பெறுதல்
* [positions_total](./positions_total.md) - திறந்த வர்த்தக நிலைகளின் எண்ணிக்கையைப் பெறுதல்
