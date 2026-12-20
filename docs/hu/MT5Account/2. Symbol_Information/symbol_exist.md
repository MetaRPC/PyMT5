# Szimbólum létezésének ellenőrzése

> **Kérés:** ellenőrzi, hogy a megadott névvel rendelkező szimbólum létezik-e a kereskedési platformon.

**API információk:**

* **Alacsony szintű API:** `MT5Account.symbol_exist(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.MarketInfo`
* **Proto definíció:** `SymbolExist` (definiálva: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Alacsony szintű kliens (generált):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Ellenőrzi, hogy a szimbólum létezik-e, és standard vagy egyéni-e.
* **Miért kell.** Szimbólumnevek validálása kereskedés vagy adatlekérés előtt.
* **Mikor használd.** Kereskedés vagy szimbólumadat-feliratkozás előtt.

---

## 🎯 Cél

Szimbólumok validálására:

* Létezik-e a szimbólum a platformon
* Standard vs. egyéni szimbólum azonosítása
* Felhasználói bemenet ellenőrzése
* Hibák elkerülése nem létező szimbólumok lekérdezésekor
* Kereskedés előtti validálás

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [symbol_exist – hogyan működik](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Metódus szignatúra

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Kérés üzenet:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Válasz üzenet:**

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

## 🔽 Bemenet

| Paraméter     | Típus                    | Leírás                                             |
| ------------- | ------------------------ | -------------------------------------------------- |
| `symbol`      | `str` (kötelező)         | Ellenőrizendő szimbólumnév                        |
| `deadline`    | `datetime` (opcionális)  | A gRPC hívás határideje (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (opcionális) | Művelet megszakítására szolgáló esemény     |

---

## ⬆️ Kimenet – `SymbolExistData`

| Mező        | Típus  | Python típus | Leírás                                      |
| ----------- | ------ | ------------ | ------------------------------------------- |
| `exists`    | `bool` | `bool`       | True, ha a szimbólum létezik                |
| `is_custom` | `bool` | `bool`       | True, ha egyéni (nem standard) szimbólum    |

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** Beépített védelem átmeneti gRPC hibák ellen.
* **Kis- és nagybetű érzékeny:** A szimbólumnevek case-sensitive-ek.

---

## 🔗 Használati példák

### 1) Szimbólum létezésének ellenőrzése

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD exists ({symbol_type})")
    else:
        print("[ERROR] EURUSD does not exist")
```

### 2) Szimbólum validálása kereskedés előtt

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Szimbólum létezésének ellenőrzése kereskedés előtt"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] Symbol {symbol} does not exist")
        return False

    print(f"[OK] Symbol {symbol} validated")
    return True

# Használat:
if await validate_symbol(account, "EURUSD"):
    # Kereskedés küldése
    pass
```

### 3) Több szimbólum ellenőrzése

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Mely szimbólumok léteznek"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Eredmények kiírása
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'exists' if exists else 'not found'}")

    return results

# Használat:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Érvényes szimbólumok szűrése

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Nem létező szimbólumok kiszűrése"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} of {len(symbols)} symbols are valid")
    return valid_symbols

# Használat:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Egyéni szimbólumok azonosítása

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Szimbólum típusa (standard/egyéni/nem található)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Használat:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"EURUSD type: {symbol_type}")
```

---

## Gyakori minták

### Gyors létezés-ellenőrzés

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Gyors ellenőrzés: létezik-e a szimbólum"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Lásd még

* [symbols_total](./symbols_total.md) – Összes szimbólum száma
* [symbol_name](./symbol_name.md) – Szimbólumnév index alapján
* [symbol_select](./symbol_select.md) – Szimbólum hozzáadása/eltávolítása a Market Watch-ból