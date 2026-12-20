# Hent samlet antal symboler

> **Anmodning:** samlet antal tilgængelige symboler på handelsplatformen.

**API-information:**

* **Lav-niveau-API:** `MT5Account.symbols_total(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolsTotal` (defineret i `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Lav-niveau-klient (genereret):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Hent det samlede antal symboler, der er tilgængelige på platformen.
* **Hvorfor du har brug for det.** Tjek hvor mange symboler der er tilgængelige - enten alle symboler eller kun Market Watch-symboler.
* **Hvornår du skal bruge det.** Brug den til en hurtig symboltælling. Til symbol-iteration foretrækkes `symbol_params_many()` (ét kald) frem for flere `symbol_name()`-kald.

---

## 🎯 Formål

Brug den til at hente symboltælling:

* Tjek det samlede antal symboler på platformen
* Tæl symboler i Market Watch
* Validér symbolers tilgængelighed
* Hurtigt tjek før iteration af symboler
* Overvåg ændringer i symbollisten

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [symbols_total - Sådan virker det](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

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

**Anmodningsmeddelelse:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Svarmeddelelse:**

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

**Parameter-mapping:**
- Python-parameteren `selected_only` mapper til protobuf-feltet `mode`

---

## 🔽 Input

| Parameter     | Type                    | Beskrivelse                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (påkrævet)     | True = tæl kun Market Watch-symboler, False = tæl alle |
| `deadline`    | `datetime` (valgfri)    | Deadline for gRPC-kaldet (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (valgfri) | Event til at annullere operationen               |

**Brug:**

```python
from datetime import datetime, timedelta

# Tæl alle symboler
data = await account.symbols_total(selected_only=False)

# Tæl kun Market Watch-symboler
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ Output - `SymbolsTotalData`

| Felt    | Type    | Python-type | Beskrivelse                                      |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | Samlet antal symboler                            |

**Returværdi:** Metoden returnerer et `SymbolsTotalData`-objekt med et `total`-felt.

---

## 🧱 Relaterede enums (fra proto)

Ingen enums bruges af denne metode.

---

## 🧩 Noter & tips

* **Automatisk genopkobling:** Indbygget beskyttelse mod forbigående gRPC-fejl.
* **Market Watch vs alle:** `selected_only=True` tæller kun symboler synlige i Market Watch; `False` tæller alle tilgængelige symboler.
* **Forbindelse påkrævet:** Kald først `connect_by_host_port()` eller `connect_by_server_name()`.
* **Trådsikkerhed:** Sikkert at kalde samtidigt fra flere asyncio-tasks.
* **Ydeevne:** Dette er et letvægtskald - brug det frit til validering før operationer.
* **Returtype:** Metoden returnerer et `SymbolsTotalData`-protobuf-objekt (Python-typen matcher felttyperne).

---

## 🔗 Brugseksempler

### 1) Hent samlet antal symboler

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
        # Tæl alle symboler
        data_all = await account.symbols_total(selected_only=False)
        print(f"Tilgængelige symboler i alt: {data_all.total}")

        # Tæl Market Watch-symboler
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Market Watch-symboler: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Sammenlign Market Watch vs alle symboler

```python
async def compare_symbol_counts(account: MT5Account):
    """Sammenlign Market Watch vs alle tilgængelige symboler"""
    # Hent antal
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nSymbol-statistik:")
    print(f"  Alle tilgængelige: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Ikke i Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Brug:
stats = await compare_symbol_counts(account)
```

### 3) Tjek om symboler er tilgængelige

```python
async def has_symbols(account: MT5Account) -> bool:
    """Tjek om der er nogen symboler tilgængelige"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} symboler tilgængelige")
        return True
    else:
        print("[ADVARSEL] Ingen symboler tilgængelige")
        return False

# Brug:
if await has_symbols(account):
    print("Klar til handel")
```

### 4) Overvåg ændringer i symbolantal

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Overvåg ændringer i symbolantal"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Symbol tilføjet til Market Watch: {count} i alt")
                else:
                    print(f"[-] Symbol fjernet fra Market Watch: {count} i alt")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} symboler")

            previous_count = count

        except Exception as e:
            print(f"[FEJL] {e}")

        await asyncio.sleep(interval)

# Brug:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) Validér før iteration

```python
async def iterate_symbols_safe(account: MT5Account):
    """Iterér sikkert gennem symboler med validering"""
    # Tjek antal først
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[ADVARSEL] Ingen symboler i Market Watch")
        return []

    print(f"[OK] Fandt {data.total} symboler")

    # Nu er det sikkert at iterere
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Brug:
symbols = await iterate_symbols_safe(account)
print(f"Symboler: {symbols}")
```

### 6) Beregn Market Watch-forbrug

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Beregn statistik for Market Watch-forbrug"""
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

    print(f"\nMarket Watch-forbrug:")
    print(f"  Bruger {used} af {total} symboler ({usage_pct:.1f}%)")

    return result

# Brug:
usage = await calculate_mw_usage(account)
```

### 7) Vent på at symboler indlæses

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Vent indtil et minimumsantal symboler er tilgængelige"""
    import time
    start_time = time.time()

    print(f"Venter på mindst {min_symbols} symbol(er)...")

    while True:
        # Tjek timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: symboler ikke indlæst efter {timeout_seconds}s")

        # Tjek symbolantal
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} symboler indlæst")
            return count

        print(f"[INFO] Venter... ({count} symboler)")
        await asyncio.sleep(check_interval)

# Brug:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[FEJL] {e}")
```

### 8) Log symbol-statistik

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Log omfattende symbol-statistik"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("SYMBOL-STATISTIK")
    logging.info("=" * 60)
    logging.info(f"Tilgængelige symboler i alt: {all_data.total}")
    logging.info(f"Market Watch-symboler: {mw_data.total}")
    logging.info(f"Skjulte symboler: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Brug:
await log_symbol_statistics(account)
```

---

## Almindelige mønstre

### Hurtigt tælletjek

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Hent Market Watch-symbolantal"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### Validér at symboler er indlæst

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Tjek om symboler er indlæst"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 Se også

* [symbol_params_many](./symbol_params_many.md) - Hent omfattende parametre for alle symboler (ANBEFALES til iteration)
* [symbol_name](./symbol_name.md) - Hent symbolnavn efter indeks
* [symbol_exist](./symbol_exist.md) - Tjek om et specifikt symbol eksisterer
* [symbol_select](./symbol_select.md) - Tilføj/fjern symbol fra Market Watch
