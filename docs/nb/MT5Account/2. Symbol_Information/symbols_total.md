# Hente totalt antall symboler

> **Forespørsel:** totalt antall tilgjengelige symboler på handelsplattformen.

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.symbols_total(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.MarketInfo`
* **Proto-definisjon:** `SymbolsTotal` (definert i `mt5-term-api-market-info.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Lavnivåklient (generert):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent totalt antall symboler som er tilgjengelige på plattformen.
* **Hvorfor du trenger det.** Sjekk hvor mange symboler som er tilgjengelige, enten alle symboler eller bare Market Watch-symboler.
* **Når du bruker den.** Bruk den for rask telling av symboler. For å iterere symboler bør du bruke `symbol_params_many()` (ett kall) i stedet for flere `symbol_name()`-kall.

---

## 🎯 Formål

Bruk den til å hente antall symboler:

* Sjekk totalt antall symboler på plattformen
* Tell symboler i Market Watch
* Valider at symboler er tilgjengelige
* Rask sjekk før du itererer symboler
* Overvåk endringer i symbollisten

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [symbols_total - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbols_total_HOW.md)**

---

## Metodesignatur

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Forespørselsmelding:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Svarsmelding:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**Parameterkartlegging:**
- Python-parameteren `selected_only` kartlegges til protobuf-feltet `mode`

---

## 🔽 Inndata

| Parameter     | Type                    | Beskrivelse                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (påkrevd)      | True = tell bare Market Watch-symboler, False = tell alle |
| `deadline`    | `datetime` (valgfri)    | Deadline for gRPC-kallet (UTC datetime)                 |
| `cancellation_event` | `asyncio.Event` (valgfri) | Hendelse for å avbryte operasjonen                    |

**Bruk:**

```python
from datetime import datetime, timedelta

# Tell alle symboler
data = await account.symbols_total(selected_only=False)

# Tell bare Market Watch-symboler
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ Utdata - `SymbolsTotalData`

| Felt    | Type    | Python-type | Beskrivelse                                      |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | Totalt antall symboler                           |

**Returverdi:** Metoden returnerer et `SymbolsTotalData`-objekt med feltet `total`.

---

## 🧱 Relaterte enum (fra proto)

Ingen enum brukes av denne metoden.

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Innebygd beskyttelse mot forbigående gRPC-feil.
* **Market Watch mot alle:** `selected_only=True` teller bare symboler som vises i Market Watch; `False` teller alle tilgjengelige symboler.
* **Tilkobling kreves:** Kall `connect_by_host_port()` eller `connect_by_server_name()` først.
* **Trådsikkerhet:** Trygt å kalle samtidig fra flere asyncio-oppgaver.
* **Ytelse:** Dette er et lett kall - bruk det fritt til validering før operasjoner.
* **Returtype:** Metoden returnerer protobuf-objektet `SymbolsTotalData` (Python-typen matcher felttypene).

---

## 🔗 Brukseksempler

### 1) Hent totalt antall symboler

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Tell alle symboler
        data_all = await account.symbols_total(selected_only=False)
        print(f"Totalt tilgjengelige symboler: {data_all.total}")

        # Tell Market Watch-symboler
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Market Watch-symboler: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Sammenlign Market Watch mot alle symboler

```python
async def compare_symbol_counts(account: MT5Account):
    """Sammenlign Market Watch mot alle tilgjengelige symboler"""
    # Hent antall
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nSymbolstatistikk:")
    print(f"  Alle tilgjengelige: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Ikke i Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Bruk:
stats = await compare_symbol_counts(account)
```

### 3) Sjekk om symboler er tilgjengelige

```python
async def has_symbols(account: MT5Account) -> bool:
    """Sjekk om noen symboler er tilgjengelige"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} symboler tilgjengelige")
        return True
    else:
        print("[WARNING] Ingen symboler tilgjengelige")
        return False

# Bruk:
if await has_symbols(account):
    print("Klar til å handle")
```

### 4) Overvåk endringer i antall symboler

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Overvåk endringer i antall symboler"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Symbol lagt til i Market Watch: {count} totalt")
                else:
                    print(f"[-] Symbol fjernet fra Market Watch: {count} totalt")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} symboler")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Bruk:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) Valider før iterasjon

```python
async def iterate_symbols_safe(account: MT5Account):
    """Iterer trygt gjennom symboler med validering"""
    # Sjekk antall først
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Ingen symboler i Market Watch")
        return []

    print(f"[OK] Fant {data.total} symboler")

    # Nå er det trygt å iterere
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Bruk:
symbols = await iterate_symbols_safe(account)
print(f"Symboler: {symbols}")
```

### 6) Beregn bruk av Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Beregn bruksstatistikk for Market Watch"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nBruk av Market Watch:")
    print(f"  Bruker {used} av {total} symboler ({usage_pct:.1f}%)")

    return result

# Bruk:
usage = await calculate_mw_usage(account)
```

### 7) Vent til symboler er lastet

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Vent til et minimumsantall symboler er tilgjengelige"""
    import time
    start_time = time.time()

    print(f"Venter på minst {min_symbols} symbol(er)...")

    while True:
        # Sjekk tidsavbrudd
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: symbols not loaded after {timeout_seconds}s")

        # Sjekk antall symboler
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} symboler lastet")
            return count

        print(f"[INFO] Venter... ({count} symboler)")
        await asyncio.sleep(check_interval)

# Bruk:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) Logg symbolstatistikk

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Logg omfattende symbolstatistikk"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("SYMBOLSTATISTIKK")
    logging.info("=" * 60)
    logging.info(f"Totalt tilgjengelige symboler: {all_data.total}")
    logging.info(f"Market Watch-symboler: {mw_data.total}")
    logging.info(f"Skjulte symboler: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Bruk:
await log_symbol_statistics(account)
```

---

## Vanlige mønstre

### Rask telling

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Hent antall Market Watch-symboler"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### Valider at symboler er lastet

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Sjekk om symboler er lastet"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 Se også

* [symbol_params_many](./symbol_params_many.md) - Hent omfattende parametere for alle symboler (ANBEFALT for iterasjon)
* [symbol_name](./symbol_name.md) - Hent symbolnavn etter indeks
* [symbol_exist](./symbol_exist.md) - Sjekk om et bestemt symbol finnes
* [symbol_select](./symbol_select.md) - Legg til / fjern symbol fra Market Watch
