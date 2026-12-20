# Het totale aantal symbolen ophalen

> **Verzoek:** het totale aantal beschikbare symbolen op het handelsplatform.

**API-informatie:**

* **Low-level API:** `MT5Account.symbols_total(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definitie:** `SymbolsTotal` (gedefinieerd in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Low-level client (gegenereerd):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Haal het totale aantal symbolen op dat op het platform beschikbaar is.
* **Waarom je het nodig hebt.** Controleer hoeveel symbolen beschikbaar zijn, alle symbolen of alleen de Market Watch-symbolen.
* **Wanneer te gebruiken.** Gebruik het voor een snelle symbooltelling. Geef voor het doorlopen van symbolen de voorkeur aan `symbol_params_many()` (één aanroep) boven meerdere `symbol_name()`-aanroepen.

---

## 🎯 Doel

Gebruik het om het aantal symbolen op te halen:

* Controleer het totale aantal symbolen op het platform
* Tel de symbolen in Market Watch
* Valideer de beschikbaarheid van symbolen
* Snelle controle vóór het doorlopen van symbolen
* Bewaak wijzigingen in de symbolenlijst

---

## 📚 Tutorial

Voor een gedetailleerde uitleg regel voor regel met voorbeelden, zie:
**-> [symbols_total - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## Methodehandtekening

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Verzoekbericht:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Antwoordbericht:**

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

**Parametertoewijzing:**
- De Python-parameter `selected_only` komt overeen met het protobuf-veld `mode`

---

## 🔽 Invoer

| Parameter     | Type                    | Beschrijving                                           |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (vereist)      | True = alleen Market Watch-symbolen tellen, False = alle tellen |
| `deadline`    | `datetime` (optioneel)  | Deadline voor de gRPC-aanroep (UTC-datetime)          |
| `cancellation_event` | `asyncio.Event` (optioneel) | Gebeurtenis om de operatie te annuleren          |

**Gebruik:**

```python
from datetime import datetime, timedelta

# Alle symbolen tellen
data = await account.symbols_total(selected_only=False)

# Alleen Market Watch-symbolen tellen
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ Uitvoer - `SymbolsTotalData`

| Veld    | Type    | Python-type | Beschrijving                                     |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | Totaal aantal symbolen                           |

**Retourwaarde:** De methode geeft een `SymbolsTotalData`-object terug met het veld `total`.

---

## 🧱 Gerelateerde enums (uit proto)

Deze methode gebruikt geen enums.

---

## 🧩 Opmerkingen en tips

* **Automatische herverbinding:** Ingebouwde bescherming tegen tijdelijke gRPC-fouten.
* **Market Watch versus alle:** `selected_only=True` telt alleen de in Market Watch zichtbare symbolen; `False` telt alle beschikbare symbolen.
* **Verbinding vereist:** Roep eerst `connect_by_host_port()` of `connect_by_server_name()` aan.
* **Thread-veiligheid:** Veilig om gelijktijdig aan te roepen vanuit meerdere asyncio-taken.
* **Prestaties:** Dit is een lichtgewicht aanroep - gebruik het gerust voor validatie vóór operaties.
* **Retourtype:** De methode geeft een `SymbolsTotalData`-protobuf-object terug (het Python-type komt overeen met de veldtypen).

---

## 🔗 Gebruiksvoorbeelden

### 1) Het totale aantal symbolen ophalen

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
        # Alle symbolen tellen
        data_all = await account.symbols_total(selected_only=False)
        print(f"Totaal aantal beschikbare symbolen: {data_all.total}")

        # Market Watch-symbolen tellen
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Market Watch-symbolen: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Market Watch met alle symbolen vergelijken

```python
async def compare_symbol_counts(account: MT5Account):
    """Vergelijkt Market Watch met alle beschikbare symbolen"""
    # Aantallen ophalen
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nSymboolstatistieken:")
    print(f"  Alle beschikbare: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Niet in Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Gebruik:
stats = await compare_symbol_counts(account)
```

### 3) Controleren of er symbolen beschikbaar zijn

```python
async def has_symbols(account: MT5Account) -> bool:
    """Controleert of er symbolen beschikbaar zijn"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} symbolen beschikbaar")
        return True
    else:
        print("[WARNING] Geen symbolen beschikbaar")
        return False

# Gebruik:
if await has_symbols(account):
    print("Klaar om te handelen")
```

### 4) Wijzigingen in het aantal symbolen bewaken

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Bewaakt wijzigingen in het aantal symbolen"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Symbool toegevoegd aan Market Watch: {count} totaal")
                else:
                    print(f"[-] Symbool verwijderd uit Market Watch: {count} totaal")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} symbolen")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Gebruik:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) Valideren vóór het doorlopen

```python
async def iterate_symbols_safe(account: MT5Account):
    """Doorloopt symbolen veilig met validatie"""
    # Eerst het aantal controleren
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Geen symbolen in Market Watch")
        return []

    print(f"[OK] {data.total} symbolen gevonden")

    # Nu is het veilig om te doorlopen
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Gebruik:
symbols = await iterate_symbols_safe(account)
print(f"Symbolen: {symbols}")
```

### 6) Market Watch-gebruik berekenen

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Berekent de gebruiksstatistieken van Market Watch"""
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

    print(f"\nMarket Watch-gebruik:")
    print(f"  {used} van {total} symbolen in gebruik ({usage_pct:.1f}%)")

    return result

# Gebruik:
usage = await calculate_mw_usage(account)
```

### 7) Wachten tot de symbolen zijn geladen

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Wacht tot het minimale aantal symbolen beschikbaar is"""
    import time
    start_time = time.time()

    print(f"Wachten op ten minste {min_symbols} symbolen...")

    while True:
        # Timeout controleren
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: symbolen niet geladen na {timeout_seconds}s")

        # Aantal symbolen controleren
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} symbolen geladen")
            return count

        print(f"[INFO] Wachten... ({count} symbolen)")
        await asyncio.sleep(check_interval)

# Gebruik:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) Symboolstatistieken loggen

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Logt volledige symboolstatistieken"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("SYMBOOLSTATISTIEKEN")
    logging.info("=" * 60)
    logging.info(f"Totaal aantal beschikbare symbolen: {all_data.total}")
    logging.info(f"Market Watch-symbolen: {mw_data.total}")
    logging.info(f"Verborgen symbolen: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Gebruik:
await log_symbol_statistics(account)
```

---

## Veelvoorkomende patronen

### Snelle aantalcontrole

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Haalt het aantal Market Watch-symbolen op"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### Valideren of symbolen zijn geladen

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Controleert of de symbolen zijn geladen"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 Zie ook

* [symbol_params_many](./symbol_params_many.md) - Volledige parameters voor alle symbolen ophalen (AANBEVOLEN voor het doorlopen)
* [symbol_name](./symbol_name.md) - Symboolnaam ophalen op index
* [symbol_exist](./symbol_exist.md) - Controleren of een specifiek symbool bestaat
* [symbol_select](./symbol_select.md) - Symbool toevoegen aan of verwijderen uit Market Watch
