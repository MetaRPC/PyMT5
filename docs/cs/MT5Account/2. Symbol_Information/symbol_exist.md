# Kontrola existence symbolu

> **Požadavek:** zkontrolujte, zda symbol se zadaným názvem existuje na obchodní platformě.

**Informace o API:**

* **Nízkoúrovňové API:** `MT5Account.symbol_exist(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.MarketInfo`
* **Definice proto:** `SymbolExist` (definováno v `mt5-term-api-market-info.proto`)

### RPC

* **Služba:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Nízkoúrovňový klient (vygenerovaný):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 Jen to podstatné

* **Co to je.** Kontrola, zda symbol existuje a zda je standardní nebo custom.
* **Proč to potřebujete.** Ověření názvů symbolů před obchodováním nebo dotazováním na data.
* **Kdy to použít.** Použijte před obchodováním nebo odběrem dat symbolu.

---

## 🎯 Účel

Použijte to k ověřování symbolů:

* Kontrola, zda symbol existuje na platformě
* Rozlišení standardních a custom symbolů
* Ověření vstupu od uživatele
* Předcházení chybám při dotazování na neexistující symboly
* Validace před obchodem

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**-> [symbol_exist - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Signatura metody

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Zpráva požadavku:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Zpráva odpovědi:**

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

## 🔽 Vstup

| Parametr      | Typ                     | Popis                                                   |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (povinné)         | Název symbolu ke kontrole                               |
| `deadline`    | `datetime` (volitelné)  | Deadline pro volání gRPC (UTC datetime)                 |
| `cancellation_event` | `asyncio.Event` (volitelné) | Událost pro zrušení operace                      |

---

## ⬆️ Výstup - `SymbolExistData`

| Pole        | Typ    | Python Type | Popis                                            |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | True, pokud symbol existuje                       |
| `is_custom` | `bool` | `bool`      | True, pokud je symbol custom (nikoliv standardní) |

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Vestavěná ochrana proti přechodným chybám gRPC.
* **Rozlišuje velikost písmen:** Názvy symbolů rozlišují velká a malá písmena.

---

## 🔗 Příklady použití

### 1) Kontrola, zda symbol existuje

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD existuje ({symbol_type})")
    else:
        print("[ERROR] EURUSD neexistuje")
```

### 2) Ověření symbolu před obchodováním

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Ověří, že symbol existuje před obchodováním"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] Symbol {symbol} neexistuje")
        return False

    print(f"[OK] Symbol {symbol} ověřen")
    return True

# Použití:
if await validate_symbol(account, "EURUSD"):
    # Zadání obchodu
    pass
```

### 3) Kontrola více symbolů

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Zkontroluje, které symboly existují"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Výpis výsledků
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'existuje' if exists else 'nenalezen'}")

    return results

# Použití:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Filtrování platných symbolů

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Odfiltruje neexistující symboly"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} z {len(symbols)} symbolů je platných")
    return valid_symbols

# Použití:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Rozlišení custom symbolů

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Získá typ symbolu (standard/custom/nenalezen)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Použití:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"Typ EURUSD: {symbol_type}")
```

---

## Běžné vzory

### Rychlá kontrola existence

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Rychlá kontrola, zda symbol existuje"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Viz také

* [symbols_total](./symbols_total.md) - Získání celkového počtu symbolů
* [symbol_name](./symbol_name.md) - Získání názvu symbolu podle indexu
* [symbol_select](./symbol_select.md) - Přidání/odebrání symbolu z Market Watch
