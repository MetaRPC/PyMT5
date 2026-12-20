# Tilføj eller fjern symbol fra Market Watch

> **Anmodning:** tilføj eller fjern et symbol fra Market Watch-vinduet for at gøre det tilgængeligt for handel og dataabonnementer.

**API-information:**

* **Lav-niveau-API:** `MT5Account.symbol_select(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolSelect` (defineret i `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Lav-niveau-klient (genereret):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Tilføj eller fjern et symbol fra Market Watch-vinduet (gør symbolet tilgængeligt/utilgængeligt for handel og abonnementer).
* **Hvorfor du har brug for det.** Påkrævet før handel med eller abonnement på symboldata - MT5 tillader kun operationer på symboler i Market Watch.
* **Hvornår du skal bruge det.** Før enhver handelsoperation eller ethvert dataabonnement for et symbol; når ubrugte symboler ryddes op.

---

## 🎯 Formål

Brug den til at administrere Market Watch:

* Tilføj symbol til Market Watch før handel
* Aktivér symbol for kursabonnementer
* Fjern ubrugte symboler for at reducere overhead
* Klargør handelsmiljøet programmatisk
* Ryd op i Market Watch efter en handelssession
* Verificér symbolets tilgængelighed for operationer

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [symbol_select - Sådan virker det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## Metodesignatur

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Anmodningsmeddelelse:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Svarmeddelelse:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 Input

| Parameter     | Type                    | Beskrivelse                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (påkrævet)        | Symbolnavn (f.eks. "EURUSD", "BTCUSD")                  |
| `select`      | `bool` (påkrævet)       | `True` = tilføj til Market Watch, `False` = fjern       |
| `deadline`    | `datetime` (valgfri)    | Deadline for gRPC-kaldet (UTC datetime)                 |
| `cancellation_event` | `asyncio.Event` (valgfri) | Event til at annullere operationen               |

---

## ⬆️ Output

| Felt      | Type   | Python-type | Beskrivelse                                              |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True` hvis operationen lykkedes, `False` hvis den fejlede |

**Returværdi:** Metoden returnerer et `SymbolSelectData`-objekt med en success-status.

---

## 🧱 Relaterede enums

Ingen enums bruges af denne metode.

---

## 🧩 Noter & tips

* **Påkrævet før handel:** Symbolet SKAL være i Market Watch, før du kan handle det eller abonnere på dets data.
* **Idempotent operation:** At tilføje et allerede valgt symbol eller fjerne et allerede fjernet symbol returnerer success.
* **Ikke-eksisterende symboler:** At vælge et ikke-eksisterende symbol returnerer `success=False`.
* **Market Watch-administration:** Brug denne til programmatisk at administrere, hvilke symboler der er synlige i MT5.
* **Ydeevne:** At fjerne ubrugte symboler fra Market Watch kan forbedre ydeevnen og reducere netværkstrafik.
* **Symbolgrupper:** Nogle brokere organiserer symboler i grupper - sørg for at symbolnavnet er præcist, inklusive suffikser.
* **Versalfølsom:** Symbolnavne er versalfølsomme (som regel med store bogstaver).
* **Success-indikator:** Tjek altid `data.success` for at verificere, at operationen blev gennemført korrekt.

---

## 🔗 Brugseksempler

### 1) Tilføj symbol til Market Watch (ANBEFALES)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Tilføj symbol til Market Watch før handel"""

    # Tilføj symbol
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} tilføjet til Market Watch")
        return True
    else:
        print(f"Kunne ikke tilføje {symbol} til Market Watch")
        return False

# Brug
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Fjern symbol fra Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Fjern symbol fra Market Watch for at rydde op"""

    # Fjern symbol
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} fjernet fra Market Watch")
        return True
    else:
        print(f"Kunne ikke fjerne {symbol}")
        return False

# Brug
await remove_from_market_watch(account, "GBPJPY")
```

### 3) Tilføj flere symboler med fejlhåndtering

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Tilføj flere symboler til Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nTilføjet: {len(results['added'])}, Fejlet: {len(results['failed'])}")
    return results

# Brug
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) Opsæt handelsmiljø

```python
async def setup_trading_symbols(account: MT5Account):
    """Opsæt symboler før en handelssession"""

    # Definér påkrævede symboler
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Opsætter handelsmiljø...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} klar")
        else:
            print(f"  {symbol} FEJLEDE - tjek symbolnavnet")
            return False

    print("Alle symboler klar til handel!")
    return True

# Brug
if await setup_trading_symbols(account):
    print("Starter handelsstrategi...")
```

### 5) Ryd op i ubrugte symboler

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Fjern alle symboler undtagen de angivne"""

    # Hent alle symboler, der aktuelt er i Market Watch

    # Hent samlet antal symboler
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # Indsaml først alle navne: indekser forskydes, når symboler fjernes,
    # så fjern ikke mens du itererer listen efter indeks.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # Fjern derefter, i en separat løkke, dem der ikke er på keep-listen
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Fjernet: {symbol}")

    print(f"\nFjernede {len(removed)} symboler fra Market Watch")
    return removed

# Brug
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) Verificér symbolvalg med timeout

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Vælg symbol med timeout"""

    # Beregn deadline
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "tilføjet til" if select else "fjernet fra"
        verb = "tilføje" if select else "fjerne"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"Kunne ikke {verb} {symbol}")

        return data.success

    except Exception as e:
        print(f"Timeout eller fejl ved valg af {symbol}: {e}")
        return False

# Brug
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) Klargør symboler til en strategi

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Klargør Market Watch til en handelsstrategi

    Args:
        strategy_symbols: Dict af {symbol: should_select}
    """

    print("Konfigurerer Market Watch til strategien...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Tilføjer" if should_select else "Fjerner"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "til" if should_select else "fra"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nResultater: {success_count} lykkedes, {fail_count} fejlede")

    if fail_count > 0:
        print("ADVARSEL: Nogle symboler fejlede - tjek symbolnavnene")
        return False

    return True

# Brug
strategy_config = {
    "EURUSD": True,   # Tilføj
    "GBPUSD": True,   # Tilføj
    "USDJPY": True,   # Tilføj
    "XAUUSD": False,  # Fjern
    "BTCUSD": False   # Fjern
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch konfigureret!")
```

---

## 📚 Se også

* [symbol_exist](./symbol_exist.md) - Tjek om et symbol eksisterer på serveren
* [symbol_name](./symbol_name.md) - Hent symbolnavn efter indeks
* [symbols_total](./symbols_total.md) - Hent samlet antal symboler
* [symbol_info_tick](./symbol_info_tick.md) - Hent tick-data for symbol (kræver at symbolet er valgt først)
