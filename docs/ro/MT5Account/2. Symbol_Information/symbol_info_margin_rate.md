# Citirea coeficienților de marjă ai instrumentului

> Citește coeficienții marjei pentru instrumentul și tipul de ordin specificate.

**Date despre API:**

* **API de nivel jos:** `MT5Account.symbol_info_margin_rate(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.MarketInfo`
* **Definiție Protobuf:** `SymbolInfoMarginRate` (definit în `mt5-term-api-market-info.proto`)

### RPC

* **Serviciu:** `mt5_term_api.MarketInfo`
* **Metodă:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Client generat de nivel jos:** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Returnează coeficienții marjei inițiale și de menținere.
* **De ce e utilă.** Poți estima marja necesară înainte de a plasa un ordin.
* **Când o folosești.** Înainte de tranzacționare, mai ales dacă vrei să compari cerințele pentru BUY și SELL.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* estima marja necesară înainte de a deschide o poziție;
* compara cerințele de marjă pentru ordinele BUY și SELL;
* estima influența levierului asupra marjei;
* verifica marja disponibilă înainte de tranzacționare;
* compara cerințele de marjă pentru mai multe instrumente;
* alege volumul poziției în funcție de marja disponibilă.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**-> [symbol_info_margin_rate— cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Semnătura metodei

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Mesajul cererii:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Mesajul răspunsului:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 Parametri

| Parametru    | Tip                      | Descriere                           |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol` | `str` (obligatoriu) | Numele instrumentului |
| `order_type` | `ENUM_ORDER_TYPE` (enumerare) | Tipul ordinului (BUY, SELL etc.) |
| `deadline`    | `datetime` (opțional)   | Termen-limită pentru apelul gRPC (dată și oră în UTC) |
| `cancellation_event` | `asyncio.Event` (opțional) | Eveniment pentru anularea operațiunii |

---

## ⬆️ Rezultat

| Câmp                      | Tip      | Tip în Python | Descriere                     |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate` | `double` | `float` | Coeficientul marjei inițiale |
| `maintenance_margin_rate` | `double` | `float` | Coeficientul marjei de menținere |

**Valoare returnată:** Metoda returnează un obiect `SymbolInfoMarginRateData` cu coeficienții marjei.

---

## 🧱 Enumerări din definițiile Protobuf

> În Python, folosește numele complet al enumerării din modulul Protobuf pentru informații de piață.

### `ENUM_ORDER_TYPE`

Definiție în `mt5-term-api-market-info.proto`.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | Ordin de cumpărare la piață |
| `ORDER_TYPE_SELL` | 1 | Ordin de vânzare la piață |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Ordin în așteptare Buy Limit |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Ordin în așteptare Sell Limit |
| `ORDER_TYPE_BUY_STOP` | 4 | Ordin în așteptare Buy Stop |
| `ORDER_TYPE_SELL_STOP` | 5 | Ordin în așteptare Sell Stop |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordin în așteptare Buy Stop Limit |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordin în așteptare Sell Stop Limit |
| `ORDER_TYPE_CLOSE_BY` | 8 | Închidere printr-o poziție opusă |

**Utilizare în Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Citește coeficienții de marjă pentru ordinele BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Coeficientul marjei inițiale: {rates.initial_margin_rate}")
print(f"Coeficientul marjei de menținere: {rates.maintenance_margin_rate}")
```

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` poate restabili conexiunea după erori gRPC temporare.
* **Limită de timp:** Dacă `deadline` este `None`, apelul poate aștepta până la limita impusă de server, dacă există.
* **Semnificația coeficienților:**
  - **Marja inițială:** Coeficientul se aplică la deschiderea unei poziții.
  - **Marja de menținere:** Coeficientul se folosește pentru marja unei poziții deja deschise.
* **Direcția ordinului:** BUY și SELL pot avea coeficienți diferiți pentru același instrument.
* **Conturi cu hedging:** Coeficienții pentru BUY și SELL sunt adesea egali.
* **Conturi cu netting:** Calculul marjei poate depinde de direcția poziției.
* **Estimare:** Exemplul folosește formula (mărimea contractului × volum × preț) × coeficientul marjei. Pentru cerința calculată de terminal, folosește `order_calc_margin()`.
* **UUID:** Serverul generează identificatorul instanței terminalului dacă nu îl transmiți.
  Pentru a-l stabili explicit, de exemplu la lucrul cu fluxuri, transmite `id_=uuid4()` constructorului.
  
---

## 🔗 Exemple de utilizare

### 1) Citește coeficienții marjei pentru un ordin BUY

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Citește coeficienții pentru ordinul BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Coeficienții marjei pentru un ordin BUY:")
print(f"  Inițială: {rates.initial_margin_rate}")
print(f"  De menținere: {rates.maintenance_margin_rate}")
```

### 2) Compară coeficienții pentru BUY și SELL

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Citește coeficienții pentru BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Citește coeficienții pentru SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Coeficienții marjei pentru XAUUSD:")
print(f"  BUY  — inițială: {buy_rates.initial_margin_rate}, de menținere: {buy_rates.maintenance_margin_rate}")
print(f"  SELL — inițială: {sell_rates.initial_margin_rate}, de menținere: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Coeficienții sunt egali pentru ambele direcții")
else:
    print("  Coeficienții diferă. Verifică tipul contului.")
```

### 3) Estimează marja necesară înainte de tranzacționare

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Estimează marja necesară pentru deschiderea unei poziții."""

    # Citește coeficienții de marjă
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # Citește mărimea contractului
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Citește prețul curent: ASK pentru BUY, BID pentru SELL
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # Calculează marja estimată
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# Exemplu de utilizare
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Marjă estimată pentru un ordin BUY de 1 lot EURUSD: ${margin:.2f}")
```

### 4) Verifică dacă marja disponibilă este suficientă

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Verifică dacă marja disponibilă acoperă necesarul estimat."""

    # Calculează marja necesară cu funcția din exemplul anterior
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Citește marja disponibilă
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Compară valorile
    if free_margin >= required_margin:
        print(f"[OK] Marjă suficientă:")
        print(f"  Necesară: ${required_margin:.2f}")
        print(f"  Disponibilă: ${free_margin:.2f}")
        return True
    else:
        print(f"[EROARE] Marjă insuficientă:")
        print(f"  Necesară: ${required_margin:.2f}")
        print(f"  Disponibilă: ${free_margin:.2f}")
        print(f"  Deficit: ${required_margin - free_margin:.2f}")
        return False

# Exemplu de utilizare
if await can_open_position(account, "EURUSD", 2.0):
    print("Conform estimării, marja disponibilă acoperă deschiderea poziției de 2 loturi")
```

### 5) Citește coeficienții cu termen-limită

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Stabilește termenul-limită
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Coeficientul marjei inițiale: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Termen-limită depășit sau eroare: {e}")
```

### 6) Compară cerințele de marjă pentru mai multe instrumente

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """Compară coeficienții de marjă ai instrumentelor."""

    print(f"{'Simbol':<10} {'Coef. inițial':<15} {'Coef. de menținere':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} EROARE: {e}")

# Exemplu de utilizare
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 Vezi și

* [symbol_info_double](./symbol_info_double.md) — citește mărimea contractului, prețurile și alte proprietăți numerice.
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) — calculează marja pentru parametrii unui ordin.
* [account_info_double](../1. Account_Information/account_info_double.md) — citește datele despre marja contului.
