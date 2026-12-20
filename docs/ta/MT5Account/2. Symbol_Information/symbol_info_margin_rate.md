# symbol-இன் Margin rate-களைப் பெறுதல்

> வர்த்தகக் குறியீட்டுக்கும் ஆர்டர் வகைக்கும் பொருந்தும் மார்ஜின் விகிதங்களைப் பெறலாம்.

**API விவரங்கள்:**

* **கீழ்நிலை API:** `MT5Account.symbol_info_margin_rate(...)` (இங்கு வரையறுக்கப்பட்டுள்ளது: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC சேவை:** `mt5_term_api.MarketInfo`
* **Proto வரையறை:** `SymbolInfoMarginRate` (இங்கு வரையறுக்கப்பட்டுள்ளது: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **உருவாக்கப்பட்ட low-level client:** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** குறிப்பிட்ட symbol மற்றும் order வகைக்கான ஆரம்ப மற்றும் பராமரிப்பு margin விகிதங்களைப் பெறவும்.
* **எதற்குப் பயன்படும்?** order இடுவதற்கு முன் தேவையான margin-ஐக் கணக்கிட்டு leverage நிலையைப் புரிந்துகொள்ளவும்.
* **எப்போது பயன்படுத்த வேண்டும்?** trading-க்கு முன் தேவையான margin-ஐ மதிப்பிட, குறிப்பாக வெவ்வேறு order வகைகளுக்கு (BUY/SELL), இதைப் பயன்படுத்தவும்.

---

## 🎯 நோக்கம்

margin தேவைகளைப் பெற இதைப் பயன்படுத்துங்கள்:

* position திறப்பதற்கு முன் தேவையான margin-ஐக் கணக்கிட
* BUY மற்றும் SELL order-களுக்கிடையிலான margin வேறுபாட்டைப் புரிந்துகொள்ள
* leverage margin-ஐ எவ்வாறு பாதிக்கிறது என மதிப்பிட
* trading-க்கு முன் கிடைக்கும் margin-ஐச் சரிபார்க்க
* symbol-களுக்கிடையிலான margin தேவைகளை ஒப்பிட
* கிடைக்கும் margin-ஐ அடிப்படையாகக் கொண்டு position அளவைத் திட்டமிட

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [symbol_info_margin_rate - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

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

## 🔽 உள்ளீடு

| அளவுரு    | வகை                     | விளக்கம்                           |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (required)         | symbol பெயர்                           |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | order வகை (BUY, SELL போன்றவை)         |
| `deadline`    | `datetime` (optional)   | gRPC call-க்கான deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் நிகழ்வு |

---

## ⬆️ வெளியீடு

| புலம்                     | வகை     | Python Type | விளக்கம்                     |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | ஆரம்ப margin விகிதம்             |
| `maintenance_margin_rate` | `double` | `float`     | பராமரிப்பு margin விகிதம்         |

**திரும்பும் மதிப்பு:** இந்த method margin விகிதப் புலங்களைக் கொண்ட `SymbolInfoMarginRateData` object-ஐத் தரும்.

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

> **குறிப்பு:** Python code-இல் market_info module-இன் முழு enum path-ஐப் பயன்படுத்துங்கள்.

### `ENUM_ORDER_TYPE`

`mt5-term-api-market-info.proto`-இல் வரையறுக்கப்பட்டுள்ளது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | சந்தை விலையில் வாங்கும் ஆர்டர் (BUY) |
| `ORDER_TYPE_SELL` | 1 | சந்தை விலையில் விற்கும் ஆர்டர் (SELL) |
| `ORDER_TYPE_BUY_LIMIT` | 2 | நிலுவையில் உள்ள BUY LIMIT ஆர்டர் |
| `ORDER_TYPE_SELL_LIMIT` | 3 | நிலுவையில் உள்ள SELL LIMIT ஆர்டர் |
| `ORDER_TYPE_BUY_STOP` | 4 | நிலுவையில் உள்ள BUY STOP ஆர்டர் |
| `ORDER_TYPE_SELL_STOP` | 5 | நிலுவையில் உள்ள SELL STOP ஆர்டர் |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | நிலுவையில் உள்ள BUY STOP LIMIT ஆர்டர் |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | நிலுவையில் உள்ள SELL STOP LIMIT ஆர்டர் |
| `ORDER_TYPE_CLOSE_BY` | 8 | எதிர் order மூலம் மூடுதல் |

**Python-இல் பயன்படுத்துவது:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUY order-களுக்கான margin விகிதங்களைப் பெறுதல்
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"ஆரம்ப margin rate: {rates.initial_margin_rate}")
print(f"position-ஐத் தொடர்ந்து வைத்திருக்க வேண்டிய margin rate: {rates.maintenance_margin_rate}")
```

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானியங்கி reconnect:** தற்காலிக gRPC error-களிலிருந்து பாதுகாக்க `execute_with_reconnect` மூலம் தானாக reconnect செய்யும் வசதி உள்ளது.
* **இயல்புநிலை timeout:** `deadline` மதிப்பு `None` என்றால் method காலவரையின்றிக் காத்திருக்கும் (அல்லது server timeout ஆகும் வரை).
* **margin விகிதங்கள் meaning:**
  - **ஆரம்ப margin rate:** position திறக்கும்போது பயன்படுத்தப்படும் rate (contract மதிப்புடன் பெருக்கப்படும்)
  - **position-ஐத் தொடர்ந்து வைத்திருக்க வேண்டிய margin rate:** திறந்த position-ஐத் தொடர்ந்து வைத்திருக்கப் பயன்படுத்தப்படும் விகிதம்
* **Rate differences:** ஒரே symbol-க்கு BUY மற்றும் SELL order-களின் margin விகிதங்கள் வேறுபடலாம்.
* **Hedge accounts:** hedge account-களில் BUY மற்றும் SELL-க்கான margin விகிதங்கள் பொதுவாக ஒரே மாதிரியாக இருக்கும்.
* **Netting accounts:** netting account-களில் position திசையைப் பொறுத்து margin கணக்கீடு மாறலாம்.
* **Calculation:** தேவையான margin = (contract அளவு × volume × விலை) × margin விகிதம்
* **UUID handling:** terminal instance UUID வழங்கப்படாவிட்டால் server தானாக உருவாக்கும்.
  கூடுதல் கட்டுப்பாடு தேவைப்பட்டால் (எ.கா. streaming சூழல்களில்), constructor-க்கு `id_=uuid4()` வழங்கவும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) BUY order-க்கான margin rate-களைப் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# margin விகிதங்களைப் பெறுதல் for BUY order
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"BUY order-க்கான margin விகிதங்கள்:")
print(f"  ஆரம்பம்: {rates.initial_margin_rate}")
print(f"  பராமரிப்பு: {rates.maintenance_margin_rate}")
```

### 2) BUY மற்றும் SELL margin rate-களை ஒப்பிடுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUY-க்கான margin விகிதங்களைப் பெறுதல்
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# SELL-க்கான margin விகிதங்களைப் பெறுதல்
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD margin விகிதங்கள்:")
print(f"  BUY  - Initial: {buy_rates.initial_margin_rate}, Maintenance: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Initial: {sell_rates.initial_margin_rate}, Maintenance: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  இரு திசைகளுக்கும் ஒரே margin விகிதம் (hedge account)")
else:
    print("  வேறுபட்ட margin விகிதங்கள் (account வகையைச் சரிபார்க்கவும்)")
```

### 3) trading-க்கு முன் தேவையான margin-ஐக் கணக்கிடுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """position திறக்கத் தேவையான margin-ஐக் கணக்கிடுதல்"""

    # margin விகிதங்களைப் பெறுதல்
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # contract அளவைப் பெறுதல்
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # தற்போதைய விலையைப் பெறுதல் (BUY-க்கு ASK, SELL-க்கு BID)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # margin-ஐக் கணக்கிடுதல்
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# பயன்பாடு
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"1.0 lot EURUSD BUY-க்குத் தேவையான margin: ${margin:.2f}")
```

### 4) போதுமான margin உள்ளதா எனச் சரிபார்த்தல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """position திறக்க account-இல் போதுமான margin உள்ளதா எனச் சரிபார்த்தல்"""

    # தேவையான margin-ஐக் கணக்கிடவும் (முந்தைய எடுத்துக்காட்டிலிருந்து)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Free margin-ஐப் பெறவும்
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Check if sufficient
    if free_margin >= required_margin:
        print(f"[OK] போதுமான margin உள்ளது:")
        print(f"  Required: ${required_margin:.2f}")
        print(f"  Available: ${free_margin:.2f}")
        return True
    else:
        print(f"[பிழை] போதுமான margin இல்லை:")
        print(f"  Required: ${required_margin:.2f}")
        print(f"  Available: ${free_margin:.2f}")
        print(f"  Deficit: ${required_margin - free_margin:.2f}")
        return False

# பயன்பாடு
if await can_open_position(account, "EURUSD", 2.0):
    print("இந்தக் கணக்கீட்டின்படி 2.0 lots position திறக்கக் கணக்கில் போதுமான free margin உள்ளது")
```

### 5) timeout உடன் margin rate-களைப் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# deadline அமைக்கவும்
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"margin விகிதங்கள் retrieved: {rates.initial_margin_rate}")
except Exception as e:
    print(f"timeout அல்லது பிழை: {e}")
```

### 6) symbol-களுக்கிடையிலான margin தேவைகளை ஒப்பிடுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """பல symbols-க்கான margin தேவைகளை ஒப்பிடவும்"""

    print(f"{'Symbol':<10} {'Initial Rate':<15} {'Maintenance Rate':<20}")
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

# பயன்பாடு
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 மேலும் பார்க்க

* [symbol_info_double](./symbol_info_double.md) - double symbol property-களைப் பெற (contract size, prices)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - குறிப்பிட்ட order அளவுருக்களுக்கான margin-ஐக் கணக்கிடுதல்
* [account_info_double](../1. Account_Information/account_info_double.md) - account margin விவரங்களைப் பெறுதல்
