# Verificarea existenței unui instrument

> Verifică dacă terminalul recunoaște instrumentul cu numele indicat.

**Date despre API:**

* **API de nivel jos:** `MT5Account.symbol_exist(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.MarketInfo`
* **Definiție Protobuf:** `SymbolExist` (definită în `mt5-term-api-market-info.proto`)

### RPC

* **Serviciu:** `mt5_term_api.MarketInfo`
* **Metodă:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Client generat de nivel jos:** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Verifică dacă instrumentul există și dacă este standard sau personalizat.
* **De ce e utilă.** Poți verifica numele înainte de a citi datele sau de a trimite un ordin.
* **Când o folosești.** Înainte de tranzacționare sau înainte de a te abona la date.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* verifica dacă instrumentul este disponibil în platformă;
* deosebi instrumentele standard de cele personalizate;
* valida numele introduse de utilizator;
* evita erorile la interogarea instrumentelor inexistente;
* valida instrumentele înainte de tranzacționare.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**→ [Cum funcționează symbol_exist](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Semnătura metodei

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Mesajul cererii:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Mesajul răspunsului:**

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

## 🔽 Parametri

| Parametru | Tip | Descriere |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol` | `str` (obligatoriu) | Numele instrumentului de verificat |
| `deadline` | `datetime` (opțional) | Termen-limită pentru apelul gRPC (dată și oră în UTC) |
| `cancellation_event` | `asyncio.Event` (opțional) | Eveniment pentru anularea operațiunii |

---

## ⬆️ Rezultat: `SymbolExistData`

| Câmp | Tip | Tip în Python | Descriere |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists` | `bool` | `bool` | `True` dacă instrumentul există |
| `is_custom` | `bool` | `bool` | `True` dacă instrumentul este personalizat |

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** Clientul poate restabili conexiunea după erori gRPC temporare.
* **Majuscule și minuscule:** Numele instrumentelor țin cont de literele mari și mici.

---

## 🔗 Exemple de utilizare

### 1) Verifică dacă instrumentul există

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "personalizat" if data.is_custom else "standard"
        print(f"[OK] EURUSD există ({symbol_type})")
    else:
        print("[EROARE] EURUSD nu există")
```

### 2) Verifică instrumentul înainte de tranzacționare

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Verifică dacă instrumentul există înainte de a tranzacționa."""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[EROARE] Instrumentul {symbol} nu există")
        return False

    print(f"[OK] Instrumentul {symbol} există")
    return True

# Exemplu de utilizare:
if await validate_symbol(account, "EURUSD"):
    # Plasează ordinul
    pass
```

### 3) Verifică mai multe instrumente

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Verifică ce instrumente există."""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Afișează rezultatele
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[EROARE]"
        print(f"{status} {symbol}: {'există' if exists else 'nu a fost găsit'}")

    return results

# Exemplu de utilizare:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Păstrează doar instrumentele disponibile

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Elimină din listă instrumentele inexistente."""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] Sunt disponibile {len(valid_symbols)} din {len(symbols)} instrumente")
    return valid_symbols

# Exemplu de utilizare:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Identifică instrumentele personalizate

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Identifică instrumentul ca standard, personalizat sau indisponibil."""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "indisponibil"
    return "personalizat" if data.is_custom else "standard"

# Exemplu de utilizare:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"Tipul instrumentului EURUSD: {symbol_type}")
```

---

## Situații frecvente

### Verificare rapidă

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Verifică rapid dacă instrumentul există."""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Vezi și

* [symbols_total](./symbols_total.md) — numără instrumentele disponibile.
* [symbol_name](./symbol_name.md) — citește numele instrumentului după index.
* [symbol_select](./symbol_select.md) — adaugă sau scoate instrumentul din Market Watch.
