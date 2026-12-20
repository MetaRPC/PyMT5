# MT5Service — இடைநிலை API அறிமுகம்

---

## ⚠️ மூன்று அடுக்குகளில் MT5Service-இன் பங்கு

**MT5Service ஓர் இடைநிலை அடுக்கு.** இது MT5Account வழங்கும் gRPC protobuf தரவை, MT5Sugar பயன்படுத்தக்கூடிய Python வகைகளில் வழங்குகிறது.

### மூன்று அடுக்கு கட்டமைப்பு:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HIGH                                        │
│ வணிகத் தர்க்கம், தயாரான வடிவங்கள், ஒரே வரி செயல்பாடுகள் │
└────────────────────┬─────────────────────────────────────┘
                     │  Service method-களைப் பயன்படுத்துகிறது
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MID     ← you are here                    │
│ protobuf-ஐ dataclass-களாகப் பிரித்தெடுக்கிறது             │
│ (சில method-கள் கூடுதல் பயன் தரும்; சில pass-through)   │
└────────────────────┬─────────────────────────────────────┘
                     │  Account method-களை அழைக்கிறது
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LOW                                       │
│ நேரடி gRPC அழைப்புகள்; protobuf Data object-களைத் தரும் │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### method-களின் உண்மையான பயன்

**MT5Service-இன் எல்லா method-களும் ஒரே அளவு பயன் தருவதில்லை:**

- ✅ **அதிகம்/மிக அதிக பயன்** - சிக்கலான protobuf பிரித்தெடுத்தல் மற்றும் dataclass மாற்றம்

- ⚪ **நடுத்தர/குறைந்த பயன்** - protobuf field-களை எளிமையாகப் பிரித்தெடுத்தல்

- ⚪ **கூடுதல் பயன் இல்லை** - நேரடி pass-through (`return await account.method()` அல்லது `yield data`)

**முக்கியமாகக் கவனிக்க வேண்டியது:** MT5Service முதன்மையாக **MT5Sugar-இன் கட்டமைப்புத் தேவைக்காக** உள்ளது. இந்த அடுக்கை நேரடியாகப் பயன்படுத்தும்போது, உங்களுக்குத் தேவையான தரவு மாற்றத்தை எந்தச் செயல்முறை செய்கிறது என்று பார்த்துத் தேர்ந்தெடுங்கள்.

---

## விரைவு வழிசெலுத்தல் - பகுதிகளின் அறிமுகம்

### [1. Account தகவல்](./1.%20Account_Information.md)

**4 செயல்முறைகள்** — கணக்கு இருப்பு, equity, மார்ஜின், leverage

- ✅ 1 அதிகப் பயன்: `get_account_summary()` - 5 RPC அழைப்புகளை ஒன்றிணைத்து datetime மாற்றம் செய்கிறது

- ⚪ 3 கூடுதல் பயன் இல்லை: கட்டமைப்பு ஒருமைப்பாட்டுக்கான எளிய pass-through wrapper-கள்

### [2. Symbol தகவல்](./2.%20Symbol_Information.md)

**13 method-கள்** - Symbol பண்புகள், quote-கள், trading நிபந்தனைகள்

- ✅ 5 செயல்முறைகள் protobuf பதிலைப் பல புலங்களைக் கொண்ட Python பொருளாக மாற்றுகின்றன.
- ⚪ 8 செயல்முறைகள் protobuf பதிலிலிருந்து தேவையான மதிப்புகளை மட்டும் பிரித்தெடுக்கின்றன.

### [3. Position-கள் மற்றும் Order-கள்](./3.%20Positions_Orders.md)

**5 method-கள்** - திறந்த position-கள், pending order-கள், வரலாறு

- ✅ 1 நடுத்தரப் பயன்: `get_opened_tickets()` - protobuf repeated-ஐ Python list-களாக மாற்றுகிறது

- ⚪ 1 குறைந்த பயன்: எளிய unpacking

- ⚪ 3 கூடுதல் பயன் இல்லை: நேரடி pass-through

### [4. சந்தை ஆழம்](./4.%20Market_Depth.md)

**3 செயல்முறைகள்** — Level II விலைகள், சந்தை ஆழத் தரவு (DOM)

- ✅ 1 அதிகப் பயன்: `get_market_depth()` - protobuf repeated-ஐ List[BookInfo]-ஆக மாற்றுகிறது

- ⚪ 2 நடுத்தரப் பயன்: bool மதிப்பை எளிமையாகப் பிரித்தெடுக்கிறது

### [5. Trading செயல்பாடுகள்](./5.%20Trading_Operations.md)

**6 method-கள்** - Order செயல்படுத்தல், margin கணக்கீடுகள்

- ✅ 1 மிக அதிகப் பயன்: `check_order()` - பல அடுக்குகளுக்குள் உள்ள protobuf அமைப்பைப் பிரித்தெடுக்கிறது

- ✅ 2 அதிகப் பயன்: `place_order()`, `modify_order()` - 10 field-களை எளிய dataclass-ஆக மாற்றுகின்றன

- ⚪ 3 குறைந்த பயன்: ஒற்றை field-ஐ எளிமையாகப் பிரித்தெடுக்கின்றன

### [6. Streaming method-கள்](./6.%20Streaming_Methods.md)

**5 async generator-கள்** - நேரடி tick-கள், trade-கள், profit-கள்

- ✅ 1 அதிகப் பயன்: `stream_ticks()` - datetime மாற்றம் மற்றும் dataclass உருவாக்கம்

- ⚪ 4 கூடுதல் பயன் இல்லை: நேரடி pass-through (`yield data`)

---

## 36 method-களும் - பயன் அளவின்படி

### ✅ நேரடியாகப் பயன்படுத்தத் தகுந்த method-கள்

**மிக அதிகப் பயன்** (1 method):

- `check_order()` - பல அடுக்குகளுக்குள் உள்ள `mql_trade_check_result`-ஐ OrderCheckResult-ஆகப் பிரித்தெடுக்கிறது

**அதிகப் பயன்** (9 செயல்முறைகள்):

- `get_account_summary()` - 5 RPC அழைப்புகளை ஒன்றிணைத்து datetime மாற்றம் செய்கிறது
- `get_symbol_params_many()` - 17 field-களை ஒன்றிணைத்து protobuf பட்டியலைப் பிரித்தெடுக்கிறது
- `get_symbol_tick()` - Unix timestamp-ஐ datetime-ஆக மாற்றி 8 field-களைப் பிரித்தெடுக்கிறது
- `get_symbol_session_quote()` - 2 protobuf Timestamp-களை datetime-ஆக மாற்றுகிறது
- `get_symbol_session_trade()` - 2 protobuf Timestamp-களை datetime-ஆக மாற்றுகிறது
- `place_order()` - 10 protobuf field-களை OrderResult dataclass-ஆக மாற்றுகிறது
- `modify_order()` - 10 protobuf field-களை OrderResult dataclass-ஆக மாற்றுகிறது
- `get_market_depth()` - protobuf பதிவுகளை `BookInfo` பொருள்களின் பட்டியலாக மாற்றுகிறது (`List[BookInfo]`)
- `stream_ticks()` - protobuf Timestamp-ஐ datetime-ஆக மாற்றி SymbolTick dataclass உருவாக்குகிறது

**நடுத்தரப் பயன்** (4 செயல்முறைகள்):

- `get_symbol_margin_rate()` - protobuf-ஐப் பிரித்தெடுத்து dataclass உருவாக்குகிறது
- `get_opened_tickets()` - protobuf repeated-ஐ Python list-களாக மாற்றுகிறது
- `subscribe_market_depth()` - protobuf-இலிருந்து `data.opened_successfully`-ஐப் பிரித்தெடுக்கிறது
- `unsubscribe_market_depth()` - protobuf-இலிருந்து `data.closed_successfully`-ஐப் பிரித்தெடுக்கிறது

### ⚪ குறைந்த அல்லது கூடுதல் பயன் இல்லாத method-கள்

**புல மதிப்புகளைப் பிரித்தெடுக்கும் செயல்முறைகள் (12):**

- `get_symbols_total()` - `data.total` மதிப்பைப் பிரித்தெடுக்கிறது
- `get_symbol_double()` - `data.value` மதிப்பைப் பிரித்தெடுக்கிறது
- `get_symbol_integer()` - `data.value` மதிப்பைப் பிரித்தெடுக்கிறது
- `get_symbol_string()` - `data.value` மதிப்பைப் பிரித்தெடுக்கிறது
- `get_positions_total()` - `data.total_positions` மதிப்பைப் பிரித்தெடுக்கிறது
- `close_order()` - `data.returned_code` மதிப்பைப் பிரித்தெடுக்கிறது
- `calculate_margin()` - `data.margin` மதிப்பைப் பிரித்தெடுக்கிறது
- `calculate_profit()` - `data.profit` மதிப்பைப் பிரித்தெடுக்கிறது

- `symbol_exist()` — `(data.exists, data.is_custom)` மதிப்புகளை வழங்குகிறது.
- `get_symbol_name()` — `data.name` மதிப்பைப் பிரித்தெடுக்கிறது.
- `symbol_select()` — `data.success` மதிப்பைப் பிரித்தெடுக்கிறது.
- `is_symbol_synchronized()` — `data.synchronized` மதிப்பைப் பிரித்தெடுக்கிறது.

**பதிலை மாற்றமின்றி வழங்கும் செயல்முறைகள் (10):**

- `get_account_double()` — `account.account_info_double()` பதிலை வழங்குகிறது.
- `get_account_integer()` — `account.account_info_integer()` பதிலை வழங்குகிறது.
- `get_account_string()` — `account.account_info_string()` பதிலை வழங்குகிறது.
- `get_opened_orders()` - `account.opened_orders()`-ஐ மட்டும் அழைக்கிறது
- `get_order_history()` - `account.order_history()`-ஐ மட்டும் அழைக்கிறது
- `get_positions_history()` - `account.positions_history()`-ஐ மட்டும் அழைக்கிறது
- `stream_trade_updates()` - `yield data` என்பதை மட்டும் செய்கிறது
- `stream_position_profits()` - `yield data` என்பதை மட்டும் செய்கிறது
- `stream_opened_tickets()` - `yield data` என்பதை மட்டும் செய்கிறது
- `stream_transactions()` - `yield data` என்பதை மட்டும் செய்கிறது

---

## MT5Service அல்லது MT5Account - எதைப் பயன்படுத்துவது?

### MT5Service-ஐப் பயன்படுத்த வேண்டிய சூழல்கள்:

- ✅ மேலுள்ள பட்டியலில் உள்ளபடி method குறிப்பிடத்தக்க பயன் தரும்போது (அதிகம்/மிக அதிகம்)
- ✅ protobuf-ஐவிட எளிமையான API தேவைப்படும்போது (datetime மாற்றம், dataclass-கள்)
- ✅ MT5Sugar-உடன் பணிபுரியும்போது (கட்டமைப்புத் தேவை)

### MT5Account-ஐ நேரடியாகப் பயன்படுத்த வேண்டிய சூழல்கள்:

- method-க்கு கூடுதல் பயன் இல்லை அல்லது குறைந்த பயன் மட்டுமே உண்டு (நேரடி pass-through அல்லது எளிய unpacking)
- protobuf அமைப்புகளை முழுமையாகக் கட்டுப்படுத்த வேண்டும்
- செயல்திறன் மிக முக்கியம்; கூடுதல் அடுக்கைத் தவிர்க்க வேண்டும்
- தேவையான method MT5Service-இல் இல்லை

**MT5Service வழியாக MT5Account-ஐ அணுகுதல்:**

```python
account = service.get_account()
# இப்போது low-level method-களை நேரடியாக அழைக்கலாம்
```

---

## பயன்பாட்டு முறை

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # கீழ்நிலை gRPC client
from pymt5.mt5_service import MT5Service  # நடுநிலை wrapper
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. MT5Account-ஐ உருவாக்கு (low-level gRPC client)
    account = MT5Account(
        user=12345678,  # MT5 login எண்
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # இயல்புநிலை "mt5.mrpc.pro:443"
        id_=uuid4()  # terminal instance-க்கான விருப்ப UUID
    )

    # 2. MT5 server-உடன் இணை
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # MT5 broker server/cluster பெயர்
        base_chart_symbol="EURUSD",  # chart தொடங்குவதற்கான symbol
        timeout_seconds=120
    )

    # 3. MT5Service-இல் wrapper செய் (mid-level)
    service = MT5Service(account)

    # 4. அதிகப் பயன் தரும் method-களைப் பயன்படுத்து
    summary = await service.get_account_summary()
    print(f"இருப்பு: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. கூடுதல் பயன் தராத method-களுக்கு Account-ஐ நேரடியாக அழைக்கலாம்
    # இதற்குப் பதிலாக: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # நேரடி அழைப்பு: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. முடிந்ததும் connection-ஐ மூடு
    await account.disconnect()

asyncio.run(main())
```

---

## முழுமையான method பட்டியல்

### 1. அக்கவுண்ட் தகவல் (4 method-கள்)

**அறிமுகம்:** [Account_Information.md](./1.%20Account_Information.md)

| செயல்முறை | பயன் | செயல்பாடு |
|--------|-------|--------------|
| `get_account_summary()` | ✅ அதிகம் | 5 RPC அழைப்புகளை ஒன்றிணைத்து datetime மாற்றம் செய்கிறது |
| `get_account_double()` | ⚪ இல்லை | கீழ்நிலை அழைப்பின் முடிவை அப்படியே வழங்கும் — `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ இல்லை | கீழ்நிலை அழைப்பின் முடிவை அப்படியே வழங்கும் — `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ இல்லை | கீழ்நிலை அழைப்பின் முடிவை அப்படியே வழங்கும் — `return await account.account_info_string()` |

---

### 2. Symbol தகவல் (13 method-கள்)

**அறிமுகம்:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| செயல்முறை | பயன் | செயல்பாடு |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ மிக அதிகம் | 17 field-களை ஒன்றிணைத்து protobuf பட்டியலைப் பிரித்தெடுக்கிறது |
| `get_symbol_tick()` | ✅ அதிகம் | Unix timestamp-ஐ datetime-ஆக மாற்றி 8 field-களைப் பிரித்தெடுக்கிறது |
| `get_symbol_session_quote()` | ✅ அதிகம் | 2 protobuf Timestamp-களை datetime-ஆக மாற்றுகிறது |
| `get_symbol_session_trade()` | ✅ அதிகம் | 2 protobuf Timestamp-களை datetime-ஆக மாற்றுகிறது |
| `get_symbol_margin_rate()` | ⚪ நடுத்தரம் | protobuf-ஐப் பிரித்தெடுத்து dataclass உருவாக்குகிறது |
| `get_symbols_total()` | ⚪ குறைவு | protobuf-இலிருந்து `data.total`-ஐப் பிரித்தெடுக்கிறது |
| `get_symbol_double()` | ⚪ குறைவு | protobuf-இலிருந்து `data.value`-ஐப் பிரித்தெடுக்கிறது |
| `get_symbol_integer()` | ⚪ குறைவு | protobuf-இலிருந்து `data.value`-ஐப் பிரித்தெடுக்கிறது |
| `get_symbol_string()` | ⚪ குறைவு | protobuf-இலிருந்து `data.value`-ஐப் பிரித்தெடுக்கிறது |
| `symbol_exist()` | ⚪ குறைவு | protobuf பதிலிலிருந்து `(data.exists, data.is_custom)` மதிப்புகளை வழங்கும். |
| `get_symbol_name()` | ⚪ குறைவு | protobuf பதிலிலிருந்து `data.name` மதிப்பைப் பிரித்தெடுக்கும். |
| `symbol_select()` | ⚪ குறைவு | protobuf பதிலிலிருந்து `data.success` மதிப்பைப் பிரித்தெடுக்கும். |
| `is_symbol_synchronized()` | ⚪ குறைவு | protobuf பதிலிலிருந்து `data.synchronized` மதிப்பைப் பிரித்தெடுக்கும். |

---

### 3. Positions மற்றும் orders (5 method-கள்)

**அறிமுகம்:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| செயல்முறை | பயன் | செயல்பாடு |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ நடுத்தரம் | protobuf repeated-ஐ Python list-களாக மாற்றுகிறது |
| `get_positions_total()` | ⚪ குறைவு | protobuf-இலிருந்து `data.total_positions`-ஐப் பிரித்தெடுக்கிறது |
| `get_opened_orders()` | ⚪ இல்லை | கீழ்நிலை அழைப்பின் முடிவை அப்படியே வழங்கும் — `return await account.opened_orders()` |
| `get_order_history()` | ⚪ இல்லை | கீழ்நிலை அழைப்பின் முடிவை அப்படியே வழங்கும் — `return await account.order_history()` |
| `get_positions_history()` | ⚪ இல்லை | கீழ்நிலை அழைப்பின் முடிவை அப்படியே வழங்கும் — `return await account.positions_history()` |

---

### 4. சந்தை ஆழம் (3 method-கள்)

**அறிமுகம்:** [Market_Depth.md](./4.%20Market_Depth.md)

| செயல்முறை | பயன் | செயல்பாடு |
|--------|-------|--------------|
| `get_market_depth()` | ✅ அதிகம் | protobuf பதிவுகளை `BookInfo` பொருள்களின் பட்டியலாக மாற்றுகிறது (`List[BookInfo]`) |
| `subscribe_market_depth()` | ⚪ நடுத்தரம் | protobuf-இலிருந்து `data.opened_successfully`-ஐப் பிரித்தெடுக்கிறது |
| `unsubscribe_market_depth()` | ⚪ நடுத்தரம் | protobuf-இலிருந்து `data.closed_successfully`-ஐப் பிரித்தெடுக்கிறது |

---

### 5. வர்த்தகச் செயல்பாடுகள் (6 method-கள்)

**அறிமுகம்:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| செயல்முறை | பயன் | செயல்பாடு |
|--------|-------|--------------|
| `check_order()` | ✅ மிக அதிகம் | பல அடுக்குகளுக்குள் உள்ள `mql_trade_check_result`-ஐப் பிரித்தெடுத்து 8 field கொண்ட OrderCheckResult உருவாக்குகிறது |
| `place_order()` | ✅ அதிகம் | 10 protobuf field-களை OrderResult dataclass-ஆக மாற்றுகிறது |
| `modify_order()` | ✅ அதிகம் | 10 protobuf field-களை OrderResult dataclass-ஆக மாற்றுகிறது |
| `close_order()` | ⚪ குறைவு | protobuf-இலிருந்து `data.returned_code`-ஐ int-ஆகப் பிரித்தெடுக்கிறது |
| `calculate_margin()` | ⚪ குறைவு | protobuf-இலிருந்து `data.margin`-ஐ float-ஆகப் பிரித்தெடுக்கிறது |
| `calculate_profit()` | ⚪ குறைவு | protobuf-இலிருந்து `data.profit`-ஐ float-ஆகப் பிரித்தெடுக்கிறது |

---

### 6. Streaming முறைகள் (5 async generator-கள்)

**அறிமுகம்:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| செயல்முறை | பயன் | செயல்பாடு |
|--------|-------|--------------|
| `stream_ticks()` | ✅ அதிகம் | protobuf Timestamp-ஐ datetime-ஆக மாற்றி 8 field கொண்ட SymbolTick dataclass உருவாக்குகிறது |
| `stream_trade_updates()` | ⚪ இல்லை | கீழ்நிலைத் தரவோடையின் பதிவுகளை அப்படியே வழங்கும் — `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ இல்லை | கீழ்நிலைத் தரவோடையின் பதிவுகளை அப்படியே வழங்கும் — `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ இல்லை | கீழ்நிலைத் தரவோடையின் பதிவுகளை அப்படியே வழங்கும் — `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ இல்லை | கீழ்நிலைத் தரவோடையின் பதிவுகளை அப்படியே வழங்கும் — `async for data in account.on_trade_transaction(): yield data` |

---

## சிறந்த நடைமுறைகள்

### 1. அதிகப் பயன் தரும் method-களைப் பயன்படுத்துங்கள்

```python
# நல்லது - உண்மையான பயன் தரும் method-களைப் பயன்படுத்துங்கள்
summary = await service.get_account_summary()  # 5 RPC அழைப்புகளை ஒன்றிணைக்கிறது
symbols, _ = await service.get_symbol_params_many("EURUSD")  # 17 field-களை ஒன்றிணைக்கிறது
result = await service.check_order(request)  # பல அடுக்குகளுக்குள் உள்ள protobuf தரவைப் பிரித்தெடுக்கிறது

# பரிசீலிக்கவும் - கூடுதல் பயன் தராத method-களுக்கு Account-ஐ நேரடியாக அழைக்கவும்
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# இதற்குப் பதிலாக: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Trading செயல்பாடுகளைச் சரிபார்க்கவும்

```python
# place_order() அழைப்பதற்கு முன் எப்போதும் check_order() பயன்படுத்துங்கள் - இது மிக அதிகப் பயன் தருகிறது!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"வெற்றி! Order: {result.order}")
```

### 3. error-களைக் கையாளுங்கள்

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"பிழை: {e}")
```

### 4. Stream-களுக்கு cancellation event-களைப் பயன்படுத்துங்கள்

```python
import asyncio

cancel_event = asyncio.Event()

# அதிகப் பயன் தரும் stream_ticks()-ஐப் பயன்படுத்துங்கள்
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time ஏற்கெனவே datetime-ஆக உள்ளது!
    if should_stop:
        cancel_event.set()
```

---


**API அடுக்கை மட்டும் பார்க்காமல், உண்மையான processing பயனை அடிப்படையாகக் கொண்டு தேர்ந்தெடுங்கள்!**
