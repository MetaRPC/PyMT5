# symbol အရောင်းအဝယ် session အချိန် ယူခြင်း

> **တောင်းဆိုမှု:** symbol အတွက် အရောင်းအဝယ် session စချိန် နဲ့ ဆုံးချိန် ယူ။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.symbol_info_session_trade(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **proto သတ်မှတ်ချက်:** `SymbolInfoSessionTrade` (`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.MarketInfo`
* **မက်သဒ်:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** ရက်သတ္တပတ် ရဲ့ သတ်မှတ်နေ့ တစ်နေ့ အတွက် symbol အရောင်းအဝယ် session စချိန် နဲ့ ဆုံးချိန် ယူတယ်။
* **ဘာလို့ လိုသလဲ.** symbol အတွက် order တင်လို့ရတဲ့ အချိန် သိဖို့၊ အရောင်းအဝယ် နာရီ နဲ့ quote နာရီ ကွာခြားချက် နားလည်ဖို့။
* **ဘယ်အချိန် သုံးမလဲ.** အရောင်းအဝယ် လုပ်လို့ရတဲ့ အချိန် စစ်၊ order တင်တဲ့ အချိန် မှန်မမှန် စစ်၊ အလိုအလျောက် အရောင်းအဝယ် အချိန်ဇယား ဆွဲဖို့ သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

အရောင်းအဝယ် session အချိန်ဇယား မေးဖို့ သုံးပါ:

* နေ့တိုင်း အတွက် symbol အရောင်းအဝယ် session နာရီ ယူ
* order တင်လို့ရတဲ့ အချိန် စစ်
* အရောင်းအဝယ် နာရီ နဲ့ quote နာရီ နှိုင်း
* အလိုအလျောက် အရောင်းအဝယ် အချိန်ဇယား ဆွဲ
* session နားချိန် နားလည်
* ဈေးကွက် နာရီ နဲ့ ညှိ

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [symbol_info_session_trade - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_info_session_trade(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionTradeData
```

**တောင်းဆိုမှု စာ:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**ပြန်စာ:**

```protobuf
message SymbolInfoSessionTradeReply {
  oneof response {
    SymbolInfoSessionTradeData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionTradeData {
  google.protobuf.Timestamp from = 1;
  google.protobuf.Timestamp to = 2;
}
```

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| --------------- | ------------------------- | ---------------------------- |
| `symbol` | `str` (လိုအပ်) | symbol အမည် |
| `day_of_week` | `DayOfWeek` (enum) | ရက်သတ္တပတ် နေ့ (SUNDAY, MONDAY စသဖြင့်) |
| `session_index` | `int` (လိုအပ်) | session index (ပင်မ session အတွက် များသောအားဖြင့် 0) |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

---

## ⬆️ ရလဒ်

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| ------- | ----------- | ----------- | --------------------- |
| `from` | `Timestamp` | `Timestamp` | session စချိန် (google.protobuf.Timestamp) |
| `to` | `Timestamp` | `Timestamp` | session ဆုံးချိန် (google.protobuf.Timestamp) |

**ပြန်လာတဲ့ တန်ဖိုး:** မက်သဒ် က `from` နဲ့ `to` Timestamp အကွက် ပါတဲ့ `SymbolInfoSessionTradeData` object ပြန်တယ်။

---

## 🧱 ဆက်စပ် enum (proto က)

> **မှတ်ချက်:** Python ကုဒ် မှာ market_info module က ကိန်းသေ ကို တိုက်ရိုက် သုံးပါ။

### `DayOfWeek`

`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `SUNDAY` | 0 | တနင်္ဂနွေ |
| `MONDAY` | 1 | တနင်္လာ |
| `TUESDAY` | 2 | အင်္ဂါ |
| `WEDNESDAY` | 3 | ဗုဒ္ဓဟူး |
| `THURSDAY` | 4 | ကြာသပတေး |
| `FRIDAY` | 5 | သောကြာ |
| `SATURDAY` | 6 | စနေ |

**Python မှာ သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# တနင်္လာ အရောင်းအဝယ် session ယူ
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"အရောင်းအဝယ် အချိန်: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **ပုံမှန် timeout:** `deadline` က `None` ဆိုရင် မက်သဒ် က အကန့်အသတ် မရှိ စောင့်မယ် (သို့မဟုတ် server timeout အထိ)။
* **Timestamp ပုံစံ:** `from` နဲ့ `to` အကွက် က `seconds` နဲ့ `nanos` attribute ပါတဲ့ `google.protobuf.Timestamp` object။
* **အချိန် ဖတ်ပုံ:** အချိန် က သတ်မှတ်နေ့ ရဲ့ သန်းခေါင် (00:00) ကနေ စက္ကန့် နဲ့ ပြတယ်။
* **session index:** symbol အများစု မှာ ပင်မ session တစ်ခု (index 0) ရှိတယ်။ တချို့ မှာ session အများ (နေ့လည် နားချိန် စသဖြင့်) ရှိနိုင်တယ်။
* **session အများ:** တစ်နေ့ ကို အရောင်းအဝယ် session အများ ရှိရင် session_index တန်ဖိုး မတူတာ (0, 1, 2...) သုံးပါ။
* **အချိန်ဇုန်:** အချိန် က broker server အချိန်ဇုန်၊ UTC မဟုတ်။
* **session မရှိ:** session မရှိရင် မက်သဒ် က အမှား သို့မဟုတ် သုည timestamp ပြန်နိုင်တယ်။
* **အရောင်းအဝယ် နဲ့ quote session:** အရောင်းအဝယ် session (order တင်လို့ရတဲ့ အချိန်) က quote session (ဈေး အပ်ဒိတ် ဖြစ်တဲ့ အချိန်) နဲ့ ကွာနိုင်တယ်။ ဈေးကွက် အချိန်ဇယား အပြည့် နားလည်ဖို့ မက်သဒ် နှစ်ခုလုံး သုံးပါ။

---

## 🔗 ဥပမာ

### 1) တနင်္လာ အရောင်းအဝယ် session ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# တနင်္လာ အရောင်းအဝယ် session ယူ
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"တနင်္လာ အရောင်းအဝယ် session:")
print(f"  မှ: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  အထိ: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) တစ်ပတ်လုံး အရောင်းအဝယ် session ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Sunday",
    market_info_pb2.MONDAY: "Monday",
    market_info_pb2.TUESDAY: "Tuesday",
    market_info_pb2.WEDNESDAY: "Wednesday",
    market_info_pb2.THURSDAY: "Thursday",
    market_info_pb2.FRIDAY: "Friday",
    market_info_pb2.SATURDAY: "Saturday"
}

print("EURUSD အရောင်းအဝယ် session:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_trade(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, 'from').seconds // 3600
        from_mins = (getattr(session, 'from').seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception as e:
        print(f"  {day_name:10s} session မရှိဘူး")
```

### 3) အရောင်းအဝယ် session နဲ့ quote session နှိုင်းခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# အရောင်းအဝယ် session ယူ
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# quote session ယူ
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"XAUUSD တနင်္လာ session:")
print(f"  အရောင်းအဝယ်: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  quote: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  trade session နဲ့ quote session မတူဘူး!")
```

### 4) အခု အရောင်းအဝယ် လုပ်လို့ရမရ စစ်ခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """လက်ရှိ အချိန် မှာ အရောင်းအဝယ် လုပ်ခွင့် ရှိမရှိ စစ်တယ်။"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # datetime မှာ တနင်္လာ=1၊ enum မှာ လည်း တနင်္လာ=1
    if day_of_week == 7:  # တနင်္ဂနွေ
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # သန်းခေါင် ကနေ စက္ကန့် နဲ့ လက်ရှိ အချိန်
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # အရောင်းအဝယ် session ထဲ ရှိမရှိ စစ်
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# သုံးပုံ
if await is_trading_allowed(account, "EURUSD"):
    print("အရောင်းအဝယ် ခွင့်ပြုထားတယ်")
else:
    print("အရောင်းအဝယ် ပိတ်ထားတယ်")
```

### 5) တစ်နေ့ အတွက် session အားလုံး ယူခြင်း (session အများ)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """ပေးထားတဲ့ နေ့ မှာ symbol ရဲ့ trade session အားလုံး ယူတယ်။"""
    sessions = []
    session_index = 0

    while session_index < 10:  # session အများဆုံး 10
        try:
            session = await account.symbol_info_session_trade(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # session မှန်မမှန် စစ်
            if getattr(session, 'from').seconds == 0 and session.to.seconds == 0:
                break

            sessions.append({
                'index': session_index,
                'from': getattr(session, 'from').seconds,
                'to': session.to.seconds
            })
            session_index += 1
        except Exception:
            break

    return sessions

# သုံးပုံ
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"အရောင်းအဝယ် session {len(sessions)} ခု တွေ့တယ်:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) timeout နဲ့ session ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_trade(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"session ယူပြီးပြီ")
except Exception as e:
    print(f"timeout သို့မဟုတ် အမှား: {e}")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [symbol_info_session_quote](./symbol_info_session_quote.md) - quote session အချိန် ယူခြင်း
* [symbol_info_integer](./symbol_info_integer.md) - symbol ကိန်းပြည့် property တခြား ယူခြင်း
* [symbol_info_double](./symbol_info_double.md) - symbol double property ယူခြင်း
