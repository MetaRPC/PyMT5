# Symbol-এর margin rate সংগ্রহ করুন

> **Request:** নির্দিষ্ট symbol ও order type-এর margin rate সংগ্রহ করুন।

**API information:**

* **low-level API:** `MT5Account.symbol_info_margin_rate(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Proto সংজ্ঞা:** `SymbolInfoMarginRate` (`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **জেনারেট করা low-level client:** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 সংক্ষেপে

* **কাজ কী।** নির্দিষ্ট symbol ও order type-এর জন্য initial এবং maintenance margin rate দেয়।
* **কেন দরকার।** order পাঠানোর আগে প্রয়োজনীয় margin হিসাব করতে এবং leverage-এর শর্ত বুঝতে এই তথ্য কাজে লাগে।
* **কখন ব্যবহার করবেন।** trading-এর আগে margin-এর প্রয়োজন অনুমান করতে, বিশেষ করে BUY ও SELL order-এর জন্য, এই method ব্যবহার করুন।

---

## 🎯 কী কাজে লাগে

margin-এর প্রয়োজনীয়তা যাচাই করতে এই method ব্যবহার করুন। যেমন:

* position খোলার আগে কত margin লাগবে তা হিসাব করা
* BUY ও SELL order-এর margin-এর পার্থক্য দেখা
* margin-এর ওপর leverage-এর প্রভাব বোঝা
* trading শুরুর আগে available margin যাচাই করা
* একাধিক symbol-এর margin-এর প্রয়োজন তুলনা করা
* available margin অনুযায়ী position size ঠিক করা

---

## 📚 টিউটোরিয়াল

প্রতিটি ধাপের উদাহরণসহ ব্যাখ্যা দেখুন:

**-> [symbol_info_margin_rate - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Method signature

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Request message:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Reply message:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 ইনপুট

| Parameter | Type | বিবরণ |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol` | `str` (required) | symbol-এর নাম |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | order type (BUY, SELL ইত্যাদি) |
| `deadline` | `datetime` (optional) | gRPC call-এর সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | operation বাতিল করার event |

---

## ⬆️ আউটপুট

| Field | Type | Python type | বিবরণ |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate` | `double` | `float` | প্রাথমিক মার্জিন রেট |
| `maintenance_margin_rate` | `double` | `float` | রক্ষণাবেক্ষণ মার্জিন রেট |

**Return value:** method-টি margin rate-এর field-সহ `SymbolInfoMarginRateData` object ফেরত দেয়।

---

## 🧱 সংশ্লিষ্ট enum-সমূহ (proto থেকে)

> **Note:** Python code-এ `market_info` module থেকে enum-এর সম্পূর্ণ path ব্যবহার করুন।

### `ENUM_ORDER_TYPE`

`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত।

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | BUY MARKET অর্ডার |
| `ORDER_TYPE_SELL` | 1 | SELL MARKET অর্ডার |
| `ORDER_TYPE_BUY_LIMIT` | 2 | BUY LIMIT পেন্ডিং অর্ডার |
| `ORDER_TYPE_SELL_LIMIT` | 3 | SELL LIMIT পেন্ডিং অর্ডার |
| `ORDER_TYPE_BUY_STOP` | 4 | BUY STOP পেন্ডিং অর্ডার |
| `ORDER_TYPE_SELL_STOP` | 5 | SELL STOP পেন্ডিং অর্ডার |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | BUY STOP LIMIT পেন্ডিং অর্ডার |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL STOP LIMIT পেন্ডিং অর্ডার |
| `ORDER_TYPE_CLOSE_BY` | 8 | বিপরীত অর্ডারের মাধ্যমে বন্ধ করা |

**Python-এ ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUY অর্ডারের জন্য মার্জিন রেট পান
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"প্রাথমিক মার্জিন রেট: {rates.initial_margin_rate}")
print(f"রক্ষণাবেক্ষণ মার্জিন রেট: {rates.maintenance_margin_rate}")
```

---

## 🧩 নোট ও পরামর্শ

* **Automatic reconnection:** সাময়িক gRPC error হলে `execute_with_reconnect` স্বয়ংক্রিয়ভাবে আবার সংযোগ স্থাপন করে।
* **Default timeout:** `deadline`-এর মান `None` হলে method-টি অনির্দিষ্টকাল অপেক্ষা করবে, অথবা server-এর timeout হওয়া পর্যন্ত।
* **Margin rate-এর অর্থ:**
  - **Initial margin rate:** position খোলার সময় প্রযোজ্য rate (contract value-এর সঙ্গে গুণ করা হয়)
  - **Maintenance margin rate:** খোলা position চালু রাখতে প্রযোজ্য rate
* **Rate-এর পার্থক্য:** একই symbol-এ BUY ও SELL order-এর margin rate আলাদা হতে পারে।
* **Hedge account:** Hedge account-এ সাধারণত BUY ও SELL-এর margin rate একই থাকে।
* **Netting account:** Netting account-এ position কোন দিকে আছে, তার ওপর margin হিসাব নির্ভর করতে পারে।
* **হিসাব:** প্রয়োজনীয় margin = (contract size × volume × price) × margin rate
* **UUID handling:** terminal instance-এর UUID না দিলে server নিজেই UUID তৈরি করে। আরও নিয়ন্ত্রণের জন্য (যেমন streaming ব্যবহারের সময়) constructor-এ `id_=uuid4()` দিন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) BUY order-এর margin rate নিন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUY order-এর margin rate নিন
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"BUY order-এর margin rate:")
print(f"  প্রাথমিক: {rates.initial_margin_rate}")
print(f"  রক্ষণাবেক্ষণ: {rates.maintenance_margin_rate}")
```

### 2) BUY ও SELL-এর margin rate তুলনা করুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUY-এর margin rate নিন
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# SELL-এর margin rate নিন
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD-এর margin rate:")
print(f"  BUY  - প্রাথমিক: {buy_rates.initial_margin_rate}, রক্ষণাবেক্ষণ: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - প্রাথমিক: {sell_rates.initial_margin_rate}, রক্ষণাবেক্ষণ: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  দুই দিকেই একই margin rate (Hedge account)")
else:
    print("  margin rate আলাদা (account type যাচাই করুন)")
```

### 3) trading-এর আগে প্রয়োজনীয় margin হিসাব করুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """position খোলার জন্য প্রয়োজনীয় margin হিসাব করুন"""

    # margin rate নিন
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # contract size নিন
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # বর্তমান price নিন (BUY-এর জন্য ASK, SELL-এর জন্য BID)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # margin হিসাব করুন
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# ব্যবহার
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"1.0 lot EURUSD BUY-এর জন্য প্রয়োজনীয় margin: ${margin:.2f}")
```

### 4) পর্যাপ্ত margin আছে কি না যাচাই করুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """position খোলার জন্য account-এ যথেষ্ট margin আছে কি না যাচাই করুন"""

    # আগের উদাহরণ অনুযায়ী প্রয়োজনীয় margin হিসাব করুন
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # free margin নিন
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # margin যথেষ্ট কি না যাচাই করুন
    if free_margin >= required_margin:
        print(f"[OK] যথেষ্ট margin আছে:")
        print(f"  প্রয়োজনীয়: ${required_margin:.2f}")
        print(f"  উপলব্ধ: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] margin যথেষ্ট নয়:")
        print(f"  প্রয়োজনীয়: ${required_margin:.2f}")
        print(f"  উপলব্ধ: ${free_margin:.2f}")
        print(f"  ঘাটতি: ${required_margin - free_margin:.2f}")
        return False

# ব্যবহার
if await can_open_position(account, "EURUSD", 2.0):
    print("এই হিসাব অনুযায়ী, account-এ 2.0 lot-এর position খোলার মতো free margin আছে")
```

### 5) timeout নির্ধারণ করে margin rate নিন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# deadline নির্ধারণ করুন
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Margin rate পাওয়া গেছে: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Timeout বা error: {e}")
```

### 6) বিভিন্ন symbol-এর margin-এর প্রয়োজন তুলনা করুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """একাধিক symbol-এর margin-এর প্রয়োজন তুলনা করুন"""

    print(f"{'Symbol':<10} {'প্রাথমিক হার':<15} {'রক্ষণাবেক্ষণ হার':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} ERROR: {e}")

# ব্যবহার
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 আরও দেখুন

* [symbol_info_double](./symbol_info_double.md) — symbol-এর double type property নিন (contract size, price)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) — নির্দিষ্ট order parameter-এর জন্য margin হিসাব করুন
* [account_info_double](../1. Account_Information/account_info_double.md) — account-এর margin-সংক্রান্ত তথ্য নিন
