# Huidige tick van een symbool ophalen

> **Verzoek:** de huidige tickgegevens voor een symbool ophalen (bid, ask, last, volume, tijd).

**API-informatie:**

* **Low-level API:** `MT5Account.symbol_info_tick(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definitie:** `SymbolInfoTick` (gedefinieerd in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Low-level client (gegenereerd):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Haal de meest recente tick-momentopname voor een symbool op met bid-/ask-prijzen, volume en tijdstempels.
* **Waarom je het nodig hebt.** Haal realtime prijsgegevens op voor koersen, spread-berekening en actualiteitscontroles vóór het handelen.
* **Wanneer te gebruiken.** Gebruik het voor losse tick-opvragingen. Gebruik voor continue updates de streamingmethode `on_symbol_tick()`.

---

## 🎯 Doel

Gebruik het om actuele marktgegevens op te halen:

* Toon live bid-/ask-prijzen in de UI
* Bereken de huidige spread
* Controleer de actualiteit van de koers (leeftijd van de tick)
* Haal de laatste tradeprijs en volumes op
* Valideer marktgegevens vóór het plaatsen van een order
* Bewaak tick-tijdstempels voor latentie

---

## 📚 Tutorial

Voor een gedetailleerde uitleg regel voor regel met voorbeelden, zie:
**-> [symbol_info_tick - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Methodehandtekening

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Verzoekbericht:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Antwoordbericht:**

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

## 🔽 Invoer

| Parameter   | Type                    | Beschrijving         |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (vereist)         | Symboolnaam          |
| `deadline`    | `datetime` (optioneel)             | Deadline voor de gRPC-aanroep (UTC-datetime) |
| `cancellation_event` | `asyncio.Event` (optioneel) | Gebeurtenis om de operatie te annuleren |

---

## ⬆️ Uitvoer

| Veld          | Type     | Python-type | Beschrijving                                     |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Tick-tijd, Unix-tijdstempel in de tijdzone van de broker-server (seconden)           |
| `time_utc`    | `int64`  | `int`       | `time` uitgedrukt in UTC (hetzelfde moment)    |
| `bid`         | `double` | `float`     | Huidige beste bid-prijs                          |
| `ask`         | `double` | `float`     | Huidige beste ask-prijs                          |
| `last`        | `double` | `float`     | Prijs van de laatste deal (indien van toepassing) |
| `volume`      | `uint64` | `int`       | Tickvolume (aantal ticks)                        |
| `time_msc`    | `int64`  | `int`       | Tick-tijd in de tijdzone van de broker-server (milliseconden)      |
| `time_msc_utc`| `int64`  | `int`       | `time_msc` uitgedrukt in UTC (hetzelfde moment)|
| `flags`       | `uint32` | `int`       | Bitmask van tick-flags (MT5-tick-flags)          |
| `volume_real` | `double` | `float`     | Reëel volume (indien geleverd door de broker)    |

**Retourwaarde:** De methode geeft een `MrpcMqlTick`-object terug met alle tickgegevensvelden.

---

## 🧩 Opmerkingen en tips

* **Automatische herverbinding:** Ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Standaard timeout:** Als `deadline` `None` is, wacht de methode voor onbepaalde tijd (of totdat de server-timeout verstrijkt).
* **Symboolsynchronisatie:** Het symbool moet geselecteerd en gesynchroniseerd zijn voor geldige gegevens. Als bid/ask nul zijn, roep dan eerst `symbol_select()` en `symbol_is_synchronized()` aan.
* **Tijdvelden:** `time` (seconden) en `time_msc` (milliseconden) zijn Unix-tijdstempels in de tijdzone van de broker-server. Gebruik `time_utc` / `time_msc_utc` voor dezelfde momenten in UTC.
* **Spread-berekening:** Spread = `ask - bid`. Middenkoers = `(ask + bid) / 2`.
* **Volumevelden:** `volume` is het aantal ticks (uint64), `volume_real` is het werkelijk verhandelde volume (double).
* **Flags-veld:** Bitmask die de tick-eigenschappen aangeeft (bid-wijziging, ask-wijziging, last-wijziging, volumewijziging).
* **Actualiteitscontrole:** Vergelijk `time` met de huidige tijdstempel om verouderde gegevens te detecteren.
* **Nulwaarden:** Als de tickgegevens nul zijn, is het symbool mogelijk niet gesynchroniseerd of geselecteerd.

---

## 🔗 Gebruiksvoorbeelden

### 1) De huidige bid/ask en spread ophalen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Huidige tick ophalen
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Symbool: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  Midden: {(tick.bid + tick.ask) / 2}")
```

### 2) De actualiteit van de tick controleren

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Tick ophalen en leeftijd controleren
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Leeftijd van de tick: {age_seconds} seconden")

    if age_seconds > 5:
        print("Waarschuwing: Tickgegevens kunnen verouderd zijn!")
    else:
        print("Tickgegevens zijn actueel")
else:
    print("Geen tick-tijd beschikbaar")
```

### 3) Garanderen dat het symbool gesynchroniseerd is vóór het ophalen van de tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Controleren of het symbool gesynchroniseerd is
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Symbool {symbol} niet gesynchroniseerd, wordt geselecteerd...")

    # Symbool selecteren
    await account.symbol_select(symbol, True)

    # Wachten op synchronisatie
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Gesynchroniseerd: {sync_status.is_synchronized}")

# Nu de tick ophalen
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) Volume-informatie weergeven

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Tick met volumegegevens ophalen
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Volume-informatie:")
print(f"  Tickvolume (aantal): {tick.volume}")
print(f"  Reëel volume: {tick.volume_real}")
print(f"  Laatste tradeprijs: {tick.last}")
```

### 5) Tijdstempels converteren naar een leesbaar formaat

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Tick ophalen
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Tijdstempels converteren
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Tick-tijd: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Tick-tijd (ms): {time_msc_dt.isoformat()}")
    print(f"Milliseconden-precisie: {tick.time_msc_utc % 1000}ms")
```

### 6) De tick ophalen met timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Annuleringsgebeurtenis maken
cancel_event = asyncio.Event()

# Deadline instellen
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick opgehaald: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Timeout of fout: {e}")
```

### 7) De tickgegevens valideren vóór het handelen

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Valideert of de tickgegevens actueel en geldig zijn om te handelen"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Controleren of bid/ask niet nul zijn
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Ongeldige prijzen: bid={tick.bid}, ask={tick.ask}")
            return False

        # Controleren of de spread redelijk is (niet nul, niet te breed)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Ongeldige spread: {spread}")
            return False

        # Actualiteit van de tick controleren (minder dan 10 seconden oud)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick te oud: {age} seconden")
                return False

        print(f"Tickvalidatie geslaagd")
        return True

    except Exception as e:
        print(f"Validatiefout: {e}")
        return False

# Gebruik
if await validate_tick(account, "EURUSD"):
    print("Klaar om een order te plaatsen")
else:
    print("Tickvalidatie mislukt, kan niet handelen")
```

---

## 📚 Zie ook

* [symbol_is_synchronized](./symbol_is_synchronized.md) - De synchronisatiestatus van het symbool controleren
* [symbol_select](./symbol_select.md) - Symbool selecteren/deselecteren in Market Watch
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - Abonneren op realtime tick-updates
* [symbol_info_double](./symbol_info_double.md) - Double-eigenschappen van het symbool ophalen
