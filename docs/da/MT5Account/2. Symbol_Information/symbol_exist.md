# Tjek om et symbol findes

> **Anmodning:** tjek om et symbol med det angivne navn findes på handelsplatformen.

**API-information:**

* **Low-level API:** `MT5Account.symbol_exist(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `SymbolExist` (defineret i `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Metode:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Low-level-klient (genereret):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Tjek om et symbol findes, og om det er standard eller custom.
* **Hvorfor du har brug for det.** Validér symbolnavne, før du handler eller forespørger data.
* **Hvornår det skal bruges.** Brug dette før handel eller før abonnement på symboldata.

---

## 🎯 Formål

Brug det til at validere symboler:

* Tjek om et symbol findes på platformen
* Identificér standard- vs custom-symboler
* Validér brugerinput
* Undgå fejl ved forespørgsel på ikke-eksisterende symboler
* Validering før handel

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [symbol_exist - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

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

**Request message:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Reply message:**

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

## 🔽 Input

| Parameter     | Type                    | Beskrivelse                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (påkrævet)        | Symbolnavn der skal tjekkes                             |
| `deadline`    | `datetime` (valgfri)    | Deadline for gRPC-kaldet (UTC-datetime)                 |
| `cancellation_event` | `asyncio.Event` (valgfri) | Event til at annullere operationen               |

---

## ⬆️ Output - `SymbolExistData`

| Felt        | Type   | Python-type | Beskrivelse                                      |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | True hvis symbolet findes                        |
| `is_custom` | `bool` | `bool`      | True hvis symbolet er custom (ikke standard)     |

---

## 🧩 Noter og tips

* **Automatisk genopkobling:** Indbygget beskyttelse mod forbigående gRPC-fejl.
* **Versalfølsom:** Symbolnavne skelner mellem store og små bogstaver.

---

## 🔗 Eksempler på brug

### 1) Tjek om et symbol findes

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD findes ({symbol_type})")
    else:
        print("[ERROR] EURUSD findes ikke")
```

### 2) Validér symbol før handel

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Validér at symbolet findes før handel"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] Symbolet {symbol} findes ikke")
        return False

    print(f"[OK] Symbolet {symbol} er valideret")
    return True

# Brug:
if await validate_symbol(account, "EURUSD"):
    # Placér handel
    pass
```

### 3) Tjek flere symboler

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Tjek hvilke symboler der findes"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Udskriv resultater
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'findes' if exists else 'ikke fundet'}")

    return results

# Brug:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Filtrér gyldige symboler

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Filtrér ikke-eksisterende symboler fra"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} af {len(symbols)} symboler er gyldige")
    return valid_symbols

# Brug:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Identificér custom-symboler

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Hent symboltype (standard/custom/ikke fundet)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Brug:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"EURUSD-type: {symbol_type}")
```

---

## Almindelige mønstre

### Hurtigt tjek af eksistens

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Hurtigt tjek af om et symbol findes"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Se også

* [symbols_total](./symbols_total.md) - Hent det samlede antal symboler
* [symbol_name](./symbol_name.md) - Hent symbolnavn ud fra indeks
* [symbol_select](./symbol_select.md) - Tilføj/fjern symbol fra Market Watch
