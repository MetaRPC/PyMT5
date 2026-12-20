# យកម៉ោង Session ជួញដូររបស់ Symbol

> **សំណើ៖** យកម៉ោងចាប់ផ្តើម និងបញ្ចប់នៃ session ជួញដូរសម្រាប់ symbol។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.symbol_info_session_trade(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.MarketInfo`
* **និយមន័យ proto៖** `SymbolInfoSessionTrade` (កំណត់ក្នុង `mt5-term-api-market-info.proto`)

### RPC

* **សេវា៖** `mt5_term_api.MarketInfo`
* **វិធី៖** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **client កម្រិតទាប (បង្កើតស្វ័យប្រវត្តិ)៖** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 ចំណុចសំខាន់

* **វាជាអ្វី។** យកម៉ោងចាប់ផ្តើម និងបញ្ចប់នៃ session ជួញដូរសម្រាប់ symbol នៅថ្ងៃជាក់លាក់ក្នុងសប្តាហ៍។
* **ហេតុអ្វីត្រូវការ។** ដឹងពេលណាអ្នកដាក់ការជួញដូរបានសម្រាប់ symbol ហើយយល់ម៉ោងជួញដូរ ប្រៀបនឹងម៉ោងតម្លៃ។
* **ពេលណាគួរប្រើ។** ប្រើដើម្បីពិនិត្យពេលណាជួញដូរបាន ផ្ទៀងម៉ោងដាក់ order និងរៀបកាលវិភាគជួញដូរស្វ័យប្រវត្តិ។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បីសួរកាលវិភាគ session ជួញដូរ៖

* យកម៉ោង session ជួញដូររបស់ symbol សម្រាប់ថ្ងៃនីមួយៗ
* ពិនិត្យពេលណាការដាក់ order ត្រូវបានអនុញ្ញាត
* ផ្ទៀងម៉ោងជួញដូរ ប្រៀបនឹងម៉ោងតម្លៃ
* រៀបកាលវិភាគជួញដូរស្វ័យប្រវត្តិ
* យល់ចន្លោះសម្រាក session
* សម្របជាមួយម៉ោងទីផ្សារ

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**-> [symbol_info_session_trade - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## ហត្ថលេខាវិធី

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

**សារស្នើ៖**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**សារឆ្លើយ៖**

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

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| --------------- | ------------------------- | ---------------------------- |
| `symbol` | `str` (ចាំបាច់) | ឈ្មោះ symbol |
| `day_of_week` | `DayOfWeek` (enum) | ថ្ងៃក្នុងសប្តាហ៍ (SUNDAY, MONDAY ។ល។) |
| `session_index` | `int` (ចាំបាច់) | index របស់ session (ជាធម្មតា 0 សម្រាប់ session មេ) |
| `deadline` | `datetime` (ស្រេចចិត្ត) | deadline សម្រាប់ការហៅ gRPC (datetime តាម UTC) |
| `cancellation_event` | `asyncio.Event` (ស្រេចចិត្ត) | event សម្រាប់បោះបង់ប្រតិបត្តិការ |

---

## ⬆️ លទ្ធផល

| វាល | ប្រភេទ | ប្រភេទ Python | ការពិពណ៌នា |
| ------- | ----------- | ----------- | --------------------- |
| `from` | `Timestamp` | `Timestamp` | ម៉ោងចាប់ផ្តើម session (google.protobuf.Timestamp) |
| `to` | `Timestamp` | `Timestamp` | ម៉ោងបញ្ចប់ session (google.protobuf.Timestamp) |

**តម្លៃត្រឡប់៖** វិធីនេះត្រឡប់ object `SymbolInfoSessionTradeData` ជាមួយវាល Timestamp `from` និង `to`។

---

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

> **កំណត់សម្គាល់៖** ក្នុងកូដ Python ប្រើថេរផ្ទាល់ពីម៉ូឌុល market_info។

### `DayOfWeek`

កំណត់ក្នុង `mt5-term-api-market-info.proto`។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `SUNDAY` | 0 | ថ្ងៃអាទិត្យ |
| `MONDAY` | 1 | ថ្ងៃចន្ទ |
| `TUESDAY` | 2 | ថ្ងៃអង្គារ |
| `WEDNESDAY` | 3 | ថ្ងៃពុធ |
| `THURSDAY` | 4 | ថ្ងៃព្រហស្បតិ៍ |
| `FRIDAY` | 5 | ថ្ងៃសុក្រ |
| `SATURDAY` | 6 | ថ្ងៃសៅរ៍ |

**របៀបប្រើក្នុង Python៖**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get Monday trading session
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Trading hours: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** ការពារកំហុស gRPC បណ្តោះអាសន្ន ហើយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **timeout លំនាំដើម៖** បើ `deadline` ជា `None` វិធីនេះរង់ចាំមិនកំណត់ (ឬរហូតដល់ server timeout)។
* **ទម្រង់ Timestamp៖** វាល `from` និង `to` ជា object `google.protobuf.Timestamp` មាន attribute `seconds` និង `nanos`។
* **ការអានម៉ោង៖** ម៉ោងគឺជាវិនាទីពីអធ្រាត្រ (00:00) សម្រាប់ថ្ងៃដែលបញ្ជាក់។
* **index session៖** symbol ភាគច្រើនមាន session មេមួយ (index 0)។ ខ្លះមាន session ច្រើន (សម្រាកថ្ងៃត្រង់ ។ល។)។
* **session ច្រើន៖** បើ symbol មាន session ជួញដូរច្រើនក្នុងមួយថ្ងៃ ប្រើ `session_index` ផ្សេងគ្នា (0, 1, 2...)។
* **ល្វែងម៉ោង៖** ម៉ោងតាមល្វែងម៉ោង server របស់ broker មិនមែន UTC។
* **គ្មាន session៖** បើ session មិនមាន វិធីនេះអាចត្រឡប់កំហុស ឬ timestamp សូន្យ។
* **session ជួញដូរ និង session តម្លៃ៖** session ជួញដូរ (ពេលដាក់ order បាន) អាចខុសពី session តម្លៃ (ពេលតម្លៃបន្ទាន់សម័យ)។ ប្រើវិធីទាំងពីរ ដើម្បីយល់កាលវិភាគទីផ្សារពេញ។

---

## 🔗 ឧទាហរណ៍

### 1) យក session ជួញដូរថ្ងៃចន្ទ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get Monday trade session
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Monday Trade Session:")
print(f"  From: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  To: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) យក session ជួញដូរពេញសប្តាហ៍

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

print("EURUSD Trade Sessions:")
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
        print(f"  {day_name:10s} No session")
```

### 3) ប្រៀប session ជួញដូរ និង session តម្លៃ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get trade session
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Get quote session
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"XAUUSD Monday Sessions:")
print(f"  Trade: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  Quote: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  Trade and quote sessions differ!")
```

### 4) ពិនិត្យថាជួញដូរបានឥឡូវ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """Check if trading is allowed at current time"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # Monday=1 in datetime, Monday=1 in enum
    if day_of_week == 7:  # Sunday
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Current time in seconds from midnight
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # Check if within trading session
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# Usage
if await is_trading_allowed(account, "EURUSD"):
    print("Trading is ALLOWED")
else:
    print("Trading is CLOSED")
```

### 5) យក session ទាំងអស់ក្នុងមួយថ្ងៃ (session ច្រើន)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """Get all trade sessions for a symbol on a specific day"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Max 10 sessions
        try:
            session = await account.symbol_info_session_trade(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Check if session is valid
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

# Usage
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Found {len(sessions)} trade session(s):")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) យក session ជាមួយ timeout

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
    print(f"Session retrieved successfully")
except Exception as e:
    print(f"Timeout or error: {e}")
```

---

## 📚 មើលផងដែរ

* [symbol_info_session_quote](./symbol_info_session_quote.md) - យកម៉ោង session តម្លៃ
* [symbol_info_integer](./symbol_info_integer.md) - យកលក្ខណៈ integer ផ្សេងទៀតរបស់ symbol
* [symbol_info_double](./symbol_info_double.md) - យកលក្ខណៈ double របស់ symbol
