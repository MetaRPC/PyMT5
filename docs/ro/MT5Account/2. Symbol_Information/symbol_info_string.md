# Citirea unei proprietăți text a instrumentului

> Citește o proprietate text a instrumentului ales.

**Date despre API:**

* **API de nivel jos:** `MT5Account.symbol_info_string(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.MarketInfo`
* **Definiție Protobuf:** `SymbolInfoString` (definită în `mt5-term-api-market-info.proto`)

### RPC

* **Serviciu:** `mt5_term_api.MarketInfo`
* **Metodă:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Client generat de nivel jos:** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Citește o singură proprietate text, cum ar fi DESCRIPTION, CURRENCY_BASE sau PATH.
* **De ce e utilă.** O poți folosi pentru codurile monedelor, descrieri și alte metadate.
* **Când o folosești.** Alege această metodă pentru o singură proprietate și `symbol_params_many()` pentru mai multe.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* citi descrierea și numele afișate pentru instrument;
* afla codurile monedelor de bază, de profit și de marjă;
* verifica poziția instrumentului în arborele de categorii;
* afla bursa și codul ISIN;
* citi formula și metadatele instrumentului;
* consulta datele despre bancă și țară.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**→ [Cum funcționează symbol_info_string](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Semnătura metodei

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Mesajul cererii:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Mesajul răspunsului:**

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

## 🔽 Parametri

| Parametru | Tip | Descriere |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol` | `str` (obligatoriu) | Numele instrumentului |
| `property` | `SymbolInfoStringProperty` (enumerare) | Proprietatea de citit (DESCRIPTION, PATH etc.) |
| `deadline` | `datetime` (opțional) | Termen-limită pentru apelul gRPC (dată și oră în UTC) |
| `cancellation_event` | `asyncio.Event` (opțional) | Eveniment pentru anularea operațiunii |

---

## ⬆️ Rezultat

| Câmp | Tip | Tip în Python | Descriere |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str` | Valoarea text a proprietății |

**Valoare returnată:** Metoda returnează un obiect `SymbolInfoStringData`. Câmpul `value` conține proprietatea cerută.

---

## 🧱 Enumerări din definițiile Protobuf

> În codul Python, folosește numele complet al enumerării din modulul `market_info_pb2`.

### `SymbolInfoStringProperty`

Definiție în `mt5-term-api-market-info.proto`.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | Activul suport al instrumentului |
| `SYMBOL_CATEGORY` | 1 | Categoria instrumentului |
| `SYMBOL_COUNTRY` | 2 | Țara asociată instrumentului |
| `SYMBOL_SECTOR_NAME` | 3 | Numele sectorului |
| `SYMBOL_INDUSTRY_NAME` | 4 | Numele industriei |
| `SYMBOL_CURRENCY_BASE` | 5 | Moneda de bază |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Moneda în care se calculează profitul |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Moneda în care se calculează marja |
| `SYMBOL_BANK` | 8 | Banca furnizoare de cotații |
| `SYMBOL_DESCRIPTION` | 9 | Descrierea instrumentului |
| `SYMBOL_EXCHANGE` | 10 | Numele bursei |
| `SYMBOL_FORMULA` | 11 | Formula instrumentului personalizat |
| `SYMBOL_ISIN` | 12 | Codul ISIN |
| `SYMBOL_PAGE` | 13 | Adresa paginii web |
| `SYMBOL_PATH` | 14 | Calea instrumentului în arborele de categorii |

**Utilizare în Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Citește descrierea instrumentului
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Descriere: {desc.value}")

# Citește perechea de monede
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Pereche: {base.value}/{profit.value}")
```

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` gestionează erorile gRPC temporare și poate restabili conexiunea.
* **Limită de timp:** Dacă `deadline` este `None`, apelul poate aștepta până la limita impusă de server, dacă există.
* **Acces la valoare:** Citește textul prin atributul `.value` al obiectului `SymbolInfoStringData`.
* **Monede:** CURRENCY_BASE, CURRENCY_PROFIT și CURRENCY_MARGIN sunt utile la calcularea marjei și profitului.
* **Formatul căii:** SYMBOL_PATH folosește bare oblice inverse, de exemplu `Forex\Majors\EURUSD`.
* **Valori goale:** Dacă brokerul nu a completat o proprietate, metoda poate returna un șir gol.
* **ISIN:** Codul este disponibil pentru titluri de valoare, cum ar fi acțiunile și obligațiunile.

---

## 🔗 Exemple de utilizare

### 1) Citește descrierea instrumentului

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Citește descrierea instrumentului
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Descriere: {result.value}")  # Exemplu de rezultat: Descriere: Euro vs US Dollar
```

### 2) Citește monedele de bază, de profit și de marjă

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Citește toate cele trei coduri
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

print(f"Monede asociate instrumentului XAUUSD:")
print(f"  Bază: {base.value}")      # XAU (aur)
print(f"  Moneda profitului: {profit.value}")  # USD
print(f"  Moneda marjei: {margin.value}")  # USD
```

### 3) Citește calea instrumentului și separă categoriile

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Separă segmentele căii
path = result.value
folders = path.split("\\")

print(f"Calea instrumentului: {path}")
print(f"Ierarhie: {' > '.join(folders)}")
# Rezultat: Ierarhie: Forex > Majors > EURUSD
```

### 4) Citește codul ISIN al unei acțiuni

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"Codul ISIN pentru AAPL: {result.value}")
else:
    print("Codul ISIN nu este disponibil")
```

### 5) Citește numele bursei

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Bursă: {result.value}")
```

### 6) Afișează metadatele instrumentului

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Afișează proprietățile text ale instrumentului."""

    # Citește descrierea
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Citește calea
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Citește monedele
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Metadatele instrumentului {symbol}:")
    print(f"  Descriere: {desc.value}")
    print(f"  Cale: {path.value}")
    print(f"  Moneda de bază: {base_curr.value}")
    print(f"  Moneda profitului: {profit_curr.value}")

# Exemplu de utilizare
await display_symbol_metadata(account, "EURUSD")
```

### 7) Citește descrierea cu termen-limită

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
    print(f"Descriere: {result.value}")
except Exception as e:
    print(f"Termen-limită depășit sau eroare: {e}")
```

---

## 📚 Vezi și

* [symbol_info_double](./symbol_info_double.md) — citește proprietăți de tip `double`.
* [symbol_info_integer](./symbol_info_integer.md) — citește proprietăți întregi.
* [symbol_params_many](./symbol_params_many.md) — citește parametrii instrumentelor într-un singur apel.
