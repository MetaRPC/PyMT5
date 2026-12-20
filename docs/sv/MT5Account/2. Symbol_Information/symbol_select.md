# Lägg till eller ta bort symbol från Market Watch

> **Begäran:** lägg till eller ta bort en symbol från Market Watch-fönstret för att göra den tillgänglig för handel och dataprenumerationer.

**API-information:**

* **Low-level API:** `MT5Account.symbol_select(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolSelect` (definierad i `mt5-term-api-market-info.proto`)

### RPC

* **Tjänst:** `mt5_term_api.MarketInfo`
* **Metod:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Lågnivåklient (genererad):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Lägg till eller ta bort en symbol från Market Watch-fönstret (gör symbolen tillgänglig/otillgänglig för handel och prenumerationer).
* **Varför du behöver det.** Krävs innan du handlar eller prenumererar på symboldata – MT5 tillåter endast operationer på symboler som finns i Market Watch.
* **När du använder det.** Före alla handelsoperationer eller dataprenumerationer för en symbol; när du rensar bort symboler som inte används.

---

## 🎯 Syfte

Använd den för att hantera Market Watch:

* Lägg till symbol i Market Watch före handel
* Aktivera symbol för noteringsprenumerationer
* Ta bort oanvända symboler för att minska overhead
* Förbered handelsmiljön programmatiskt
* Rensa Market Watch efter en handelssession
* Verifiera symboltillgänglighet för operationer

---

## 📚 Tutorial

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [symbol_select - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## Metodsignatur

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Begäranmeddelande:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Svarsmeddelande:**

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

## 🔽 Indata

| Parameter     | Typ                     | Beskrivning                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (obligatorisk)    | Symbolnamn (t.ex. "EURUSD", "BTCUSD")                   |
| `select`      | `bool` (obligatorisk)   | `True` = lägg till i Market Watch, `False` = ta bort     |
| `deadline`    | `datetime` (valfri)     | Deadline för gRPC-anropet (UTC datetime)                |
| `cancellation_event` | `asyncio.Event` (valfri) | Händelse för att avbryta operationen             |

---

## ⬆️ Utdata

| Field     | Type   | Python Type | Beskrivning                                              |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True` om operationen lyckades, `False` om den misslyckades |

**Returvärde:** metoden returnerar ett `SymbolSelectData`-objekt med status för om operationen lyckades.

---

## 🧱 Relaterade enums

Inga enums används av den här metoden.

---

## 🧩 Anteckningar och tips

* **Krävs före handel:** Symbolen MÅSTE finnas i Market Watch innan du kan handla med den eller prenumerera på dess data.
* **Idempotent operation:** Att lägga till en redan vald symbol eller ta bort en redan borttagen symbol returnerar success.
* **Symboler som inte finns:** Att välja en symbol som inte finns returnerar `success=False`.
* **Hantering av Market Watch:** Använd detta för att programmatiskt hantera vilka symboler som visas i MT5.
* **Prestanda:** Att ta bort oanvända symboler från Market Watch kan förbättra prestandan och minska nätverkstrafiken.
* **Symbolgrupper:** Vissa brokers organiserar symboler i grupper – se till att symbolnamnet är exakt, inklusive suffix.
* **Skiftlägeskänsligt:** Symbolnamn är skiftlägeskänsliga (vanligtvis versaler).
* **Lyckandeindikator:** Kontrollera alltid `data.success` för att verifiera att operationen slutfördes.

---

## 🔗 Användningsexempel

### 1) Lägg till symbol i Market Watch (REKOMMENDERAD)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Lägg till symbol i Market Watch före handel"""

    # Lägg till symbolen
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} tillagd i Market Watch")
        return True
    else:
        print(f"Kunde inte lägga till {symbol} i Market Watch")
        return False

# Användning
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Ta bort symbol från Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Ta bort symbol från Market Watch för att rensa"""

    # Ta bort symbolen
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} borttagen från Market Watch")
        return True
    else:
        print(f"Kunde inte ta bort {symbol}")
        return False

# Användning
await remove_from_market_watch(account, "GBPJPY")
```

### 3) Lägg till flera symboler med felhantering

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Lägg till flera symboler i Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nTillagda: {len(results['added'])}, Misslyckade: {len(results['failed'])}")
    return results

# Användning
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) Konfigurera handelsmiljön

```python
async def setup_trading_symbols(account: MT5Account):
    """Konfigurera symboler före handelssessionen"""

    # Definiera nödvändiga symboler
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Konfigurerar handelsmiljön...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} redo")
        else:
            print(f"  {symbol} MISSLYCKADES - kontrollera symbolnamnet")
            return False

    print("Alla symboler är redo för handel!")
    return True

# Användning
if await setup_trading_symbols(account):
    print("Startar handelsstrategin...")
```

### 5) Rensa oanvända symboler

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Ta bort alla symboler utom de angivna"""

    # Hämta alla symboler som för närvarande finns i Market Watch

    # Hämta totalt antal symboler
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # Samla först alla namn: index förskjuts när symboler tas bort,
    # så ta inte bort medan du itererar listan efter index.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # Ta sedan bort, i en separat loop, de som inte finns i keep-listan
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Borttagen: {symbol}")

    print(f"\nTog bort {len(removed)} symboler från Market Watch")
    return removed

# Användning
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) Verifiera symbolval med timeout

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Välj symbol med timeout"""

    # Beräkna deadline
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "tillagd i" if select else "borttagen från"
        verb = "lägga till" if select else "ta bort"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"Kunde inte {verb} {symbol}")

        return data.success

    except Exception as e:
        print(f"Timeout eller fel vid val av {symbol}: {e}")
        return False

# Användning
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) Förbered symboler för en strategi

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Förbered Market Watch för handelsstrategin

    Args:
        strategy_symbols: Ordbok med {symbol: should_select}
    """

    print("Konfigurerar Market Watch för strategin...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Lägger till" if should_select else "Tar bort"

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

        action_word = "i" if should_select else "från"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nResultat: {success_count} lyckades, {fail_count} misslyckades")

    if fail_count > 0:
        print("VARNING: Vissa symboler misslyckades - kontrollera symbolnamnen")
        return False

    return True

# Användning
strategy_config = {
    "EURUSD": True,   # Lägg till
    "GBPUSD": True,   # Lägg till
    "USDJPY": True,   # Lägg till
    "XAUUSD": False,  # Ta bort
    "BTCUSD": False   # Ta bort
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch konfigurerades utan problem!")
```

---

## 📚 Se även

* [symbol_exist](./symbol_exist.md) - Kontrollera om en symbol finns på servern
* [symbol_name](./symbol_name.md) - Hämta symbolnamn efter index
* [symbols_total](./symbols_total.md) - Hämta totalt antal symboler
* [symbol_info_tick](./symbol_info_tick.md) - Hämta symbolens tickdata (kräver att symbolen väljs först)
