# យកលក្ខណៈ Double របស់ Symbol

> **សំណើ៖** យកតម្លៃលក្ខណៈប្រភេទ double របស់ symbol។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.symbol_info_double(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.MarketInfo`
* **និយមន័យ proto៖** `SymbolInfoDouble` (កំណត់ក្នុង `mt5-term-api-market-info.proto`)

### RPC

* **សេវា៖** `mt5_term_api.MarketInfo`
* **វិធី៖** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **client កម្រិតទាប (បង្កើតស្វ័យប្រវត្តិ)៖** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 ចំណុចសំខាន់

* **វាជាអ្វី។** យកតម្លៃលក្ខណៈប្រភេទ double មួយរបស់ symbol (BID, ASK, VOLUME ។ល។)។
* **ហេតុអ្វីត្រូវការ។** យកលក្ខណៈលេខជាក់លាក់ ដោយមិនទាញទិន្នន័យ symbol ទាំងអស់។
* **ពេលណាគួរប្រើ។** ប្រើ `symbol_params_many()` បើត្រូវការលក្ខណៈច្រើន។ ប្រើវិធីនេះ បើសួរលក្ខណៈតែមួយ។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បីសួរលក្ខណៈ double ជាក់លាក់របស់ symbol៖

* យកតម្លៃ BID/ASK បច្ចុប្បន្ន
* ពិនិត្យ volume ជួញដូរ
* យកតម្រូវការ margin
* យកអត្រា swap
* សួរតម្លៃ tick និងទំហំកិច្ចសន្យា
* តាមដានតម្លៃ session និងដែនកំណត់

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**-> [symbol_info_double - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## ហត្ថលេខាវិធី

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**សារស្នើ៖**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**សារឆ្លើយ៖**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol` | `str` (ចាំបាច់) | ឈ្មោះ symbol |
| `property` | `SymbolInfoDoubleProperty` (enum) | លក្ខណៈដែលត្រូវយក (BID, ASK ។ល។) |
| `deadline` | `datetime` (ស្រេចចិត្ត) | deadline សម្រាប់ការហៅ gRPC (datetime តាម UTC) |
| `cancellation_event` | `asyncio.Event` (ស្រេចចិត្ត) | event សម្រាប់បោះបង់ប្រតិបត្តិការ |

---

## ⬆️ លទ្ធផល - `SymbolInfoDoubleData`

| វាល | ប្រភេទ | ប្រភេទ Python | ការពិពណ៌នា |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float` | តម្លៃនៃលក្ខណៈដែលសួរ |

**តម្លៃត្រឡប់៖** វិធីនេះត្រឡប់ object `SymbolInfoDoubleData`។ យកតម្លៃលេខតាម attribute `.value`។

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

> **កំណត់សម្គាល់៖** ក្នុងកូដ Python ប្រើផ្លូវ enum ពេញពីម៉ូឌុល market_info។

### `SymbolInfoDoubleProperty`

កំណត់ក្នុង `mt5-term-api-market-info.proto`។

### លក្ខណៈតម្លៃ

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | តម្លៃ Bid បច្ចុប្បន្ន |
| `SYMBOL_BIDHIGH` | 1 | Bid ខ្ពស់បំផុតក្នុងថ្ងៃ |
| `SYMBOL_BIDLOW` | 2 | Bid ទាបបំផុតក្នុងថ្ងៃ |
| `SYMBOL_ASK` | 3 | តម្លៃ Ask បច្ចុប្បន្ន |
| `SYMBOL_ASKHIGH` | 4 | Ask ខ្ពស់បំផុតក្នុងថ្ងៃ |
| `SYMBOL_ASKLOW` | 5 | Ask ទាបបំផុតក្នុងថ្ងៃ |
| `SYMBOL_LAST` | 6 | តម្លៃ deal ចុងក្រោយ |
| `SYMBOL_LASTHIGH` | 7 | Last ខ្ពស់បំផុតក្នុងថ្ងៃ |
| `SYMBOL_LASTLOW` | 8 | Last ទាបបំផុតក្នុងថ្ងៃ |

### លក្ខណៈ Volume

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | volume ពិតក្នុងថ្ងៃ |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | volume ពិតខ្ពស់បំផុតក្នុងថ្ងៃ |
| `SYMBOL_VOLUMELOW_REAL` | 11 | volume ពិតទាបបំផុតក្នុងថ្ងៃ |
| `SYMBOL_VOLUME_MIN` | 22 | volume អប្បបរមាសម្រាប់ deal |
| `SYMBOL_VOLUME_MAX` | 23 | volume អតិបរមាសម្រាប់ deal |
| `SYMBOL_VOLUME_STEP` | 24 | ជំហានប្តូរ volume អប្បបរមា |
| `SYMBOL_VOLUME_LIMIT` | 25 | volume សរុបអនុញ្ញាតអតិបរមា |

### លក្ខណៈជួញដូរ

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | តម្លៃ point របស់ symbol |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | តម្លៃ tick គណនាសម្រាប់ទីតាំង |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | តម្លៃ tick គណនាសម្រាប់ចំណេញ |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | តម្លៃ tick គណនាសម្រាប់ខាត |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | ការប្តូរតម្លៃអប្បបរមា |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | ទំហំកិច្ចសន្យាជួញដូរ |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | ការប្រាក់បង្គរ |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | តម្លៃមុខ |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | អត្រាបរិមាណជួញដូរ |

### អត្រា Swap

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | តម្លៃ swap long |
| `SYMBOL_SWAP_SHORT` | 27 | តម្លៃ swap short |
| `SYMBOL_SWAP_SUNDAY` | 28 | តម្លៃ swap ថ្ងៃអាទិត្យ |
| `SYMBOL_SWAP_MONDAY` | 29 | តម្លៃ swap ថ្ងៃចន្ទ |
| `SYMBOL_SWAP_TUESDAY` | 30 | តម្លៃ swap ថ្ងៃអង្គារ |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | តម្លៃ swap ថ្ងៃពុធ |
| `SYMBOL_SWAP_THURSDAY` | 32 | តម្លៃ swap ថ្ងៃព្រហស្បតិ៍ |
| `SYMBOL_SWAP_FRIDAY` | 33 | តម្លៃ swap ថ្ងៃសុក្រ |
| `SYMBOL_SWAP_SATURDAY` | 34 | តម្លៃ swap ថ្ងៃសៅរ៍ |

### តម្រូវការ Margin

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | margin ដើម |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | margin ថែទាំ |
| `SYMBOL_MARGIN_HEDGED` | 48 | margin hedged |

### លក្ខណៈ Session

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | volume សរុបនៃ session បច្ចុប្បន្ន |
| `SYMBOL_SESSION_TURNOVER` | 38 | ចំណូលសរុបនៃ session បច្ចុប្បន្ន |
| `SYMBOL_SESSION_INTEREST` | 39 | open interest សរុប |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | volume បច្ចុប្បន្ននៃ order ទិញ |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | volume បច្ចុប្បន្ននៃ order លក់ |
| `SYMBOL_SESSION_OPEN` | 42 | តម្លៃបើកនៃ session បច្ចុប្បន្ន |
| `SYMBOL_SESSION_CLOSE` | 43 | តម្លៃបិទនៃ session បច្ចុប្បន្ន |
| `SYMBOL_SESSION_AW` | 44 | តម្លៃមធ្យមថ្លឹង |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | តម្លៃទូទាត់នៃ session បច្ចុប្បន្ន |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | តម្លៃអប្បបរមានៃ session បច្ចុប្បន្ន |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | តម្លៃអតិបរមានៃ session បច្ចុប្បន្ន |

### ការវិភាគតម្លៃ និង Option

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | តម្លៃ strike របស់ option |
| `SYMBOL_PRICE_CHANGE` | 49 | ការប្តូរតម្លៃគិតជា % |
| `SYMBOL_PRICE_VOLATILITY` | 50 | ការប្រែប្រួលតម្លៃគិតជា % |
| `SYMBOL_PRICE_THEORETICAL` | 51 | តម្លៃទ្រឹស្តីរបស់ option |
| `SYMBOL_PRICE_DELTA` | 52 | delta របស់ option/warrant |
| `SYMBOL_PRICE_THETA` | 53 | theta របស់ option/warrant |
| `SYMBOL_PRICE_GAMMA` | 54 | gamma របស់ option/warrant |
| `SYMBOL_PRICE_VEGA` | 55 | vega របស់ option/warrant |
| `SYMBOL_PRICE_RHO` | 56 | rho របស់ option/warrant |
| `SYMBOL_PRICE_OMEGA` | 57 | omega របស់ option/warrant |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | sensitivity របស់ option/warrant |
| `SYMBOL_COUNT` | 59 | ចំនួនលក្ខណៈសរុប |

**របៀបប្រើក្នុង Python៖**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Access price constants
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Use in method call
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** ការពារកំហុស gRPC បណ្តោះអាសន្ន ហើយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **timeout លំនាំដើម៖** បើ `deadline` ជា `None` វិធីនេះរង់ចាំមិនកំណត់ (ឬរហូតដល់ server timeout)។
* **លក្ខណៈដែលមាន៖** មិនមែនលក្ខណៈទាំងអស់មានសម្រាប់ symbol ទាំងអស់។ មើលឯកសារ broker សម្រាប់លក្ខណៈតាម symbol។
* **តម្លៃ tick៖** ប្រើលក្ខណៈ `SYMBOL_TRADE_TICK_VALUE` ដើម្បីគណនាចំណេញ/ខាតឱ្យត្រឹមត្រូវ។
* **ដែនកំណត់ volume៖** ពិនិត្យ `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` និង `SYMBOL_VOLUME_STEP` ជានិច្ច មុនដាក់ order។

---

## 🔗 ឧទាហរណ៍

### 1) យកតម្លៃ BID និង ASK

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get BID price (short format - recommended)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# Get ASK price
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# Calculate spread
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) យកដែនកំណត់ volume សម្រាប់ជួញដូរ

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Get volume constraints for a symbol"""

    # Get minimum volume
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Get maximum volume
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Get volume step
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Volume limits for {symbol}:")
    print(f"  Min: {min_vol_data.value:.2f} lots")
    print(f"  Max: {max_vol_data.value:.2f} lots")
    print(f"  Step: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# Usage:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) យកអត្រា swap

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Get long and short swap rates"""

    # Get long swap
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Get short swap
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap for {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# Usage:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) យកទំហំ tick និងទំហំកិច្ចសន្យា

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Get tick size and contract size for precise calculations"""

    # Get tick size (minimal price change)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Get contract size
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Get point value
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"Trading specs for {symbol}:")
    print(f"  Tick size: {tick_size_data.value}")
    print(f"  Contract size: {contract_size_data.value}")
    print(f"  Point value: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Usage:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) ពិនិត្យថាតម្លៃស្ថិតក្នុងដែនកំណត់ session

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Check if price is within current session limits"""

    # Get session price limits
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] Price {price} is within limits [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] Price {price} is outside limits [{min_price}, {max_price}]")
        return False

# Usage:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## លំនាំធម្មតា

### ផ្ទៀង volume មុន order

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """Validate volume meets symbol requirements"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Check range
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Volume {volume} outside range [{min_vol}, {max_vol}]")
        return False

    # Check step
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Volume {volume} doesn't match step {step}")
        return False

    return True
```

### យកតម្លៃទីផ្សារបច្ចុប្បន្ន

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """Get current market price for buy or sell"""

    if side.upper() == "BUY":
        # For buy orders, use ASK price
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # For sell orders, use BID price
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 មើលផងដែរ

* [symbol_info_integer](./symbol_info_integer.md) - យកលក្ខណៈ integer
* [symbol_info_string](./symbol_info_string.md) - យកលក្ខណៈ string
* [symbol_params_many](./symbol_params_many.md) - យកប៉ារ៉ាម៉ែត្រ symbol ទាំងអស់ក្នុងពេលតែមួយ
