# Hämta totalt antal symboler

> **Begäran:** totalt antal tillgängliga symboler på handelsplattformen.

**API-information:**

* **Low-level API:** `MT5Account.symbols_total(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolsTotal` (definierad i `mt5-term-api-market-info.proto`)

### RPC

* **Tjänst:** `mt5_term_api.MarketInfo`
* **Metod:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Lågnivåklient (genererad):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämta det totala antalet symboler som är tillgängliga på plattformen.
* **Varför du behöver det.** Kontrollera hur många symboler som är tillgängliga, antingen alla symboler eller endast Market Watch-symboler.
* **När du använder det.** Använd för en snabb symbolräkning. För att iterera symboler föredra `symbol_params_many()` (ett enda anrop) framför flera `symbol_name()`-anrop.

---

## 🎯 Syfte

Använd den för att hämta antalet symboler:

* Kontrollera totalt antal symboler på plattformen
* Räkna symboler i Market Watch
* Validera symboltillgänglighet
* Snabb kontroll innan du itererar symboler
* Övervaka ändringar i symbollistan

---

## 📚 Tutorial

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [symbols_total - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## Metodsignatur

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Begäranmeddelande:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Svarsmeddelande:**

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

**Parameterkoppling:**
- Python-parametern `selected_only` kopplas till protobuf-fältet `mode`

---

## 🔽 Indata

| Parameter     | Typ                     | Beskrivning                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (obligatorisk) | True = räkna endast Market Watch-symboler, False = räkna alla |
| `deadline`    | `datetime` (valfri)     | Deadline för gRPC-anropet (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (valfri) | Händelse för att avbryta operationen             |

**Användning:**

```python
from datetime import datetime, timedelta

# Räkna alla symboler
data = await account.symbols_total(selected_only=False)

# Räkna endast Market Watch-symboler
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ Utdata - `SymbolsTotalData`

| Field   | Type    | Python Type | Beskrivning                                      |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | Totalt antal symboler                            |

**Returvärde:** metoden returnerar ett `SymbolsTotalData`-objekt med fältet `total`.

---

## 🧱 Relaterade enums (från proto)

Inga enums används av den här metoden.

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** Inbyggt skydd mot tillfälliga gRPC-fel.
* **Market Watch kontra alla:** `selected_only=True` räknar endast symboler som visas i Market Watch; `False` räknar alla tillgängliga symboler.
* **Anslutning krävs:** Anropa `connect_by_host_port()` eller `connect_by_server_name()` först.
* **Trådsäkerhet:** Säkert att anropa samtidigt från flera asyncio-uppgifter.
* **Prestanda:** Detta är ett lättviktigt anrop – använd det fritt för validering före operationer.
* **Returtyp:** Metoden returnerar ett protobuf-objekt `SymbolsTotalData` (Python-typen matchar fälttyperna).

---

## 🔗 Användningsexempel

### 1) Hämta totalt antal symboler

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
        # Räkna alla symboler
        data_all = await account.symbols_total(selected_only=False)
        print(f"Totalt antal tillgängliga symboler: {data_all.total}")

        # Räkna Market Watch-symboler
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Market Watch-symboler: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Jämför Market Watch med alla symboler

```python
async def compare_symbol_counts(account: MT5Account):
    """Jämför Market Watch med alla tillgängliga symboler"""
    # Hämta antalen
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nSymbolstatistik:")
    print(f"  Alla tillgängliga: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Inte i Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Användning:
stats = await compare_symbol_counts(account)
```

### 3) Kontrollera om symboler är tillgängliga

```python
async def has_symbols(account: MT5Account) -> bool:
    """Kontrollera om några symboler är tillgängliga"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} symboler tillgängliga")
        return True
    else:
        print("[WARNING] Inga symboler tillgängliga")
        return False

# Användning:
if await has_symbols(account):
    print("Redo att handla")
```

### 4) Övervaka ändringar i antal symboler

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Övervaka ändringar i antal symboler"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Symbol tillagd i Market Watch: {count} totalt")
                else:
                    print(f"[-] Symbol borttagen från Market Watch: {count} totalt")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} symboler")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Användning:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) Validera före iteration

```python
async def iterate_symbols_safe(account: MT5Account):
    """Iterera säkert genom symboler med validering"""
    # Kontrollera antalet först
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Inga symboler i Market Watch")
        return []

    print(f"[OK] Hittade {data.total} symboler")

    # Nu är det säkert att iterera
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Användning:
symbols = await iterate_symbols_safe(account)
print(f"Symboler: {symbols}")
```

### 6) Beräkna Market Watch-användning

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Beräkna användningsstatistik för Market Watch"""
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

    print(f"\nMarket Watch-användning:")
    print(f"  Använder {used} av {total} symboler ({usage_pct:.1f}%)")

    return result

# Användning:
usage = await calculate_mw_usage(account)
```

### 7) Vänta på att symboler laddas

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Vänta tills minsta antalet symboler är tillgängligt"""
    import time
    start_time = time.time()

    print(f"Väntar på minst {min_symbols} symbol(er)...")

    while True:
        # Kontrollera timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: symboler inte laddade efter {timeout_seconds}s")

        # Kontrollera antal symboler
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} symboler laddade")
            return count

        print(f"[INFO] Väntar... ({count} symboler)")
        await asyncio.sleep(check_interval)

# Användning:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) Logga symbolstatistik

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Logga omfattande symbolstatistik"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("SYMBOLSTATISTIK")
    logging.info("=" * 60)
    logging.info(f"Totalt antal tillgängliga symboler: {all_data.total}")
    logging.info(f"Market Watch-symboler: {mw_data.total}")
    logging.info(f"Dolda symboler: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Användning:
await log_symbol_statistics(account)
```

---

## Vanliga mönster

### Snabb antalskontroll

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Hämta antal Market Watch-symboler"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### Validera att symboler laddats

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Kontrollera om symboler har laddats"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 Se även

* [symbol_params_many](./symbol_params_many.md) - Hämta omfattande parametrar för alla symboler (REKOMMENDERAD för iteration)
* [symbol_name](./symbol_name.md) - Hämta symbolnamn efter index
* [symbol_exist](./symbol_exist.md) - Kontrollera om en specifik symbol finns
* [symbol_select](./symbol_select.md) - Lägg till/ta bort symbol från Market Watch
