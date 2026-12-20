# Sjekk om symbolet finnes

> **Forespørsel:** sjekk om et symbol med angitt navn finnes på handelsplattformen.

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.symbol_exist(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.MarketInfo`
* **Proto-definisjon:** `SymbolExist` (definert i `mt5-term-api-market-info.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Lavnivåklient (generert):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Sjekk om et symbol finnes, og om det er standard eller egendefinert.
* **Hvorfor du trenger det.** Valider symbolnavn før handel eller dataspørringer.
* **Når du bruker den.** Bruk denne før handel eller abonnement på symboldata.

---

## 🎯 Formål

Bruk den til å validere symboler:

* Sjekk om symbolet finnes på plattformen
* Skill mellom standard- og egendefinerte symboler
* Valider brukerinndata
* Unngå feil ved spørringer mot symboler som ikke finnes
* Validering før handel

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [symbol_exist - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Metodesignatur

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Forespørselsmelding:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Svarsmelding:**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 Inndata

| Parameter     | Type                    | Beskrivelse                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (påkrevd)         | Symbolnavn som skal sjekkes                             |
| `deadline`    | `datetime` (valgfri)    | Deadline for gRPC-kallet (UTC datetime)                 |
| `cancellation_event` | `asyncio.Event` (valgfri) | Hendelse for å avbryte operasjonen                    |

---

## ⬆️ Utdata - `SymbolExistData`

| Felt        | Type   | Python-type | Beskrivelse                                      |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | True hvis symbolet finnes                        |
| `is_custom` | `bool` | `bool`      | True hvis symbolet er egendefinert (ikke standard) |

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Innebygd beskyttelse mot forbigående gRPC-feil.
* **Skiller mellom store og små bokstaver:** Symbolnavn skiller mellom store og små bokstaver.

---

## 🔗 Brukseksempler

### 1) Sjekk om symbolet finnes

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "egendefinert" if data.is_custom else "standard"
        print(f"[OK] EURUSD finnes ({symbol_type})")
    else:
        print("[ERROR] EURUSD finnes ikke")
```

### 2) Valider symbol før handel

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Valider at symbolet finnes før handel"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] Symbol {symbol} finnes ikke")
        return False

    print(f"[OK] Symbol {symbol} validert")
    return True

# Bruk:
if await validate_symbol(account, "EURUSD"):
    # Plasser handel
    pass
```

### 3) Sjekk flere symboler

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Sjekk hvilke symboler som finnes"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Skriv ut resultater
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'finnes' if exists else 'ikke funnet'}")

    return results

# Bruk:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Filtrer gyldige symboler

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Filtrer bort symboler som ikke finnes"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} av {len(symbols)} symboler er gyldige")
    return valid_symbols

# Bruk:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Identifiser egendefinerte symboler

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Hent symboltype (standard/egendefinert/ikke funnet)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Bruk:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"EURUSD-type: {symbol_type}")
```

---

## Vanlige mønstre

### Rask sjekk av eksistens

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Rask sjekk om symbolet finnes"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Se også

* [symbols_total](./symbols_total.md) - Hent totalt antall symboler
* [symbol_name](./symbol_name.md) - Hent symbolnavn etter indeks
* [symbol_select](./symbol_select.md) - Legg til / fjern symbol fra Market Watch
