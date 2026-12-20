# Citirea valorii pasului de preț și a mărimii contractului

> Obține valoarea pasului de preț și mărimea contractului pentru mai multe instrumente.

**Date despre API:**

* **API de nivel jos:** `MT5Account.tick_value_with_size(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.AccountHelper`
* **Definiție Protobuf:** `TickValueWithSize` (definită în `mt5-term-api-account-helper.proto`)
* **Enumerări:** Metoda nu folosește enumerări.

### RPC

* **Serviciu:** `mt5_term_api.AccountHelper`
* **Metodă:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Client generat de nivel jos:** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Citește valoarea pasului de preț și mărimea contractului pentru mai multe instrumente într-un singur apel.
* **De ce e utilă.** Poți estima valoarea poziției, marja și rezultatul în moneda contului.
* **Când o folosești.** Înainte de tranzacționare, când evaluezi volumul și riscul unei poziții.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* afla valoarea monetară a unui pas de preț;
* afla variația minimă a prețului;
* citi mărimea contractului pentru un lot;
* calcula profitul sau pierderea per pas de preț;
* estima marja necesară;
* interoga simultan mai multe instrumente.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**→ [Cum funcționează tick_value_with_size](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## Semnătura metodei

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**Mesajul cererii:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Mesajul răspunsului:**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 Parametri

| Parametru | Tip | Descriere |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols` | `list[str]` (obligatoriu) | Numele instrumentelor de interogat |
| `deadline` | `datetime` (opțional) | Termen-limită pentru apelul gRPC (dată și oră în UTC) |
| `cancellation_event` | `asyncio.Event` (opțional) | Eveniment pentru anularea operațiunii |

**Utilizare:**

```python
from datetime import datetime, timedelta, timezone

# Interoghează mai multe instrumente
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ Rezultat: `TickValueWithSizeData`

| Câmp | Tip | Tip în Python | Descriere |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | Datele despre pasul de preț pentru fiecare instrument |

**Câmpurile fiecărui obiect TickSizeSymbol:**

| Câmp | Tip | Tip în Python | Descriere |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index` | `int32` | `int` | Indexul în lista de rezultate |
| `Name` | `string` | `str` | Numele instrumentului |
| `TradeTickValue` | `double` | `float` | Valoarea unui pas de preț |
| `TradeTickValueProfit` | `double` | `float` | Valoarea pasului de preț folosită la calculul profitului |
| `TradeTickValueLoss` | `double` | `float` | Valoarea pasului de preț folosită la calculul pierderii |
| `TradeTickSize` | `double` | `float` | Variația minimă a prețului |
| `TradeContractSize` | `double` | `float` | Mărimea contractului pentru un lot, de exemplu 100.000 de unități pentru EURUSD |

---

## 🧩 Detalii de utilizare

* **Interogare în lot:** Cere date pentru toate instrumentele necesare într-un singur apel.
* **Valoarea pasului de preț:** Suma în moneda contului corespunzătoare unei variații de un pas.
* **Mărimea contractului:** Numărul de unități dintr-un lot standard, de exemplu 100.000 pentru EURUSD.
* **Profit și pierdere:** Folosește valoarea și mărimea pasului de preț pentru a estima rezultatul per pip sau per pas.
* **Reconectare automată:** Clientul poate restabili conexiunea după erori gRPC temporare.
* **Conectare:** Apelează mai întâi `connect_by_host_port()` sau `connect_by_server_name()`.
* **Concurență:** Metoda poate fi apelată simultan din mai multe sarcini `asyncio`.

---

## 🔗 Exemple de utilizare

### 1) Citește datele pentru mai multe instrumente

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  Valoarea pasului de preț: ${info.TradeTickValue:.2f}")
            print(f"  Pas de preț: {info.TradeTickSize}")
            print(f"  Mărimea contractului: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Calculează profitul per pip

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Calculează profitul per pip pentru instrumentul și volumul date."""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Instrumentul {symbol} nu a fost găsit")

    info = data.symbol_tick_size_infos[0]

    # Exemplul presupune că un pip corespunde la 10 pași de preț
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Volum: {lots} loturi")
    print(f"  Profit per pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# Exemplu de utilizare:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) Estimează marja necesară

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """Estimează marja necesară pentru o poziție."""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Instrumentul {symbol} nu a fost găsit")

    info = data.symbol_tick_size_infos[0]

    # Marjă estimată = (mărimea contractului × loturi × preț) / levier
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Marjă estimată pentru {symbol}:")
    print(f"  Volum: {lots} loturi")
    print(f"  Preț: {price}")
    print(f"  Levier: 1:{leverage}")
    print(f"  Mărimea contractului: {info.TradeContractSize:.0f}")
    print(f"  Marjă necesară: ${margin:.2f}")

    return margin

# Exemplu de utilizare:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) Citește datele pentru perechile valutare principale

```python
async def get_major_pairs_info(account: MT5Account):
    """Citește valorile pasului de preț pentru perechile valutare principale."""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nDate despre perechile valutare principale:")
    print(f"{'Simbol':<10} {'Valoare pas':<12} {'Pas de preț':<12} {'Mărime contract':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Exemplu de utilizare:
await get_major_pairs_info(account)
```

### 5) Calculează valoarea poziției

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Calculează valoarea totală a poziției."""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Instrumentul {symbol} nu a fost găsit")

    info = data.symbol_tick_size_infos[0]

    # Valoarea poziției = mărimea contractului × loturi × preț
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "lots": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\nCalculul valorii poziției:")
    print(f"  Simbol: {symbol}")
    print(f"  Volum: {lots} loturi")
    print(f"  Preț: {price}")
    print(f"  Mărimea contractului: {info.TradeContractSize:.0f}")
    print(f"  Valoarea poziției: ${position_value:,.2f}")

    return result

# Exemplu de utilizare:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) Compară valorile pasului de preț

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """Compară valorile pasului de preț pentru mai multe instrumente."""
    data = await account.tick_value_with_size(symbols=symbols)

    # Sortează după valoarea pasului de preț
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nInstrumente sortate după valoarea pasului de preț:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} per pas de preț")

    return sorted_infos

# Exemplu de utilizare:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) Calculează distanța până la Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Calculează distanța maximă până la SL pentru pierderea admisă."""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Instrumentul {symbol} nu a fost găsit")

    info = data.symbol_tick_size_infos[0]

    # Calculează distanța admisă în pips
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nCalculul distanței până la Stop Loss pentru {symbol}:")
    print(f"  Volum: {lots} loturi")
    print(f"  Pierdere maximă: ${max_loss:.2f}")
    print(f"  Profit per pip: ${profit_per_pip:.2f}")
    print(f"  Distanță maximă până la SL: {max_pips:.1f} pips")

    return max_pips

# Exemplu de utilizare:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) Verifică dacă instrumentele sunt disponibile

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Verifică ce instrumente din listă sunt disponibile."""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\nVerificarea instrumentelor:")
    print(f"  Instrumente disponibile: {valid}")
    if invalid:
        print(f"  Instrumente indisponibile: {invalid}")

    return result

# Exemplu de utilizare:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## Situații frecvente

### Citirea valorii pasului de preț pentru un instrument

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Citește valoarea pasului de preț pentru un singur instrument."""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### Calculul riscului pentru o poziție

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Estimează suma riscată pentru o poziție cu Stop Loss."""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 Vezi și

* [opened_orders](./opened_orders.md) — consultă pozițiile deschise.
* [positions_total](./positions_total.md) — numără pozițiile deschise.
