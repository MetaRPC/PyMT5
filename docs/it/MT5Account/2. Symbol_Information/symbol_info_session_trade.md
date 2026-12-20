# Ottenere gli orari delle sessioni di trading del simbolo

> **Richiesta:** recupera gli orari di inizio e fine della sessione di trading per il simbolo.

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.symbol_info_session_trade(...)` (definita in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.MarketInfo`
* **Definizione Proto:** `SymbolInfoSessionTrade` (definita in `mt5-term-api-market-info.proto`)

### RPC

* **Servizio:** `mt5_term_api.MarketInfo`
* **Metodo:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **Client di basso livello (generato):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Cos'è.** Recupera gli orari di inizio e fine della sessione di trading per un simbolo in un giorno specifico della settimana.
* **Perché ti serve.** Sapere quando puoi piazzare operazioni per i simboli, comprendere la differenza tra orari di trading e orari di quotazione.
* **Quando usarlo.** Usalo per controllare quando il trading è consentito, validare gli orari di invio degli ordini, pianificare le pianificazioni di trading automatizzato.

---

## 🎯 Scopo

Usalo per interrogare gli orari delle sessioni di trading:

* Ottieni gli orari delle sessioni di trading del simbolo per ogni giorno
* Controlla quando è consentito piazzare ordini
* Valida gli orari di trading rispetto agli orari di quotazione
* Pianifica le pianificazioni di trading automatizzato
* Comprendi le pause tra le sessioni
* Coordina con gli orari di mercato

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [symbol_info_session_trade - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## Firma del metodo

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

**Messaggio di richiesta:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Messaggio di risposta:**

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

**Valore restituito:** Il metodo restituisce un oggetto `SymbolInfoSessionTradeData` con i campi `from` e `to` di tipo Timestamp.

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

# Ottieni la sessione di trading del lunedì
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Orario di trading: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 Note e consigli

* **Riconnessione automatica:** Protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Timeout predefinito:** Se `deadline` è `None`, il metodo attenderà indefinitamente (o fino al timeout del server).
* **Formato Timestamp:** I campi `from` e `to` sono oggetti `google.protobuf.Timestamp` con gli attributi `seconds` e `nanos`.
* **Interpretazione dell'orario:** Gli orari rappresentano i secondi trascorsi dalla mezzanotte (00:00) per il giorno specificato.
* **Indice di sessione:** La maggior parte dei simboli ha una sessione principale (indice 0). Alcuni possono avere più sessioni (pause pranzo, ecc.).
* **Sessioni multiple:** Se un simbolo ha più sessioni di trading al giorno, usa diversi valori di session_index (0, 1, 2...).
* **Fuso orario:** Gli orari sono nel fuso orario del server del broker, non in UTC.
* **Nessuna sessione:** Se una sessione non esiste, il metodo può restituire un errore o marche temporali a zero.
* **Sessioni di trading vs di quotazione:** Le sessioni di trading (quando è possibile piazzare ordini) possono differire dalle sessioni di quotazione (quando i prezzi si aggiornano). Usa entrambi i metodi per comprendere l'intero orario di mercato.

---

## 🔗 Esempi di utilizzo

### 1) Ottenere la sessione di trading del lunedì

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ottieni la sessione di trading del lunedì
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Sessione di trading del lunedì:")
print(f"  Da: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  A: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Ottenere tutte le sessioni di trading della settimana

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

print("Sessioni di trading di EURUSD:")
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
        print(f"  {day_name:10s} Nessuna sessione")
```

### 3) Confrontare le sessioni di trading e di quotazione

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ottieni la sessione di trading
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Ottieni la sessione di quotazione
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Sessioni del lunedì per XAUUSD:")
print(f"  Trading: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  Quotazione: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  Le sessioni di trading e di quotazione sono diverse!")
```

### 4) Controllare se il trading è consentito ora

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """Controlla se il trading è consentito all'ora corrente"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # Monday=1 in datetime, Monday=1 nell'enum
    if day_of_week == 7:  # Domenica
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Ora corrente in secondi dalla mezzanotte
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # Controlla se è all'interno della sessione di trading
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# Uso
if await is_trading_allowed(account, "EURUSD"):
    print("Il trading è CONSENTITO")
else:
    print("Il trading è CHIUSO")
```

### 5) Ottenere tutte le sessioni di un giorno (sessioni multiple)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """Ottiene tutte le sessioni di trading per un simbolo in un giorno specifico"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Massimo 10 sessioni
        try:
            session = await account.symbol_info_session_trade(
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
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Trovate {len(sessions)} sessioni di trading:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Sessione {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) Ottenere una sessione con un timeout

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
    print(f"Sessione recuperata correttamente")
except Exception as e:
    print(f"Timeout o errore: {e}")
```

---

## 📚 Vedi anche

* [symbol_info_session_quote](./symbol_info_session_quote.md) - Ottieni gli orari delle sessioni di quotazione
* [symbol_info_integer](./symbol_info_integer.md) - Ottieni altre proprietà integer del simbolo
* [symbol_info_double](./symbol_info_double.md) - Ottieni proprietà double del simbolo
