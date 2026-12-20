# সিম্বলগুলোর Tick Value এবং Contract Size পাওয়া

> **Request:** একাধিক সিম্বলের Tick value এবং Contract size সম্পর্কিত তথ্য পাওয়া।

**API সম্পর্কিত তথ্য:**

* **নিম্ন-স্তরের API:** `MT5Account.tick_value_with_size(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC সার্ভিস:** `mt5_term_api.AccountHelper`
* **Proto ডেফিনিশন:** `TickValueWithSize` (`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত)
* **এই মেথডের enum:** 0টি enum (সাধারণ ডেটা স্ট্রাকচার)

### RPC

* **সার্ভিস:** `mt5_term_api.AccountHelper`
* **মেথড:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **নিম্ন-স্তরের ক্লায়েন্ট (জেনারেট করা):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** একটি কলের মাধ্যমে একাধিক সিম্বলের Tick value এবং Contract size পাওয়া।
* **কেন এটি প্রয়োজন।** অ্যাকাউন্টের মুদ্রায় পজিশনের মূল্য, মার্জিনের প্রয়োজনীয়তা এবং লাভ/ক্ষতি গণনা করার জন্য।
* **কখন ব্যবহার করবেন।** ঝুঁকি গণনার জন্য Tick value এবং Contract size বুঝতে ট্রেডিংয়ের আগে এটি ব্যবহার করুন।

---

## 🎯 উদ্দেশ্য

গুরুত্বপূর্ণ ট্রেডিং প্যারামিটার পাওয়ার জন্য এটি ব্যবহার করুন:

* Tick value পাওয়া (এক tick পরিবর্তনের মূল্য)
* Tick size পাওয়া (মূল্যের সর্বনিম্ন পরিবর্তন)
* Contract size পাওয়া (লটের আকার)
* প্রতি tick-এর লাভ/ক্ষতি গণনা করা
* মার্জিনের প্রয়োজনীয়তা বোঝা
* দক্ষতার সঙ্গে একাধিক সিম্বলের batch query করা

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**-> [tick_value_with_size - এটি কীভাবে কাজ করে](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## মেথড সিগনেচার

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**Request মেসেজ:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Reply মেসেজ:**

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

## 🔽 ইনপুট

| প্যারামিটার | টাইপ | বিবরণ |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols` | `list[str]` (আবশ্যক) | query করার জন্য সিম্বলের নামের তালিকা |
| `deadline` | `datetime` (ঐচ্ছিক) | gRPC কলের সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ঐচ্ছিক) | অপারেশন বাতিল করার জন্য ইভেন্ট |

**ব্যবহার:**

```python
from datetime import datetime, timedelta, timezone

# একাধিক সিম্বলের জন্য query করুন
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ আউটপুট - `TickValueWithSizeData`

| ফিল্ড | টাইপ | Python টাইপ | বিবরণ |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | প্রতিটি সিম্বলের Tick value/size সম্পর্কিত তথ্যের তালিকা |

**প্রতিটি TickSizeSymbol-এ রয়েছে:**

| ফিল্ড | টাইপ | Python টাইপ | বিবরণ |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index` | `int32` | `int` | ফলাফলের set-এ index |
| `Name` | `string` | `str` | সিম্বলের নাম |
| `TradeTickValue` | `double` | `float` | Tick value (লাভ ও ক্ষতি উভয়ের জন্য) |
| `TradeTickValueProfit` | `double` | `float` | লাভ গণনার জন্য Tick value |
| `TradeTickValueLoss` | `double` | `float` | ক্ষতি গণনার জন্য Tick value |
| `TradeTickSize` | `double` | `float` | মূল্যের সর্বনিম্ন পরিবর্তন (Tick size) |
| `TradeContractSize` | `double` | `float` | Contract size (লটের আকার, যেমন EURUSD-এর জন্য 100000) |

---

## 🧩 নোট ও পরামর্শ

* **Batch query:** দক্ষতা বাড়াতে একটি কলের মাধ্যমে একাধিক সিম্বলের জন্য query করুন।
* **Tick value:** অ্যাকাউন্টের মুদ্রায় এক tick পরিবর্তনের মূল্য।
* **Contract size:** একটি স্ট্যান্ডার্ড লটের আকার (যেমন, EURUSD-এর জন্য 100000 ইউনিট)।
* **লাভ/ক্ষতি গণনা:** প্রতি pip/tick-এর P/L গণনা করতে Tick value এবং Tick size ব্যবহার করুন।
* **স্বয়ংক্রিয় পুনঃসংযোগ:** সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে।
* **সংযোগ আবশ্যক:** প্রথমে `connect_by_host_port()` অথবা `connect_by_server_name()` কল করুন।
* **Thread safety:** একাধিক asyncio task থেকে একই সময়ে নিরাপদে কল করা যায়।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) একাধিক সিম্বলের Tick value পান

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
            print(f"  টিকের মান: ${info.TradeTickValue:.2f}")
            print(f"  Tick-এর আকার: {info.TradeTickSize}")
            print(f"  চুক্তির আকার: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) প্রতি pip-এর লাভ গণনা করুন

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """নির্দিষ্ট সিম্বল ও ভলিউমের জন্য প্রতি pip-এর লাভ গণনা করুন"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # প্রতি pip-এর লাভ গণনা করুন (অধিকাংশ পেয়ারের জন্য প্রতি pip-এ 10টি tick ধরে)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  ভলিউম: {lots} লট")
    print(f"  প্রতি pip-এর লাভ: ${profit_per_pip:.2f}")

    return profit_per_pip

# ব্যবহার:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) প্রয়োজনীয় মার্জিন গণনা করুন

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """পজিশনের জন্য প্রয়োজনীয় মার্জিন গণনা করুন"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Margin = (চুক্তির আকার * Lots * Price) / Leverage
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"মার্জিন গণনা {symbol}-এর জন্য:")
    print(f"  ভলিউম: {lots} লট")
    print(f"  মূল্য: {price}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  চুক্তির আকার: {info.TradeContractSize:.0f}")
    print(f"  প্রয়োজনীয় মার্জিন: ${margin:.2f}")

    return margin

# ব্যবহার:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) সব প্রধান কারেন্সি পেয়ারের Tick সম্পর্কিত তথ্য পান

```python
async def get_major_pairs_info(account: MT5Account):
    """প্রধান কারেন্সি পেয়ারগুলোর Tick value সম্পর্কিত তথ্য পান"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nপ্রধান কারেন্সি পেয়ারগুলোর Tick সম্পর্কিত তথ্য:")
    print(f"{'Symbol':<10} {'Tick Value':<12} {'Tick-এর আকার':<12} {'চুক্তির আকার':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# ব্যবহার:
await get_major_pairs_info(account)
```

### 5) পজিশনের মূল্য গণনা করুন

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """পজিশনের মোট মূল্য গণনা করুন"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # পজিশনের মূল্য = চুক্তির আকার * Lots * Price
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

    print(f"\nপজিশনের মূল্য গণনা:")
    print(f"  সিম্বল: {symbol}")
    print(f"  ভলিউম: {lots} লট")
    print(f"  মূল্য: {price}")
    print(f"  চুক্তির আকার: {info.TradeContractSize:.0f}")
    print(f"  পজিশনের মূল্য: ${position_value:,.2f}")

    return result

# ব্যবহার:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) বিভিন্ন সিম্বলের Tick value তুলনা করুন

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """একাধিক সিম্বলের Tick value তুলনা করুন"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Tick value অনুযায়ী sort করুন
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nTick value অনুযায়ী সাজানো সিম্বল:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} প্রতি tick")

    return sorted_infos

# ব্যবহার:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) Stop Loss-এর দূরত্ব গণনা করুন

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """নির্ধারিত সর্বাধিক ক্ষতির জন্য SL-এর সর্বাধিক দূরত্ব গণনা করুন"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # অনুমোদিত pip-এর সংখ্যা গণনা করুন
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop Loss গণনা {symbol}-এর জন্য:")
    print(f"  ভলিউম: {lots} লট")
    print(f"  সর্বাধিক ক্ষতি: ${max_loss:.2f}")
    print(f"  প্রতি pip-এর লাভ: ${profit_per_pip:.2f}")
    print(f"  SL-এর সর্বাধিক দূরত্ব: {max_pips:.1f} pips")

    return max_pips

# ব্যবহার:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) সিম্বলগুলো বিদ্যমান কি না যাচাই করুন

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """কোন সিম্বলগুলো বৈধ ও উপলব্ধ তা পরীক্ষা করুন"""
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

    print(f"\nসিম্বল যাচাই:")
    print(f"  বৈধ সিম্বল: {valid}")
    if invalid:
        print(f"  অবৈধ সিম্বল: {invalid}")

    return result

# ব্যবহার:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## প্রচলিত Pattern

### একটি সিম্বলের Tick value পাওয়া

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """একটি সিম্বলের Tick value পান"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### প্রতি পজিশনের ঝুঁকি গণনা করা

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """SL সহ পজিশনের ঝুঁকির পরিমাণ গণনা করুন"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 আরও দেখুন

* [opened_orders](./opened_orders.md) - বর্তমানে খোলা পজিশনের তথ্য পান
* [positions_total](./positions_total.md) - খোলা পজিশনের সংখ্যা পান
