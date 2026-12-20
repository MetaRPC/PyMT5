# Ottenere gli orari delle sessioni di quotazione del simbolo

> **Richiesta:** recupera gli orari di inizio e fine della sessione di quotazione per il simbolo.

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.symbol_info_session_quote(...)` (definita in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.MarketInfo`
* **Definizione Proto:** `SymbolInfoSessionQuote` (definita in `mt5-term-api-market-info.proto`)

### RPC

* **Servizio:** `mt5_term_api.MarketInfo`
* **Metodo:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **Client di basso livello (generato):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Cos'è.** Recupera gli orari di inizio e fine della sessione di quotazione per un simbolo in un giorno specifico della settimana.
* **Perché ti serve.** Sapere quando puoi ricevere le quotazioni dei prezzi per i simboli, comprendere gli orari di mercato.
* **Quando usarlo.** Usalo per controllare la disponibilità delle quotazioni di un simbolo, pianificare le pianificazioni di trading automatizzato, validare gli orari di apertura del mercato.

---

## 🎯 Scopo

Usalo per interrogare gli orari delle sessioni di quotazione:

* Ottieni gli orari delle sessioni di quotazione del simbolo per ogni giorno
* Controlla quando sono disponibili gli aggiornamenti dei prezzi
* Valida gli orari di apertura/chiusura del mercato
* Pianifica le pianificazioni di monitoraggio delle quotazioni
* Comprendi le pause tra le sessioni
* Coordina con le sessioni di trading

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [symbol_info_session_quote - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## Firma del metodo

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

**Messaggio di richiesta:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Messaggio di risposta:**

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

## 🔽 Input

| Parametro       | Tipo                      | Descrizione                  |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (obbligatorio)      | Nome del simbolo             |
| `day_of_week`   | `DayOfWeek` (enum)        | Giorno della settimana (SUNDAY, MONDAY, ecc.) |
| `session_index` | `int` (obbligatorio)      | Indice della sessione (di solito 0 per la sessione principale) |
| `deadline`    | `datetime` (opzionale)     | Scadenza per la chiamata gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (opzionale) | Evento per annullare l'operazione |

---

## ⬆️ Output

| Campo   | Tipo        | Tipo Python | Descrizione           |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | Orario di inizio della sessione (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | Orario di fine della sessione (google.protobuf.Timestamp)   |

**Valore restituito:** Il metodo restituisce un oggetto `SymbolInfoSessionQuoteData` con i campi `from` e `to` di tipo Timestamp.

---

## 🧱 Enum correlati (da proto)

> **Nota:** nel codice Python, usa le costanti direttamente dal modulo market_info.

### `DayOfWeek`

Definito in `mt5-term-api-market-info.proto`.

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `SUNDAY` | 0 | Domenica |
| `MONDAY` | 1 | Lunedì |
| `TUESDAY` | 2 | Martedì |
| `WEDNESDAY` | 3 | Mercoledì |
| `THURSDAY` | 4 | Giovedì |
| `FRIDAY` | 5 | Venerdì |
| `SATURDAY` | 6 | Sabato |

**Uso in Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ottieni la sessione di quotazione del lunedì
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"From: {getattr(session, 'from').seconds}s, To: {session.to.seconds}s")
```

---

## 🧩 Note e consigli

* **Riconnessione automatica:** Protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Timeout predefinito:** Se `deadline` è `None`, il metodo attenderà indefinitamente (o fino al timeout del server).
* **Formato Timestamp:** I campi `from` e `to` sono oggetti `google.protobuf.Timestamp` con gli attributi `seconds` e `nanos`.
* **Interpretazione dell'orario:** Gli orari rappresentano i secondi trascorsi dalla mezzanotte (00:00) per il giorno specificato.
* **Indice di sessione:** La maggior parte dei simboli ha una sessione principale (indice 0). Alcuni possono avere più sessioni (pause pranzo, ecc.).
* **Sessioni multiple:** Se un simbolo ha più sessioni di quotazione al giorno, usa diversi valori di session_index (0, 1, 2...).
* **Fuso orario:** Gli orari sono nel fuso orario del server del broker, non in UTC.
* **Nessuna sessione:** Se una sessione non esiste, il metodo può restituire un errore o marche temporali a zero.

---

## 🔗 Esempi di utilizzo

### 1) Ottenere la sessione di quotazione del lunedì

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ottieni la sessione di quotazione del lunedì
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Sessione di quotazione del lunedì:")
print(f"  From: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  To: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Ottenere tutte le sessioni di quotazione della settimana

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Domenica",
    market_info_pb2.MONDAY: "Lunedì",
    market_info_pb2.TUESDAY: "Martedì",
    market_info_pb2.WEDNESDAY: "Mercoledì",
    market_info_pb2.THURSDAY: "Giovedì",
    market_info_pb2.FRIDAY: "Venerdì",
    market_info_pb2.SATURDAY: "Sabato"
}

print("Sessioni di quotazione di EURUSD:")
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
        print(f"  {day_name:10s} Nessuna sessione")
```

### 3) Convertire il timestamp in un orario leggibile

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """Converte un Timestamp protobuf in datetime.time"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# Ottieni la sessione
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Converti in oggetti time
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"Quote session: {from_time} - {to_time}")
# Output: Quote session: 00:00:00 - 23:59:59
```

### 4) Controllare se un simbolo ha una sessione di quotazione in un giorno specifico

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """Controlla se il simbolo ha una sessione di quotazione nel giorno specificato"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Controlla se la sessione ha orari validi (non zero)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# Uso
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD ha quotazioni il sabato")
else:
    print("EURUSD NON ha quotazioni il sabato")
```

### 5) Ottenere una sessione con un timeout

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
    print(f"Sessione recuperata correttamente")
except Exception as e:
    print(f"Timeout o errore: {e}")
```

### 6) Controllare la presenza di più sessioni (pause pranzo)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """Ottiene tutte le sessioni di quotazione per un simbolo in un giorno specifico"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Massimo 10 sessioni
        try:
            session = await account.symbol_info_session_quote(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Controlla se la sessione è valida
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

# Uso
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Trovate {len(sessions)} sessioni di quotazione:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 Vedi anche

* [symbol_info_session_trade](./symbol_info_session_trade.md) - Ottieni gli orari delle sessioni di trading
* [symbol_info_integer](./symbol_info_integer.md) - Ottieni altre proprietà integer del simbolo
* [symbol_info_double](./symbol_info_double.md) - Ottieni proprietà double del simbolo
