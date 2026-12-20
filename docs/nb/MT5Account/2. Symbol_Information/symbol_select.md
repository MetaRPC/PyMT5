# Legg til eller fjern symbol fra Market Watch

> **Forespørsel:** legg til eller fjern symbol fra Market Watch-vinduet slik at det blir tilgjengelig for handel og dataabonnement.

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.symbol_select(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.MarketInfo`
* **Proto-definisjon:** `SymbolSelect` (definert i `mt5-term-api-market-info.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Lavnivåklient (generert):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Legg til eller fjern symbol fra Market Watch-vinduet (gjør symbolet tilgjengelig/utilgjengelig for handel og abonnement).
* **Hvorfor du trenger det.** Påkrevd før handel eller abonnement på symboldata - MT5 tillater bare operasjoner på symboler i Market Watch.
* **Når du bruker den.** Før handelsoperasjoner eller dataabonnement for et symbol; når du rydder ubrukte symboler.

---

## 🎯 Formål

Bruk den til å administrere Market Watch:

* Legg symbol til i Market Watch før handel
* Aktiver symbol for kursabonnement
* Fjern ubrukte symboler for å redusere belastning
* Forbered handelsmiljøet programmatisk
* Rydd Market Watch etter handelsøkten
* Bekreft at symbolet er tilgjengelig for operasjoner

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [symbol_select - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_select_HOW.md)**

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

**Forespørselsmelding:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Svarsmelding:**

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

## 🔽 Inndata

| Parameter     | Type                    | Beskrivelse                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (påkrevd)         | Symbolnavn (f.eks. "EURUSD", "BTCUSD")                  |
| `select`      | `bool` (påkrevd)        | `True` = legg til i Market Watch, `False` = fjern       |
| `deadline`    | `datetime` (valgfri)    | Deadline for gRPC-kallet (UTC datetime)                 |
| `cancellation_event` | `asyncio.Event` (valgfri) | Hendelse for å avbryte operasjonen                    |

---

## ⬆️ Utdata

| Felt      | Type   | Python-type | Beskrivelse                                              |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True` hvis operasjonen lyktes, `False` hvis den feilet   |

**Returverdi:** Metoden returnerer et `SymbolSelectData`-objekt med suksessstatus.

---

## 🧱 Relaterte enum

Ingen enum brukes av denne metoden.

---

## 🧩 Merknader og tips

* **Påkrevd før handel:** Symbolet MÅ ligge i Market Watch før du kan handle det eller abonnere på dataene.
* **Idempotent operasjon:** Å legge til et allerede valgt symbol eller fjerne et allerede fjernet symbol returnerer suksess.
* **Symboler som ikke finnes:** Å velge et symbol som ikke finnes returnerer `success=False`.
* **Administrasjon av Market Watch:** Bruk denne til å styre programmatisk hvilke symboler som vises i MT5.
* **Ytelse:** Å fjerne ubrukte symboler fra Market Watch kan bedre ytelsen og redusere nettverkstrafikk.
* **Symbolgrupper:** Noen brokere organiserer symboler i grupper - sørg for at symbolnavnet er nøyaktig, inkludert suffiks.
* **Skiller mellom store og små bokstaver:** Symbolnavn skiller mellom store og små bokstaver (vanligvis store bokstaver).
* **Suksessindikator:** Sjekk alltid `data.success` for å bekrefte at operasjonen ble fullført.

---

## 🔗 Brukseksempler

### 1) Legg symbol til i Market Watch (ANBEFALT)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Legg symbol til i Market Watch før handel"""

    # Legg til symbol
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} lagt til i Market Watch")
        return True
    else:
        print(f"Kunne ikke legge {symbol} til i Market Watch")
        return False

# Bruk
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Fjern symbol fra Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Fjern symbol fra Market Watch for å rydde"""

    # Fjern symbol
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} fjernet fra Market Watch")
        return True
    else:
        print(f"Kunne ikke fjerne {symbol}")
        return False

# Bruk
await remove_from_market_watch(account, "GBPJPY")
```

### 3) Legg til flere symboler med feilhåndtering

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Legg flere symboler til i Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nLagt til: {len(results['added'])}, Feilet: {len(results['failed'])}")
    return results

# Bruk
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) Sett opp handelsmiljø

```python
async def setup_trading_symbols(account: MT5Account):
    """Sett opp symboler før handelsøkten"""

    # Definer påkrevde symboler
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Setter opp handelsmiljø...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} klar")
        else:
            print(f"  {symbol} FEILET - sjekk symbolnavnet")
            return False

    print("Alle symboler er klare for handel!")
    return True

# Bruk
if await setup_trading_symbols(account):
    print("Starter handelsstrategi...")
```

### 5) Rydd ubrukte symboler

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Fjern alle symboler unntatt de som er angitt"""

    # Hent alle symboler som ligger i Market Watch nå

    # Hent totalt antall symboler
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # Samle først alle navn: indeksene forskyves når symboler fjernes,
    # så ikke fjern mens du itererer listen etter indeks.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # Fjern deretter, i en egen løkke, de som ikke står på behold-listen
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Fjernet: {symbol}")

    print(f"\nFjernet {len(removed)} symboler fra Market Watch")
    return removed

# Bruk
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) Bekreft symbolvalg med tidsavbrudd

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Velg symbol med tidsavbrudd"""

    # Beregn deadline
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "lagt til i" if select else "fjernet fra"
        verb = "legge til" if select else "fjerne"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"Kunne ikke {verb} {symbol}")

        return data.success

    except Exception as e:
        print(f"Tidsavbrudd eller feil ved valg av {symbol}: {e}")
        return False

# Bruk
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) Forbered symboler for strategi

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Forbered Market Watch for handelsstrategi

    Argumenter:
        strategy_symbols: Ordbok med {symbol: should_select}
    """

    print("Konfigurerer Market Watch for strategi...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Legger til" if should_select else "Fjerner"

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

        action_word = "i" if should_select else "fra"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nResultater: {success_count} lyktes, {fail_count} feilet")

    if fail_count > 0:
        print("ADVARSEL: Noen symboler feilet - sjekk symbolnavnene")
        return False

    return True

# Bruk
strategy_config = {
    "EURUSD": True,   # Legg til
    "GBPUSD": True,   # Legg til
    "USDJPY": True,   # Legg til
    "XAUUSD": False,  # Fjern
    "BTCUSD": False   # Fjern
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch konfigurert!")
```

---

## 📚 Se også

* [symbol_exist](./symbol_exist.md) - Sjekk om symbolet finnes på serveren
* [symbol_name](./symbol_name.md) - Hent symbolnavn etter indeks
* [symbols_total](./symbols_total.md) - Hent totalt antall symboler
* [symbol_info_tick](./symbol_info_tick.md) - Hent tick-data for symbolet (krever at symbolet er valgt først)
