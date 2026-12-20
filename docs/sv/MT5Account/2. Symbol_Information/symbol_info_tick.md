# Hämta aktuell tick för symbol

> **Begäran:** hämta aktuella tickdata för en symbol (bid, ask, last, volym, tid).

**API-information:**

* **Low-level API:** `MT5Account.symbol_info_tick(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolInfoTick` (definierad i `mt5-term-api-market-info.proto`)

### RPC

* **Tjänst:** `mt5_term_api.MarketInfo`
* **Metod:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Lågnivåklient (genererad):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämta den senaste tick-ögonblicksbilden för en symbol med bid/ask-priser, volym och tidsstämplar.
* **Varför du behöver det.** Hämta prisdata i realtid för noteringar, spread-beräkning och aktualitetskontroller före handel.
* **När du använder det.** Använd för frågor om en enda tick. För kontinuerliga uppdateringar, använd streaming-metoden `on_symbol_tick()`.

---

## 🎯 Syfte

Använd den för att hämta aktuella marknadsdata:

* Visa live bid/ask-priser i användargränssnittet
* Beräkna aktuell spread
* Kontrollera noteringens aktualitet (tickens ålder)
* Hämta pris för senaste affär och volymer
* Validera marknadsdata innan du lägger en order
* Övervaka tick-tidsstämplar för latens

---

## 📚 Tutorial

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [symbol_info_tick - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Metodsignatur

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Begäranmeddelande:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Svarsmeddelande:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 Indata

| Parameter   | Typ                     | Beskrivning          |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (obligatorisk)    | Symbolnamn           |
| `deadline`    | `datetime` (valfri)             | Deadline för gRPC-anropet (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (valfri) | Händelse för att avbryta operationen |

---

## ⬆️ Utdata

| Field         | Type     | Python Type | Beskrivning                                      |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Tick-tid, Unix-tidsstämpel i broker-serverns tidszon (sekunder)           |
| `time_utc`    | `int64`  | `int`       | `time` uttryckt i UTC (samma tidpunkt)    |
| `bid`         | `double` | `float`     | Aktuellt bästa bid-pris                          |
| `ask`         | `double` | `float`     | Aktuellt bästa ask-pris                          |
| `last`        | `double` | `float`     | Pris för senaste affär (om tillämpligt)          |
| `volume`      | `uint64` | `int`       | Tickvolym (antal ticks)                          |
| `time_msc`    | `int64`  | `int`       | Tick-tid i broker-serverns tidszon (millisekunder)      |
| `time_msc_utc`| `int64`  | `int`       | `time_msc` uttryckt i UTC (samma tidpunkt)|
| `flags`       | `uint32` | `int`       | Bitmask för tick-flaggor (MT5 tick-flaggor)      |
| `volume_real` | `double` | `float`     | Verklig volym (om brokern tillhandahåller den)   |

**Returvärde:** metoden returnerar ett `MrpcMqlTick`-objekt med alla tickdatafält.

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** Inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Standard-timeout:** Om `deadline` är `None` väntar metoden på obestämd tid (eller tills serverns timeout inträffar).
* **Symbolsynkronisering:** Symbolen måste vara vald och synkroniserad för giltiga data. Om bid/ask är noll, anropa `symbol_select()` och `symbol_is_synchronized()` först.
* **Tidsfält:** `time` (sekunder) och `time_msc` (millisekunder) är Unix-tidsstämplar i broker-serverns tidszon. Använd `time_utc` / `time_msc_utc` för samma tidpunkter i UTC.
* **Spread-beräkning:** Spread = `ask - bid`. Mellanpris = `(ask + bid) / 2`.
* **Volymfält:** `volume` är antal ticks (uint64), `volume_real` är den faktiska handlade volymen (double).
* **Flags-fält:** Bitmask som anger tick-egenskaper (bid-ändring, ask-ändring, last-ändring, volymändring).
* **Aktualitetskontroll:** Jämför `time` med aktuell tidsstämpel för att upptäcka inaktuella data.
* **Nollvärden:** Om tickdata är nollor kan symbolen vara osynkroniserad eller inte vald.

---

## 🔗 Användningsexempel

### 1) Hämta aktuellt bid/ask och spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hämta aktuell tick
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Symbol: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  Mellanpris: {(tick.bid + tick.ask) / 2}")
```

### 2) Kontrollera tickens aktualitet

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Hämta tick och kontrollera ålder
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Tickens ålder: {age_seconds} sekunder")

    if age_seconds > 5:
        print("Varning: Tickdata kan vara inaktuella!")
    else:
        print("Tickdata är aktuella")
else:
    print("Ingen tick-tid tillgänglig")
```

### 3) Säkerställ att symbolen är synkroniserad innan du hämtar tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Kontrollera om symbolen är synkroniserad
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Symbolen {symbol} är inte synkroniserad, väljer den...")

    # Välj symbolen
    await account.symbol_select(symbol, True)

    # Vänta på synkronisering
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Synkroniserad: {sync_status.is_synchronized}")

# Hämta nu tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) Visa volyminformation

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hämta tick med volymdata
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Volyminformation:")
print(f"  Tickvolym (antal): {tick.volume}")
print(f"  Verklig volym: {tick.volume_real}")
print(f"  Pris för senaste affär: {tick.last}")
```

### 5) Konvertera tidsstämplar till läsbart format

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Hämta tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Konvertera tidsstämplar
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Tick-tid: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Tick-tid (ms): {time_msc_dt.isoformat()}")
    print(f"Millisekundsprecision: {tick.time_msc_utc % 1000}ms")
```

### 6) Hämta tick med timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Skapa avbrytningshändelse
cancel_event = asyncio.Event()

# Ställ in deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick hämtad: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Timeout eller fel: {e}")
```

### 7) Validera tickdata före handel

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Validera att tickdata är aktuella och giltiga för handel"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Kontrollera att bid/ask inte är noll
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Ogiltiga priser: bid={tick.bid}, ask={tick.ask}")
            return False

        # Kontrollera att spreaden är rimlig (inte noll, inte för bred)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Ogiltig spread: {spread}")
            return False

        # Kontrollera tickens aktualitet (mindre än 10 sekunder gammal)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick för gammal: {age} sekunder")
                return False

        print(f"Tickvalidering godkänd")
        return True

    except Exception as e:
        print(f"Valideringsfel: {e}")
        return False

# Användning
if await validate_tick(account, "EURUSD"):
    print("Redo att lägga order")
else:
    print("Tickvalidering misslyckades, kan inte handla")
```

---

## 📚 Se även

* [symbol_is_synchronized](./symbol_is_synchronized.md) - Kontrollera symbolens synkroniseringsstatus
* [symbol_select](./symbol_select.md) - Välj/avvälj symbol i Market Watch
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - Prenumerera på tick-uppdateringar i realtid
* [symbol_info_double](./symbol_info_double.md) - Hämta symbolens double-egenskaper
