# Controleren of een symbool bestaat

> **Verzoek:** controleren of een symbool met de opgegeven naam bestaat op het handelsplatform.

**API-informatie:**

* **Low-level API:** `MT5Account.symbol_exist(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definitie:** `SymbolExist` (gedefinieerd in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Low-level client (gegenereerd):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Controleer of een symbool bestaat en of het standaard of aangepast is.
* **Waarom je het nodig hebt.** Valideer symboolnamen vóór het handelen of het opvragen van gegevens.
* **Wanneer te gebruiken.** Gebruik dit vóór het handelen of het abonneren op symboolgegevens.

---

## 🎯 Doel

Gebruik het om symbolen te valideren:

* Controleer of een symbool bestaat op het platform
* Standaard- en aangepaste symbolen onderscheiden
* Valideer invoer van de gebruiker
* Voorkom fouten bij het opvragen van niet-bestaande symbolen
* Validatie vóór de handel

---

## 📚 Tutorial

Voor een gedetailleerde uitleg regel voor regel met voorbeelden, zie:
**-> [symbol_exist - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Methodehandtekening

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Verzoekbericht:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Antwoordbericht:**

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

## 🔽 Invoer

| Parameter     | Type                    | Beschrijving                                           |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (vereist)         | Symboolnaam om te controleren                           |
| `deadline`    | `datetime` (optioneel)  | Deadline voor de gRPC-aanroep (UTC-datetime)          |
| `cancellation_event` | `asyncio.Event` (optioneel) | Gebeurtenis om de operatie te annuleren          |

---

## ⬆️ Uitvoer - `SymbolExistData`

| Veld        | Type   | Python-type | Beschrijving                                     |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | True als het symbool bestaat                     |
| `is_custom` | `bool` | `bool`      | True als het symbool aangepast is (niet standaard) |

---

## 🧩 Opmerkingen en tips

* **Automatische herverbinding:** Ingebouwde bescherming tegen tijdelijke gRPC-fouten.
* **Hoofdlettergevoelig:** Symboolnamen zijn hoofdlettergevoelig.

---

## 🔗 Gebruiksvoorbeelden

### 1) Controleren of een symbool bestaat

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD bestaat ({symbol_type})")
    else:
        print("[ERROR] EURUSD bestaat niet")
```

### 2) Een symbool valideren vóór het handelen

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Valideert of het symbool bestaat vóór het handelen"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] Symbool {symbol} bestaat niet")
        return False

    print(f"[OK] Symbool {symbol} gevalideerd")
    return True

# Gebruik:
if await validate_symbol(account, "EURUSD"):
    # Trade plaatsen
    pass
```

### 3) Meerdere symbolen controleren

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Controleert welke symbolen bestaan"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Resultaten weergeven
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'bestaat' if exists else 'niet gevonden'}")

    return results

# Gebruik:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Geldige symbolen filteren

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Filtert niet-bestaande symbolen eruit"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} van {len(symbols)} symbolen zijn geldig")
    return valid_symbols

# Gebruik:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Custom-symbolen identificeren

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Haalt het symbooltype op (standard/custom/not found)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Gebruik:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"Type EURUSD: {symbol_type}")
```

---

## Veelvoorkomende patronen

### Snelle bestaanscontrole

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Snelle controle of een symbool bestaat"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Zie ook

* [symbols_total](./symbols_total.md) - Het totale aantal symbolen ophalen
* [symbol_name](./symbol_name.md) - Symboolnaam ophalen op index
* [symbol_select](./symbol_select.md) - Symbool toevoegen aan of verwijderen uit Market Watch
