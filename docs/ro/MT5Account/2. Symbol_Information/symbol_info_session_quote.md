# Programul sesiunilor de cotare

> Citește orele de început și de sfârșit ale unei sesiuni de cotare pentru un instrument.

**Date despre API:**

* **API de nivel jos:** `MT5Account.symbol_info_session_quote(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.MarketInfo`
* **Definiție Protobuf:** `SymbolInfoSessionQuote` (definit în `mt5-term-api-market-info.proto`)

### RPC

* **Serviciu:** `mt5_term_api.MarketInfo`
* **Metodă:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **Client generat de nivel jos:** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Citește intervalul unei sesiuni de cotare pentru ziua aleasă.
* **De ce e utilă.** Afli când brokerul publică actualizări de preț pentru instrument.
* **Când o folosești.** Verifică disponibilitatea cotațiilor înainte de a porni monitorizarea automată.

---

## 🎯 Scop

Folosește metoda pentru a consulta programul sesiunilor de cotare:

* citește orele de cotare pentru fiecare zi;
* verifică când sunt publicate actualizări de preț;
* confirmă orele de deschidere și închidere;
* planifică monitorizarea cotațiilor;
* identifică pauzele dintre sesiuni;
* corelează programul cu sesiunile de tranzacționare.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**-> [symbol_info_session_quote— cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## Semnătura metodei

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

**Mesajul cererii:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Mesajul răspunsului:**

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

## 🔽 Parametri

| Parametru       | Tip                       | Descriere                  |
| --------------- | ------------------------- | ---------------------------- |
| `symbol` | `str` (obligatoriu) | Numele instrumentului |
| `day_of_week` | `DayOfWeek` (enumerare) | Ziua săptămânii (SUNDAY, MONDAY etc.) |
| `session_index` | `int` (obligatoriu) | Indexul sesiunii, de obicei 0 pentru sesiunea principală |
| `deadline`    | `datetime` (opțional)     | Termen-limită pentru apelul gRPC (dată și oră în UTC) |
| `cancellation_event` | `asyncio.Event` (opțional) | Eveniment pentru anularea operațiunii |

---

## ⬆️ Rezultat

| Câmp    | Tip         | Tip în Python | Descriere           |
| ------- | ----------- | ----------- | --------------------- |
| `from` | `Timestamp` | `Timestamp` | Ora de început a sesiunii (`google.protobuf.Timestamp`) |
| `to` | `Timestamp` | `Timestamp` | Ora de sfârșit a sesiunii (`google.protobuf.Timestamp`) |

**Valoare returnată:** Metoda returnează un obiect `SymbolInfoSessionQuoteData` cu câmpurile `from` și `to`, ambele de tip `Timestamp`.

---

## 🧱 Enumerări din definițiile Protobuf

> În Python, folosește constantele din modulul Protobuf pentru informații de piață.

### `DayOfWeek`

Definiție în `mt5-term-api-market-info.proto`.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `SUNDAY` | 0 | Duminică |
| `MONDAY` | 1 | Luni |
| `TUESDAY` | 2 | Marți |
| `WEDNESDAY` | 3 | Miercuri |
| `THURSDAY` | 4 | Joi |
| `FRIDAY` | 5 | Vineri |
| `SATURDAY` | 6 | Sâmbătă |

**Utilizare în Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Citește sesiunea de cotare de luni
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Program: {getattr(session, 'from').seconds} s – {session.to.seconds} s")
```

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` poate restabili conexiunea după erori gRPC temporare.
* **Limită de timp:** Dacă `deadline` este `None`, apelul poate aștepta până la limita impusă de server, dacă există.
* **Tipul câmpurilor:** `from` și `to` sunt obiecte `google.protobuf.Timestamp` cu atributele `seconds` și `nanos`.
* **Interpretare:** Orele sunt exprimate în secunde de la miezul nopții (00:00) din ziua specificată.
* **Index:** Sesiunea principală are de obicei indexul 0. Unele instrumente au mai multe sesiuni în aceeași zi.
* **Mai multe sesiuni:** Folosește câte un `session_index` pentru fiecare sesiune din zi (0, 1, 2 etc.).
* **Fus orar:** Orele urmează fusul serverului brokerului.
* **Sesiune indisponibilă:** Un index fără sesiune poate produce o eroare sau marcaje de timp cu valoarea zero.

---

## 🔗 Exemple de utilizare

### 1) Citește sesiunea de cotare de luni

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Citește sesiunea de cotare de luni
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Sesiunea de cotare de luni:")
print(f"  Început: {getattr(session, 'from').seconds} s ({getattr(session, 'from').seconds // 3600} h {(getattr(session, 'from').seconds % 3600) // 60} min)")
print(f"  Sfârșit: {session.to.seconds} s ({session.to.seconds // 3600} h {(session.to.seconds % 3600) // 60} min)")
```

### 2) Citește programul de cotare pe toată săptămâna

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Duminică",
    market_info_pb2.MONDAY: "Luni",
    market_info_pb2.TUESDAY: "Marți",
    market_info_pb2.WEDNESDAY: "Miercuri",
    market_info_pb2.THURSDAY: "Joi",
    market_info_pb2.FRIDAY: "Vineri",
    market_info_pb2.SATURDAY: "Sâmbătă"
}

print("Sesiuni de cotare pentru EURUSD:")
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
        print(f"  {day_name:10s} Fără sesiune")
```

### 3) Convertește marcajul temporal într-o oră lizibilă

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """Convertește un Timestamp Protobuf într-un obiect datetime.time."""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# Citește sesiunea
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Convertește marcajele în obiecte de tip oră
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"Sesiune de cotare: {from_time} – {to_time}")
# Rezultat: Sesiune de cotare: 00:00:00 – 23:59:59
```

### 4) Verifică dacă instrumentul are o sesiune de cotare în ziua aleasă

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """Verifică dacă există o sesiune de cotare în ziua specificată."""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Verifică dacă orele descriu o sesiune validă
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# Exemplu de utilizare
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD are cotații sâmbăta")
else:
    print("EURUSD nu are cotații sâmbăta")
```

### 5) Citește sesiunea cu termen-limită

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
    print(f"Programul sesiunii a fost citit")
except Exception as e:
    print(f"Termen-limită depășit sau eroare: {e}")
```

### 6) Verifică dacă ziua are mai multe sesiuni

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """Citește toate sesiunile de cotare ale instrumentului pentru ziua aleasă."""
    sessions = []
    session_index = 0

    while session_index < 10:  # Cel mult 10 sesiuni
        try:
            session = await account.symbol_info_session_quote(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Verifică dacă sesiunea există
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

# Exemplu de utilizare
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Număr de sesiuni de cotare găsite: {len(sessions)}")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Sesiunea {s['index']}: {from_h:02d}:{from_m:02d} – {to_h:02d}:{to_m:02d}")
```

---

## 📚 Vezi și

* [symbol_info_session_trade](./symbol_info_session_trade.md) — citește programul de tranzacționare.
* [symbol_info_integer](./symbol_info_integer.md) — citește proprietățile întregi ale instrumentului.
* [symbol_info_double](./symbol_info_double.md) — citește proprietăți de tip `double`.
