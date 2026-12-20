# نشانات کے لیے ٹک ویلیو اور کنٹریکٹ سائز حاصل کریں۔

> **درخواست:** متعدد سمبلوں کے لیے ٹک ویلیو اور معاہدے کے سائز کی معلومات۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.tick_value_with_size(...)` (`package/MetaRpcMT5/mt5_account.py` میں بیان کیا گیا ہے)
* **gRPC سروس:** `mt5_term_api.AccountHelper`
* **Proto تعریف:** `TickValueWithSize` (`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے)
* **اس میتھڈ میں Enums:** 0 enums (سادہ ڈیٹا ڈھانچہ)

### RPC

* **سروس:** `mt5_term_api.AccountHelper`
* **میتھڈ:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 اہم نکات

* **یہ کیا ہے۔** ایک کال میں متعدد سمبلوں کے لیے ٹک ویلیوز اور معاہدے کے سائز حاصل کریں۔
* **آپ کو کیوں چاہیے.** اکاؤنٹ کی کرنسی میں پوزیشن کی قیمت، مارجن کی ضروریات، اور منافع/نقصان کا حساب لگائیں۔
* **کب استعمال کریں.** خطرے کے حساب کتاب کے لیے ٹک ویلیو اور معاہدے کے سائز کو سمجھنے کے لیے ٹریڈنگ سے پہلے استعمال کریں۔

---

## 🎯 مقصد

اہم تجارتی پیرامیٹرز حاصل کرنے کے لیے اسے استعمال کریں:

* ٹک ویلیو حاصل کریں (ایک ٹک حرکت کی قدر)
* ٹک سائز حاصل کریں (کم از کم قیمت میں تبدیلی)
* معاہدہ کا سائز حاصل کریں (لاٹ سائز)
* فی ٹک نفع/نقصان کا حساب لگائیں۔
* مارجن کی ضروریات کو سمجھیں۔
* بیچ استفسار متعدد سمبلوں کو مؤثر طریقے سے کریں۔

---

## 📚 ٹیوٹوریل

مثالوں کے ساتھ تفصیلی وضاحت کے لیے دیکھیں:
**-> [tick_value_with_size - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## میتھڈ کا دستخط

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData


```

**درخواست کا پیغام:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}


```

**جواب کا پیغام:**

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

## 🔽 Input

| Parameter | Type | Description |
| ------------- | ------------------------ | ------------------------------------------------------------------ |
| `سمبلز` | `list[str]` (ضروری) | استفسار کے لیے سمبل کے ناموں کی فہرست |
| `deadline` | `Optional[datetime]` | gRPC کال کے لیے آخری تاریخ (UTC ڈیٹ ٹائم) |
| `cancellation_event` | `Optional[asyncio.Event]` | آپریشن منسوخ کرنے کا واقعہ |

**استعمال:**

```python
from datetime import datetime, timedelta, timezone

# Query multiple symbols
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)

```

---

## ⬆️ Output - `TickValueWithSizeData`

| Field | Type | Python Type | Description |
| ------------------------ | ------------------------- | ---------------------- | ------------------------------------------- |
| `symbol_tick_size_infos` | `بار بار TickSizeSymbol` | فہرست[TickSizeSymbol]` | ٹک ویلیو/سائز کی معلومات فی سمبل کی فہرست |

**ہر TickSizeSymbol پر مشتمل ہے:**

| Field | Type | Python Type | Description |
| ---------------------- | -------- | ----------- | ------------------------------------------------------------------ |
| `انڈیکس` | `int32` | `int` | نتیجہ سیٹ میں انڈیکس |
| 'نام' | `string` | `str` | سمبل کا نام |
| 'TradeTickValue' | `double` | `فلوٹ` | ٹک ویلیو (نفع اور نقصان دونوں کے لیے) |
| 'TradeTickValueProfit' | `double` | `فلوٹ` | منافع کے حساب کے لیے ٹک ویلیو |
| 'TradeTickValueLoss' | `double` | `فلوٹ` | نقصان کے حساب کے لیے ٹک ویلیو |
| 'TradeTickSize' | `double` | `فلوٹ` | کم از کم قیمت میں تبدیلی (ٹک سائز) |
| 'TradeContractSize' | `double` | `فلوٹ` | معاہدہ کا سائز (لاٹ سائز، جیسے، 100000 EURUSD کے لیے) |

---

## 🧩 نوٹس اور ٹپس

* **بیچ استفسار:** کارکردگی کے لیے ایک کال میں متعدد سمبلوں سے استفسار کریں۔
* **ٹک ویلیو:** اکاؤنٹ کی کرنسی میں ایک ٹک حرکت کی قدر۔
* **معاہدے کا سائز:** ایک معیاری لاٹ کا سائز (مثال کے طور پر، EURUSD کے لیے 100000 یونٹس)۔
* **منافع/نقصان کا حساب:** P/L فی پِپ/ٹک کا حساب لگانے کے لیے ٹک ویلیو اور ٹک سائز کا استعمال کریں۔
* **خودکار دوبارہ کنکشن:** عارضی gRPC غلطیوں کے خلاف بلٹ ان تحفظ۔
* **کنکشن درکار ہے:** پہلے `connect_by_host_port()` یا `connect_by_server_name()` کو کال کریں۔
* **تھریڈ سیفٹی:** ایک سے زیادہ asyncio کاموں سے بیک وقت کال کرنا محفوظ ہے۔

---

## 🔗 استعمال کی مثالیں۔

### 1) متعدد سمبلوں کے لیے ٹک ویلیوز حاصل کریں.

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

### 2) فی پِپ منافع کا حساب لگائیں.

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Calculate profit per pip for given symbol and volume"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Calculate profit per pip (assuming 10 ticks per pip for most pairs)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Profit per pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# Usage:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)

```

### 3) مارجن کی ضرورت کا حساب لگائیں.

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """Calculate margin requirement for position"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Margin = (Contract Size * Lots * Price) / Leverage
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Margin calculation for {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Price: {price}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  Contract Size: {info.TradeContractSize:.0f}")
    print(f"  Required Margin: ${margin:.2f}")

    return margin

# Usage:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)

```

### 4) تمام بڑے جوڑوں کے لیے ٹک معلومات حاصل کریں.

```python
async def get_major_pairs_info(account: MT5Account):
    """Get tick value info for major currency pairs"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nMajor Pairs Tick Information:")
    print(f"{'Symbol':<10} {'Tick Value':<12} {'Tick Size':<12} {'Contract Size':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Usage:
await get_major_pairs_info(account)

```

### 5) پوزیشن کی قیمت کا حساب لگائیں.

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Calculate total position value"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Position value = Contract Size * Lots * Price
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

    print(f"\nPosition Value Calculation:")
    print(f"  Symbol: {symbol}")
    print(f"  Volume: {lots} lots")
    print(f"  Price: {price}")
    print(f"  Contract Size: {info.TradeContractSize:.0f}")
    print(f"  Position Value: ${position_value:,.2f}")

    return result

# Usage:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)

```

### 6) تمام سمبلوں میں ٹک ویلیو کا موازنہ کریں.

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """Compare tick values across multiple symbols"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Sort by tick value
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nSymbols sorted by tick value:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} per tick")

    return sorted_infos

# Usage:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)

```

### 7) اسٹاپ نقصان کے فاصلے کا حساب لگائیں.

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Calculate maximum SL distance for given max loss"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Calculate pips allowed
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop Loss Calculation for {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Max Loss: ${max_loss:.2f}")
    print(f"  Profit per pip: ${profit_per_pip:.2f}")
    print(f"  Max SL distance: {max_pips:.1f} pips")

    return max_pips

# Usage:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)

```

### 8) درست سمبلیں موجود ہیں.

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Check which symbols are valid and available"""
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

    print(f"\nSymbol Validation:")
    print(f"  Valid symbols: {valid}")
    if invalid:
        print(f"  Invalid symbols: {invalid}")

    return result

# Usage:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)

```

---

## مشترکہ پیٹرن

### سنگل سمبل کے لیے ٹک ویلیو حاصل کریں.

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Get tick value for single symbol"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0

```

### فی پوزیشن خطرے کا حساب لگائیں.

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Calculate risk amount for position with SL"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk

```

---

## 📚 یہ بھی دیکھیں

* [opened_orders](./opened_orders.md) - فی الحال کھلی پوزیشنیں حاصل کریں
* [positions_total](./positions_total.md) - کھلی پوزیشنز کی گنتی حاصل کریں