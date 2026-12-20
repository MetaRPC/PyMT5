# symbol quote session အချိန် ယူခြင်း

> **တောင်းဆိုမှု:** symbol အတွက် quote session စချိန် နဲ့ ဆုံးချိန် ယူ။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.symbol_info_session_quote(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **proto သတ်မှတ်ချက်:** `SymbolInfoSessionQuote` (`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.MarketInfo`
* **မက်သဒ်:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** ရက်သတ္တပတ် ရဲ့ သတ်မှတ်နေ့ တစ်နေ့ အတွက် symbol quote session စချိန် နဲ့ ဆုံးချိန် ယူတယ်။
* **ဘာလို့ လိုသလဲ.** symbol အတွက် ဈေးပြ ဘယ်အချိန် ရနိုင်လဲ သိဖို့၊ ဈေးကွက် အချိန် နားလည်ဖို့။
* **ဘယ်အချိန် သုံးမလဲ.** symbol quote ရနိုင်မရ စစ်၊ အလိုအလျောက် အရောင်းအဝယ် အချိန်ဇယား ဆွဲ၊ ဈေးကွက် ဖွင့်ချိန် မှန်မမှန် စစ်ဖို့ သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

quote session အချိန်ဇယား မေးဖို့ သုံးပါ:

* နေ့တိုင်း အတွက် symbol quote session နာရီ ယူ
* ဈေး အပ်ဒိတ် ဘယ်အချိန် ရနိုင်လဲ စစ်
* ဈေးကွက် ဖွင့်/ပိတ် အချိန် မှန်မမှန် စစ်
* quote စောင့်ကြည့်တဲ့ အချိန်ဇယား ဆွဲ
* session နားချိန် နားလည်
* အရောင်းအဝယ် session နဲ့ ညှိ

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [symbol_info_session_quote - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_info_session_quote(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionQuoteData
```

**တောင်းဆိုမှု စာ:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**ပြန်စာ:**

```protobuf
message SymbolInfoSessionQuoteReply {
  oneof response {
    SymbolInfoSessionQuoteData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionQuoteData {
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

**ပြန်လာတဲ့ တန်ဖိုး:** မက်သဒ် က `from` နဲ့ `to` Timestamp အကွက် ပါတဲ့ `SymbolInfoSessionQuoteData` object ပြန်တယ်။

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

# တနင်္လာ quote session ယူ
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"မှ: {getattr(session, 'from').seconds}s, အထိ: {session.to.seconds}s")
```

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **ပုံမှန် timeout:** `deadline` က `None` ဆိုရင် မက်သဒ် က အကန့်အသတ် မရှိ စောင့်မယ် (သို့မဟုတ် server timeout အထိ)။
* **Timestamp ပုံစံ:** `from` နဲ့ `to` အကွက် က `seconds` နဲ့ `nanos` attribute ပါတဲ့ `google.protobuf.Timestamp` object။
* **အချိန် ဖတ်ပုံ:** အချိန် က သတ်မှတ်နေ့ ရဲ့ သန်းခေါင် (00:00) ကနေ စက္ကန့် နဲ့ ပြတယ်။
* **session index:** symbol အများစု မှာ ပင်မ session တစ်ခု (index 0) ရှိတယ်။ တချို့ မှာ session အများ (နေ့လည် နားချိန် စသဖြင့်) ရှိနိုင်တယ်။
* **session အများ:** တစ်နေ့ ကို quote session အများ ရှိရင် session_index တန်ဖိုး မတူတာ (0, 1, 2...) သုံးပါ။
* **အချိန်ဇုန်:** အချိန် က broker server အချိန်ဇုန်၊ UTC မဟုတ်။
* **session မရှိ:** session မရှိရင် မက်သဒ် က အမှား သို့မဟုတ် သုည timestamp ပြန်နိုင်တယ်။

---

## 🔗 ဥပမာ

### 1) တနင်္လာ quote session ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# တနင်္လာ quote session ယူ
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"တနင်္လာ quote session:")
print(f"  မှ: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  အထိ: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) တစ်ပတ်လုံး quote session ယူခြင်း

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

print("EURUSD quote session:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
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

### 3) timestamp ကို ဖတ်လို့ရတဲ့ အချိန် ပြောင်းခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """protobuf Timestamp ကို datetime.time ပြောင်းတယ်။"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# session ယူ
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# အချိန် object ပြောင်း
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"quote session: {from_time} - {to_time}")
# Output: quote session: 00:00:00 - 23:59:59
```

### 4) သတ်မှတ်နေ့ မှာ quote session ရှိမရှိ စစ်ခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """ပေးထားတဲ့ နေ့ မှာ symbol ရဲ့ quote session ရှိမရှိ စစ်တယ်။"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # session အချိန် မှန်မမှန် စစ် (သုည မဟုတ်)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# သုံးပုံ
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("စနေနေ့ မှာ EURUSD quote ရှိတယ်")
else:
    print("စနေနေ့ မှာ EURUSD quote မရှိဘူး")
```

### 5) timeout နဲ့ session ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_quote(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"session ယူပြီးပြီ")
except Exception as e:
    print(f"timeout သို့မဟုတ် အမှား: {e}")
```

### 6) session အများ စစ်ခြင်း (နေ့လည် နားချိန်)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """ပေးထားတဲ့ နေ့ မှာ symbol ရဲ့ quote session အားလုံး ယူတယ်။"""
    sessions = []
    session_index = 0

    while session_index < 10:  # session အများဆုံး 10
        try:
            session = await account.symbol_info_session_quote(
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
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"quote session {len(sessions)} ခု တွေ့တယ်:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [symbol_info_session_trade](./symbol_info_session_trade.md) - အရောင်းအဝယ် session အချိန် ယူခြင်း
* [symbol_info_integer](./symbol_info_integer.md) - symbol ကိန်းပြည့် property တခြား ယူခြင်း
* [symbol_info_double](./symbol_info_double.md) - symbol double property ယူခြင်း
