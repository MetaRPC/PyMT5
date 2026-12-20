# Kontrollera om en symbol finns

> **Begäran:** kontrollera om en symbol med angivet namn finns på handelsplattformen.

**API-information:**

* **Low-level API:** `MT5Account.symbol_exist(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolExist` (definierad i `mt5-term-api-market-info.proto`)

### RPC

* **Tjänst:** `mt5_term_api.MarketInfo`
* **Metod:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Lågnivåklient (genererad):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Kontrollera om en symbol finns och om den är standard eller anpassad.
* **Varför du behöver det.** Validera symbolnamn innan handel eller datafrågor.
* **När du använder det.** Använd detta innan du handlar eller prenumererar på symboldata.

---

## 🎯 Syfte

Använd den för att validera symboler:

* Kontrollera om en symbol finns på plattformen
* Identifiera standard- kontra anpassade symboler
* Validera användarinmatning
* Förhindra fel vid förfrågan om symboler som inte finns
* Validering före handel

---

## 📚 Tutorial

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [symbol_exist - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Metodsignatur

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Begäranmeddelande:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Svarsmeddelande:**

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

## 🔽 Indata

| Parameter     | Typ                     | Beskrivning                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (obligatorisk)    | Symbolnamn att kontrollera                              |
| `deadline`    | `datetime` (valfri)     | Deadline för gRPC-anropet (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (valfri) | Händelse för att avbryta operationen             |

---

## ⬆️ Utdata - `SymbolExistData`

| Field       | Type   | Python Type | Beskrivning                                      |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | True om symbolen finns                           |
| `is_custom` | `bool` | `bool`      | True om symbolen är anpassad (inte standard)     |

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** Inbyggt skydd mot tillfälliga gRPC-fel.
* **Skiftlägeskänsligt:** Symbolnamn är skiftlägeskänsliga.

---

## 🔗 Användningsexempel

### 1) Kontrollera om en symbol finns

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD finns ({symbol_type})")
    else:
        print("[ERROR] EURUSD finns inte")
```

### 2) Validera en symbol före handel

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Validera att symbolen finns innan handel"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] Symbolen {symbol} finns inte")
        return False

    print(f"[OK] Symbolen {symbol} validerad")
    return True

# Användning:
if await validate_symbol(account, "EURUSD"):
    # Lägg en affär
    pass
```

### 3) Kontrollera flera symboler

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Kontrollera vilka symboler som finns"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Skriv ut resultaten
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'finns' if exists else 'hittades inte'}")

    return results

# Användning:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Filtrera giltiga symboler

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Filtrera bort symboler som inte finns"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} av {len(symbols)} symboler är giltiga")
    return valid_symbols

# Användning:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Identifiera anpassade symboler

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Hämta symboltyp (standard/custom/not_found)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Användning:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"EURUSD-typ: {symbol_type}")
```

---

## Vanliga mönster

### Snabb existenskontroll

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Snabb kontroll om en symbol finns"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Se även

* [symbols_total](./symbols_total.md) - Hämta totalt antal symboler
* [symbol_name](./symbol_name.md) - Hämta symbolnamn efter index
* [symbol_select](./symbol_select.md) - Lägg till/ta bort symbol från Market Watch
