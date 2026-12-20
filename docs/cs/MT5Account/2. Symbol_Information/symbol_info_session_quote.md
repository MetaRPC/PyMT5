# Získání časů quote session symbolu

> **Požadavek:** získejte časy začátku a konce quote session pro symbol.

**Informace o API:**

* **Nízkoúrovňové API:** `MT5Account.symbol_info_session_quote(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.MarketInfo`
* **Definice proto:** `SymbolInfoSessionQuote` (definováno v `mt5-term-api-market-info.proto`)

### RPC

* **Služba:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **Nízkoúrovňový klient (vygenerovaný):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 Jen to podstatné

* **Co to je.** Získání časů začátku a konce quote session pro symbol v konkrétní den v týdnu.
* **Proč to potřebujete.** Vědět, kdy můžete přijímat cenové kotace pro symboly, pochopení tržních hodin.
* **Kdy to použít.** Použijte ke kontrole dostupnosti kotací symbolu, plánování automatizovaných obchodních rozvrhů, ověření časů otevření trhu.

---

## 🎯 Účel

Použijte to k dotazování na rozvrhy quote session:

* Získání hodin quote session symbolu pro každý den
* Kontrola, kdy jsou dostupné aktualizace cen
* Ověření časů otevření/zavření trhu
* Plánování rozvrhů sledování kotací
* Pochopení přestávek v session
* Koordinace s obchodními sessionami

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**-> [symbol_info_session_quote - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## Signatura metody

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

**Zpráva požadavku:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Zpráva odpovědi:**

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

## 🔽 Vstup

| Parametr        | Typ                       | Popis                        |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (povinné)           | Název symbolu                |
| `day_of_week`   | `DayOfWeek` (enum)        | Den v týdnu (SUNDAY, MONDAY atd.) |
| `session_index` | `int` (povinné)           | Index session (obvykle 0 pro hlavní session) |
| `deadline`    | `datetime` (volitelné)     | Deadline pro volání gRPC (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (volitelné) | Událost pro zrušení operace |

---

## ⬆️ Výstup

| Pole    | Typ         | Python Type | Popis                 |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | Čas začátku session (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | Čas konce session (google.protobuf.Timestamp)   |

**Návratová hodnota:** Metoda vrací objekt `SymbolInfoSessionQuoteData` s poli `from` a `to` typu Timestamp.

---

## 🧱 Související enumy (z proto)

> **Poznámka:** V Python kódu použijte konstanty přímo z modulu market_info.

### `DayOfWeek`

Definováno v `mt5-term-api-market-info.proto`.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `SUNDAY` | 0 | Neděle |
| `MONDAY` | 1 | Pondělí |
| `TUESDAY` | 2 | Úterý |
| `WEDNESDAY` | 3 | Středa |
| `THURSDAY` | 4 | Čtvrtek |
| `FRIDAY` | 5 | Pátek |
| `SATURDAY` | 6 | Sobota |

**Použití v Pythonu:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Získání pondělní quote session
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"From: {getattr(session, 'from').seconds}s, To: {session.to.seconds}s")
```

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Vestavěná ochrana proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Výchozí timeout:** Pokud je `deadline` `None`, bude metoda čekat neomezeně dlouho (nebo do vypršení timeout serveru).
* **Formát Timestamp:** Pole `from` a `to` jsou objekty `google.protobuf.Timestamp` s atributy `seconds` a `nanos`.
* **Interpretace času:** Časy představují sekundy od půlnoci (00:00) pro zadaný den.
* **Index session:** Většina symbolů má jednu hlavní session (index 0). Některé mohou mít více sessionů (polední přestávky atd.).
* **Více sessionů:** Pokud má symbol více quote sessionů denně, použijte různé hodnoty session_index (0, 1, 2...).
* **Časové pásmo:** Časy jsou v časovém pásmu serveru brokera, nikoliv UTC.
* **Žádná session:** Pokud session neexistuje, může metoda vrátit chybu nebo nulové timestampy.

---

## 🔗 Příklady použití

### 1) Získání pondělní quote session

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Získání pondělní quote session
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Pondělní quote session:")
print(f"  From: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  To: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Získání všech týdenních quote sessionů

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Neděle",
    market_info_pb2.MONDAY: "Pondělí",
    market_info_pb2.TUESDAY: "Úterý",
    market_info_pb2.WEDNESDAY: "Středa",
    market_info_pb2.THURSDAY: "Čtvrtek",
    market_info_pb2.FRIDAY: "Pátek",
    market_info_pb2.SATURDAY: "Sobota"
}

print("Quote sessiony EURUSD:")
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
        print(f"  {day_name:10s} Žádná session")
```

### 3) Převod timestampu na čitelný čas

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """Převede protobuf Timestamp na datetime.time"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# Získání session
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Převod na objekty time
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"Quote session: {from_time} - {to_time}")
# Výstup: Quote session: 00:00:00 - 23:59:59
```

### 4) Kontrola, zda má symbol quote session v konkrétní den

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """Zkontroluje, zda má symbol quote session v zadaný den"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Kontrola, zda má session platné časy (nenulové)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# Použití
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD má kotace v sobotu")
else:
    print("EURUSD NEMÁ kotace v sobotu")
```

### 5) Získání session s timeoutem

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
    print(f"Session úspěšně získána")
except Exception as e:
    print(f"Timeout nebo chyba: {e}")
```

### 6) Kontrola více sessionů (polední přestávky)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """Získá všechny quote sessiony pro symbol v konkrétní den"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Max 10 sessionů
        try:
            session = await account.symbol_info_session_quote(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Kontrola, zda je session platná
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

# Použití
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Nalezeno {len(sessions)} quote session(ů):")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 Viz také

* [symbol_info_session_trade](./symbol_info_session_trade.md) - Získání časů trade session
* [symbol_info_integer](./symbol_info_integer.md) - Získání dalších celočíselných vlastností symbolu
* [symbol_info_double](./symbol_info_double.md) - Získání vlastností symbolu typu double
