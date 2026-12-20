# Získání vlastnosti symbolu typu string

> **Požadavek:** získání hodnoty vlastnosti typu string pro symbol.

**Informace o API:**

* **API nízké úrovně:** `MT5Account.symbol_info_string(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **Služba gRPC:** `mt5_term_api.MarketInfo`
* **Definice proto:** `SymbolInfoString` (definováno v `mt5-term-api-market-info.proto`)

### RPC

* **Služba:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Klient nízké úrovně (vygenerovaný):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 Jen to nejdůležitější

* **Co to je.** Získání jedné hodnoty vlastnosti typu string pro symbol (DESCRIPTION, CURRENCY_BASE, PATH atd.).
* **Proč to potřebujete.** Získáte konkrétní textové vlastnosti symbolu, jako jsou kódy měn, popisy a metadata.
* **Kdy použít.** Pro více vlastností použijte `symbol_params_many()`. Tuto metodu použijte pro dotazy na jednu vlastnost.

---

## 🎯 Účel

Použijte ji pro dotazování na konkrétní textové vlastnosti symbolu:

* Získání popisu symbolu a zobrazovaných názvů
* Získání kódů měn (base, profit, margin)
* Kontrola cesty symbolu a jeho kategorizace
* Získání informací o burze a kódu ISIN
* Dotazování na vzorec symbolu a metadata
* Kontrola informací o bance a zemi

---

## 📚 Tutoriál

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**-> [symbol_info_string - Jak to funguje](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Signatura metody

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Zpráva požadavku:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Zpráva odpovědi:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 Vstup

| Parametr    | Typ                              | Popis                                          |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (povinné)                  | Název symbolu                                  |
| `property`  | `SymbolInfoStringProperty` (enum) | Vlastnost k získání (DESCRIPTION, PATH atd.)  |
| `deadline`    | `datetime` (volitelné)             | Deadline pro volání gRPC (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (volitelné) | Událost pro zrušení operace |

---

## ⬆️ Výstup

| Pole    | Typ      | Typ v Pythonu | Popis                              |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | Řetězcová hodnota vlastnosti       |

**Návratová hodnota:** Metoda vrací objekt `SymbolInfoStringData` s polem `value` obsahujícím požadovanou vlastnost.

---

## 🧱 Související enumy (z proto)

> **Poznámka:** V kódu v Pythonu používejte plnou cestu k enumu z modulu market_info.

### `SymbolInfoStringProperty`

Definováno v `mt5-term-api-market-info.proto`.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | Základ symbolu |
| `SYMBOL_CATEGORY` | 1 | Kategorie symbolu |
| `SYMBOL_COUNTRY` | 2 | Země symbolu |
| `SYMBOL_SECTOR_NAME` | 3 | Název sektoru |
| `SYMBOL_INDUSTRY_NAME` | 4 | Název odvětví |
| `SYMBOL_CURRENCY_BASE` | 5 | Základní měna |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Zisková měna |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Měna marže |
| `SYMBOL_BANK` | 8 | Dodavatelská banka |
| `SYMBOL_DESCRIPTION` | 9 | Popis symbolu |
| `SYMBOL_EXCHANGE` | 10 | Název burzy |
| `SYMBOL_FORMULA` | 11 | Vzorec pro vlastní symboly |
| `SYMBOL_ISIN` | 12 | Kód ISIN |
| `SYMBOL_PAGE` | 13 | URL webové stránky |
| `SYMBOL_PATH` | 14 | Cesta symbolu ve stromu symbolů |

**Použití v Pythonu:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Získání popisu symbolu
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Popis: {desc.value}")

# Získání měnového páru
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Pár: {base.value}/{profit.value}")
```

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Vestavěná ochrana proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Výchozí timeout:** Pokud je `deadline` `None`, metoda bude čekat neomezeně dlouho (nebo do vypršení časového limitu serveru).
* **Přístup k hodnotě:** Vrácený objekt `SymbolInfoStringData` má pole `.value` obsahující řetězec.
* **Vlastnosti měn:** CURRENCY_BASE, CURRENCY_PROFIT a CURRENCY_MARGIN jsou klíčové pro výpočty marže a zisku.
* **Formát cesty:** SYMBOL_PATH používá jako oddělovače zpětná lomítka (např. "Forex\\Majors\\EURUSD").
* **Prázdné hodnoty:** Některé vlastnosti mohou vrátit prázdné řetězce, pokud je broker nenastavil.
* **Kódy ISIN:** Dostupné pouze pro cenné papíry jako akcie a dluhopisy.

---

## 🔗 Příklady použití

### 1) Získání popisu symbolu

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Získání popisu symbolu
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Popis: {result.value}")  # Výstup: Popis: Euro vs US Dollar
```

### 2) Získání měnové trojice (base, profit, margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Získání všech tří kódů měn
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"Měny XAUUSD:")
print(f"  Základní: {base.value}")   # XAU (zlato)
print(f"  Zisková: {profit.value}")  # USD
print(f"  Marže: {margin.value}")    # USD
```

### 3) Získání cesty symbolu a rozparsování hierarchie

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Rozparsování hierarchie cesty
path = result.value
folders = path.split("\\")

print(f"Cesta symbolu: {path}")
print(f"Hierarchie: {' > '.join(folders)}")
# Výstup: Hierarchie: Forex > Majors > EURUSD
```

### 4) Získání kódu ISIN pro akcie

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"ISIN AAPL: {result.value}")
else:
    print("ISIN není k dispozici")
```

### 5) Získání názvu burzy

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Burza: {result.value}")
```

### 6) Zobrazení metadat symbolu

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Zobrazení kompletních textových metadat symbolu"""

    # Získání popisu
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Získání cesty
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Získání měn
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Metadata symbolu: {symbol}")
    print(f"  Popis: {desc.value}")
    print(f"  Cesta: {path.value}")
    print(f"  Základní měna: {base_curr.value}")
    print(f"  Zisková měna: {profit_curr.value}")

# Použití
await display_symbol_metadata(account, "EURUSD")
```

### 7) Získání symbolu s timeoutem

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"Popis: {result.value}")
except Exception as e:
    print(f"Timeout nebo chyba: {e}")
```

---

## 📚 Související

* [symbol_info_double](./symbol_info_double.md) - Získání vlastností typu double
* [symbol_info_integer](./symbol_info_integer.md) - Získání vlastností typu integer
* [symbol_params_many](./symbol_params_many.md) - Získání všech parametrů symbolu najednou
