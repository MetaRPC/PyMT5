# MT5Service - အလယ်အဆင့် API အကျဉ်းချုပ်

---

## ⚠️ အရေးကြီးတဲ့ နားလည်ချက်

**MT5Service က ကြားခံ အလွှာ** - MT5Account (gRPC protobuf) နဲ့ MT5Sugar (လုပ်ငန်း ဆုံးဖြတ်ချက်) ကြား မှာ ရှိတယ်။

### အလွှာ သုံးခု:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HIGH                                        │
│ Business logic, ready patterns, one-line operations      │
└────────────────────┬─────────────────────────────────────┘
                     │  uses Service methods
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MID     ← you are here                    │
│ Unpacks protobuf into dataclasses                        │
│ (some methods add value, some are pass-through)          │
└────────────────────┬─────────────────────────────────────┘
                     │  calls Account methods
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LOW                                       │
│ Direct gRPC calls, returns protobuf Data objects         │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### တန်ဖိုး အမှန် စစ်

**MT5Service မက်သဒ် တိုင်း က တန်ဖိုး အတူတူ မထည့်ဘူး:**

- ✅ **မြင့်/အလွန် မြင့် တန်ဖိုး** - protobuf ရှုပ်ထွေးစွာ ထုတ် + dataclass ပြောင်း

- ⚪ **အလယ်အလတ်/နည်း တန်ဖိုး** - protobuf အကွက် ရိုးရိုး ထုတ်

- ⚪ **မရှိ တန်ဖိုး** - အပို လုပ်ဆောင်ချက် မပါဘဲ တိုက်ရိုက် ဆက်ပေး (`return await account.method()` သို့မဟုတ် `yield data`)

**အဓိက အချက်:** MT5Service က MT5Sugar ရဲ့ အလွှာ လိုအပ်ချက် အတွက် အဓိက ရှိတယ်။ တိုက်ရိုက် သုံးရင် မက်သဒ် တစ်ခုချင်း ရဲ့ တကယ် လုပ်ဆောင်တဲ့ တန်ဖိုး ကို ချိန်ပါ။

---

## အမြန် သွားရန် - အပိုင်း အကျဉ်း

### [1. အကောင့် အချက်အလက်](./1.%20Account_Information.md)

**မက်သဒ် ၄ ခု** - အကောင့် balance/equity/margin/leverage

- ✅ တန်ဖိုး မြင့် ၁ ခု: `get_account_summary()` - RPC ခေါ်မှု ၅ ခု စု + datetime ပြောင်း

- ⚪ တန်ဖိုး မရှိ ၃ ခု: အလွှာ တညီတညွတ် အတွက် ပါးတဲ့ တိုက်ရိုက် ဆက်ပေး အလွှာ

### [2. symbol အချက်အလက်](./2.%20Symbol_Information.md)

**မက်သဒ် ၁၃ ခု** - symbol ဂုဏ်သတ္တိ၊ ဈေး၊ အရောင်းအဝယ် အခြေအနေ

- ✅ တန်ဖိုး ရှိတဲ့ မက်သဒ် ၉ ခု - MT5Account က ထုတ်ရမယ့် protobuf Data ပြန်တယ် (အလွန် မြင့် ကနေ နည်း အထိ)
- ⚪ တန်ဖိုး မရှိ မက်သဒ် ၄ ခု - အလွှာ တညီတညွတ် အတွက် တိုက်ရိုက် ဆက်ပေး

### [3. position နဲ့ order](./3.%20Positions_Orders.md)

**မက်သဒ် ၅ ခု** - ဖွင့်ထားတဲ့ position၊ စောင့်နေတဲ့ order၊ မှတ်တမ်း

- ✅ တန်ဖိုး အလယ်အလတ် ၁ ခု: `get_opened_tickets()` - protobuf repeated ကို Python စာရင်း ပြောင်း

- ⚪ တန်ဖိုး နည်း ၁ ခု: ရိုးရိုး ထုတ်

- ⚪ တန်ဖိုး မရှိ ၃ ခု: တိုက်ရိုက် ဆက်ပေး

### [4. ဈေးကွက် အနက်](./4.%20Market_Depth.md)

**မက်သဒ် ၃ ခု** - Level II ဈေး၊ order book (DOM)

- ✅ တန်ဖိုး မြင့် ၁ ခု: `get_market_depth()` - protobuf repeated ကို List[BookInfo] ပြောင်း

- ⚪ တန်ဖိုး အလယ်အလတ် ၂ ခု: bool ရိုးရိုး ထုတ်

### [5. အရောင်းအဝယ် လုပ်ဆောင်ချက်](./5.%20Trading_Operations.md)

**မက်သဒ် ၆ ခု** - order အကောင်အထည်ဖော်၊ margin တွက်ချက်

- ✅ တန်ဖိုး အလွန် မြင့် ၁ ခု: `check_order()` - အတွင်း အထပ်ထပ် protobuf ဖွဲ့စည်းပုံ ထုတ်

- ✅ တန်ဖိုး မြင့် ၂ ခု: `place_order()`, `modify_order()` - အကွက် ၁၀ ခု ကို dataclass တစ်ခု ထဲ ချ

- ⚪ တန်ဖိုး နည်း ၃ ခု: အကွက် တစ်ခု ရိုးရိုး ထုတ်

### [6. stream မက်သဒ်](./6.%20Streaming_Methods.md)

**async generator ၅ ခု** - ချက်ချင်း ရောက်လာတဲ့ tick၊ အရောင်းအဝယ်၊ အမြတ်

- ✅ တန်ဖိုး မြင့် ၁ ခု: `stream_ticks()` - datetime ပြောင်း + dataclass ဖန်တီး

- ⚪ တန်ဖိုး မရှိ ၄ ခု: တိုက်ရိုက် ဆက်ပေး (`yield data`)

---

## မက်သဒ် ၃၆ ခု - တန်ဖိုး အလိုက် အုပ်စု

### ✅ တိုက်ရိုက် သုံးသင့်တဲ့ မက်သဒ်

**တန်ဖိုး အလွန် မြင့်** (မက်သဒ် ၁ ခု):

- `check_order()` - အတွင်း အထပ်ထပ် `mql_trade_check_result` ကို OrderCheckResult ထုတ်

**တန်ဖိုး မြင့်** (မက်သဒ် ၇ ခု):

- `get_account_summary()` - RPC ခေါ်မှု ၅ ခု စု + datetime ပြောင်း
- `get_symbol_params_many()` - အကွက် ၁၇ ခု စု + protobuf စာရင်း ထုတ်
- `get_symbol_tick()` - Unix timestamp → datetime + အကွက် ၈ ခု ထုတ်
- `get_symbol_session_quote()` - protobuf Timestamp ၂ ခု → datetime
- `get_symbol_session_trade()` - protobuf Timestamp ၂ ခု → datetime
- `place_order()` - protobuf အကွက် ၁၀ ခု ကို OrderResult dataclass တစ်ခု ထဲ ချ
- `modify_order()` - protobuf အကွက် ၁၀ ခု ကို OrderResult dataclass တစ်ခု ထဲ ချ
- `get_market_depth()` - protobuf repeated ကို List[BookInfo] dataclass ပြောင်း
- `stream_ticks()` - protobuf Timestamp ကို datetime ပြောင်း + SymbolTick dataclass

**တန်ဖိုး အလယ်အလတ်** (မက်သဒ် ၃ ခု):

- `get_symbol_margin_rate()` - protobuf ထုတ် + dataclass ဖန်တီး
- `get_opened_tickets()` - protobuf repeated ကို Python စာရင်း ပြောင်း
- `subscribe_market_depth()` - protobuf ကနေ `data.opened_successfully` ထုတ်
- `unsubscribe_market_depth()` - protobuf ကနေ `data.closed_successfully` ထုတ်

### ⚪ တန်ဖိုး နည်း/မရှိတဲ့ မက်သဒ်

**တန်ဖိုး နည်း** (မက်သဒ် ၈ ခု) - အကွက် တစ်ခု ရိုးရိုး ထုတ်:

- `get_symbols_total()` - `data.total` ထုတ်
- `get_symbol_double()` - `data.value` ထုတ်
- `get_symbol_integer()` - `data.value` ထုတ်
- `get_symbol_string()` - `data.value` ထုတ်
- `get_positions_total()` - `data.total_positions` ထုတ်
- `close_order()` - `data.returned_code` ထုတ်
- `calculate_margin()` - `data.margin` ထုတ်
- `calculate_profit()` - `data.profit` ထုတ်

**တန်ဖိုး မရှိ** (မက်သဒ် ၁၈ ခု) - တိုက်ရိုက် ဆက်ပေး:

- `get_account_double()` - `account.account_info_double()` ကို ပဲ ခေါ်တယ်
- `get_account_integer()` - `account.account_info_integer()` ကို ပဲ ခေါ်တယ်
- `get_account_string()` - `account.account_info_string()` ကို ပဲ ခေါ်တယ်
- `symbol_exist()` - `account.symbol_exist()` ကို ပဲ ခေါ်တယ်
- `get_symbol_name()` - `account.symbol_name()` ကို ပဲ ခေါ်တယ်
- `symbol_select()` - `account.symbol_select()` ကို ပဲ ခေါ်တယ်
- `is_symbol_synchronized()` - `account.symbol_is_synchronized()` ကို ပဲ ခေါ်တယ်
- `get_opened_orders()` - `account.opened_orders()` ကို ပဲ ခေါ်တယ်
- `get_order_history()` - `account.order_history()` ကို ပဲ ခေါ်တယ်
- `get_positions_history()` - `account.positions_history()` ကို ပဲ ခေါ်တယ်
- `stream_trade_updates()` - `yield data` ပဲ
- `stream_position_profits()` - `yield data` ပဲ
- `stream_opened_tickets()` - `yield data` ပဲ
- `stream_transactions()` - `yield data` ပဲ

---

## MT5Service နဲ့ MT5Account ဘယ်အချိန် သုံးမလဲ

### MT5Service သုံးမယ့် အခါ:

- ✅ မက်သဒ် က တန်ဖိုး သိသာ ထည့်တယ် (အပေါ် စာရင်း က မြင့်/အလွန် မြင့်)
- ✅ protobuf ထက် ပိုရှင်းတဲ့ API လိုတယ် (datetime ပြောင်း၊ dataclass)
- ✅ MT5Sugar နဲ့ အလုပ်လုပ်တယ် (အလွှာ လိုအပ်ချက်)

### MT5Account တိုက်ရိုက် သုံးမယ့် အခါ:

- မက်သဒ် က တန်ဖိုး မရှိ/နည်း (တိုက်ရိုက် ဆက်ပေး သို့မဟုတ် ရိုးရိုး ထုတ်)
- protobuf ဖွဲ့စည်းပုံ ကို အပြည့် ထိန်းချင်တယ်
- မြန်နှုန်း အရေးကြီး (အပို အလွှာ ရှောင်)
- မက်သဒ် က MT5Service မှာ မရှိ

**MT5Service ကနေ MT5Account ယူ:**

```python
account = service.get_account()
# အခု အနိမ့်အဆင့် မက်သဒ် တွေ ကို တိုက်ရိုက် ခေါ်
```

---

## သုံးပုံ

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # အနိမ့်အဆင့် gRPC client
from pymt5.mt5_service import MT5Service  # အလယ်အဆင့် အုပ်
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. MT5Account ဆောက် (အနိမ့်အဆင့် gRPC client)
    account = MT5Account(
        user=12345678,  # MT5 login နံပါတ်
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # မူလတန်ဖိုး "mt5.mrpc.pro:443"
        id_=uuid4()  # terminal instance အတွက် ထည့်ချင်မှ ထည့်တဲ့ UUID
    )

    # 2. MT5 server ချိတ်
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # MT5 broker server/cluster အမည်
        base_chart_symbol="EURUSD",  # chart စဖို့ symbol
        timeout_seconds=120
    )

    # 3. MT5Service နဲ့ အုပ် (အလယ်အဆင့်)
    service = MT5Service(account)

    # 4. တန်ဖိုး မြင့် မက်သဒ် သုံး
    summary = await service.get_account_summary()
    print(f"balance: ${summary.balance:.2f}, equity: ${summary.equity:.2f}")

    # 5. တန်ဖိုး မရှိတဲ့ မက်သဒ် ဆိုရင် Account ကို တိုက်ရိုက် ခေါ်
    # မသုံးနဲ့: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # တိုက်ရိုက် ခေါ်: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. ပြီးရင် ချိတ်ဆက်မှု ပိတ်
    await account.disconnect()

asyncio.run(main())
```

---

## မက်သဒ် အညွှန်း အပြည့်

### 1. အကောင့် အချက်အလက် (မက်သဒ် ၄ ခု)

**အကျဉ်းချုပ်:** [Account_Information.md](./1.%20Account_Information.md)

| မက်သဒ် | တန်ဖိုး | ဘာလုပ်လဲ |
|--------|-------|--------------|
| `get_account_summary()` | ✅ မြင့် | RPC ခေါ်မှု ၅ ခု စု + datetime ပြောင်း |
| `get_account_double()` | ⚪ မရှိ | တိုက်ရိုက် ဆက်ပေး: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ မရှိ | တိုက်ရိုက် ဆက်ပေး: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ မရှိ | တိုက်ရိုက် ဆက်ပေး: `return await account.account_info_string()` |

---

### 2. symbol အချက်အလက် (မက်သဒ် ၁၃ ခု)

**အကျဉ်းချုပ်:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| မက်သဒ် | တန်ဖိုး | ဘာလုပ်လဲ |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ အလွန် မြင့် | အကွက် ၁၇ ခု စု + protobuf စာရင်း ထုတ် |
| `get_symbol_tick()` | ✅ မြင့် | Unix timestamp → datetime + အကွက် ၈ ခု ထုတ် |
| `get_symbol_session_quote()` | ✅ မြင့် | protobuf Timestamp ၂ ခု → datetime |
| `get_symbol_session_trade()` | ✅ မြင့် | protobuf Timestamp ၂ ခု → datetime |
| `get_symbol_margin_rate()` | ⚪ အလယ်အလတ် | protobuf ထုတ် + dataclass ဖန်တီး |
| `get_symbols_total()` | ⚪ နည်း | protobuf ကနေ `data.total` ထုတ် |
| `get_symbol_double()` | ⚪ နည်း | protobuf ကနေ `data.value` ထုတ် |
| `get_symbol_integer()` | ⚪ နည်း | protobuf ကနေ `data.value` ထုတ် |
| `get_symbol_string()` | ⚪ နည်း | protobuf ကနေ `data.value` ထုတ် |
| `symbol_exist()` | ⚪ မရှိ | တိုက်ရိုက် ဆက်ပေး: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ မရှိ | တိုက်ရိုက် ဆက်ပေး: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ မရှိ | တိုက်ရိုက် ဆက်ပေး: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ မရှိ | တိုက်ရိုက် ဆက်ပေး: `return await account.symbol_is_synchronized()` |

---

### 3. position နဲ့ order (မက်သဒ် ၅ ခု)

**အကျဉ်းချုပ်:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| မက်သဒ် | တန်ဖိုး | ဘာလုပ်လဲ |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ အလယ်အလတ် | protobuf repeated ကို Python စာရင်း ပြောင်း |
| `get_positions_total()` | ⚪ နည်း | protobuf ကနေ `data.total_positions` ထုတ် |
| `get_opened_orders()` | ⚪ မရှိ | တိုက်ရိုက် ဆက်ပေး: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ မရှိ | တိုက်ရိုက် ဆက်ပေး: `return await account.order_history()` |
| `get_positions_history()` | ⚪ မရှိ | တိုက်ရိုက် ဆက်ပေး: `return await account.positions_history()` |

---

### 4. ဈေးကွက် အနက် (မက်သဒ် ၃ ခု)

**အကျဉ်းချုပ်:** [Market_Depth.md](./4.%20Market_Depth.md)

| မက်သဒ် | တန်ဖိုး | ဘာလုပ်လဲ |
|--------|-------|--------------|
| `get_market_depth()` | ✅ မြင့် | protobuf repeated ကို List[BookInfo] dataclass ပြောင်း |
| `subscribe_market_depth()` | ⚪ အလယ်အလတ် | protobuf ကနေ `data.opened_successfully` ထုတ် |
| `unsubscribe_market_depth()` | ⚪ အလယ်အလတ် | protobuf ကနေ `data.closed_successfully` ထုတ် |

---

### 5. အရောင်းအဝယ် လုပ်ဆောင်ချက် (မက်သဒ် ၆ ခု)

**အကျဉ်းချုပ်:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| မက်သဒ် | တန်ဖိုး | ဘာလုပ်လဲ |
|--------|-------|--------------|
| `check_order()` | ✅ အလွန် မြင့် | အတွင်း အထပ်ထပ် `mql_trade_check_result` ကို OrderCheckResult (အကွက် ၈ ခု) ထုတ် |
| `place_order()` | ✅ မြင့် | protobuf အကွက် ၁၀ ခု ကို OrderResult dataclass တစ်ခု ထဲ ချ |
| `modify_order()` | ✅ မြင့် | protobuf အကွက် ၁၀ ခု ကို OrderResult dataclass တစ်ခု ထဲ ချ |
| `close_order()` | ⚪ နည်း | protobuf ကနေ `data.returned_code` ထုတ် → int |
| `calculate_margin()` | ⚪ နည်း | protobuf ကနေ `data.margin` ထုတ် → float |
| `calculate_profit()` | ⚪ နည်း | protobuf ကနေ `data.profit` ထုတ် → float |

---

### 6. stream မက်သဒ် (async generator ၅ ခု)

**အကျဉ်းချုပ်:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| မက်သဒ် | တန်ဖိုး | ဘာလုပ်လဲ |
|--------|-------|--------------|
| `stream_ticks()` | ✅ မြင့် | protobuf Timestamp ကို datetime ပြောင်း + SymbolTick dataclass (အကွက် ၈ ခု) ဖန်တီး |
| `stream_trade_updates()` | ⚪ မရှိ | တိုက်ရိုက် ဆက်ပေး: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ မရှိ | တိုက်ရိုက် ဆက်ပေး: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ မရှိ | တိုက်ရိုက် ဆက်ပေး: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ မရှိ | တိုက်ရိုက် ဆက်ပေး: `async for data in account.on_trade_transaction(): yield data` |

---

## အကောင်းဆုံး လုပ်ထုံး

### 1. တန်ဖိုး မြင့် မက်သဒ် သုံး

```python
# ကောင်း - တကယ် တန်ဖိုး ထည့်တဲ့ မက်သဒ် သုံး
summary = await service.get_account_summary()  # RPC ခေါ်မှု ၅ ခု စု
symbols, _ = await service.get_symbol_params_many("EURUSD")  # အကွက် ၁၇ ခု စု
result = await service.check_order(request)  # အတွင်း နက်နက် ဝင်နေတဲ့ protobuf ထုတ်

# စဉ်းစား - တန်ဖိုး မရှိတဲ့ မက်သဒ် ဆိုရင် Account ကို တိုက်ရိုက် ခေါ်
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# မသုံးနဲ့: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. အရောင်းအဝယ် လုပ်ဆောင်ချက် စစ်

```python
# place_order() မတိုင်ခင် check_order() ကို အမြဲ သုံး - တန်ဖိုး အရမ်း မြင့်!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"အောင်ပြီ! order: {result.order}")
```

### 3. အမှား ကိုင်တွယ်

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"အမှား: {e}")
```

### 4. stream အတွက် ပယ်ဖျက် event သုံး

```python
import asyncio

cancel_event = asyncio.Event()

# တန်ဖိုး မြင့် stream_ticks() သုံး
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time က datetime ဖြစ်ပြီးသား!
    if should_stop:
        cancel_event.set()
```

---


**API အဆင့် ပဲ မကြည့်ဘဲ တကယ် လုပ်ဆောင်တဲ့ တန်ဖိုး အပေါ် မူတည်ပြီး ရွေးပါ။**
