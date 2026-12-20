# Pobieranie wartości tick i rozmiaru kontraktu dla symboli

> **Żądanie:** informacje o wartości tick i rozmiarze kontraktu dla wielu symboli.

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.tick_value_with_size(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.AccountHelper`
* **Definicja proto:** `TickValueWithSize` (zdefiniowana w `mt5-term-api-account-helper.proto`)
* **Enumy w tej metodzie:** 0 enumów (prosta struktura danych)

### RPC

* **Usługa:** `mt5_term_api.AccountHelper`
* **Metoda:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Klient niskiego poziomu (generowany):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 Tylko najważniejsze

* **Co to jest.** Pobierz wartości tick i rozmiary kontraktów dla wielu symboli w jednym wywołaniu.
* **Dlaczego jest potrzebne.** Obliczaj wartość pozycji, wymagania depozytu i zysk/stratę w walucie konta.
* **Kiedy używać.** Używaj przed handlem, aby poznać wartość tick i rozmiar kontraktu do obliczenia ryzyka.

---

## 🎯 Cel

Użyj tego, aby uzyskać kluczowe parametry handlowe:

* Pobierz wartość tick (wartość ruchu o jeden tick)
* Pobierz rozmiar tick (minimalna zmiana ceny)
* Pobierz rozmiar kontraktu (rozmiar lota)
* Oblicz zysk/stratę na tick
* Poznaj wymagania depozytu
* Wydajnie odpytuj wiele symboli wsadowo

---

## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
**-> [tick_value_with_size - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## Sygnatura metody

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**Wiadomość żądania:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Wiadomość odpowiedzi:**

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

## 🔽 Dane wejściowe

| Parameter     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (wymagane)  | Lista nazw symboli do odpytania                         |
| `deadline`    | `datetime` (opcjonalnie)| Termin dla wywołania gRPC (data i czas UTC)            |
| `cancellation_event` | `asyncio.Event` (opcjonalnie) | Zdarzenie anulujące operację                 |

**Użycie:**

```python
from datetime import datetime, timedelta, timezone

# Odpytaj wiele symboli
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ Dane wyjściowe - `TickValueWithSizeData`

| Field                    | Type                      | Python Type            | Description                              |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | Lista informacji o wartości/rozmiarze tick dla każdego symbolu |

**Każdy TickSizeSymbol zawiera:**

| Field                  | Type     | Python Type | Description                                          |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | Indeks w zestawie wyników                            |
| `Name`                 | `string` | `str`       | Nazwa symbolu                                        |
| `TradeTickValue`       | `double` | `float`     | Wartość tick (zarówno dla zysku, jak i straty)       |
| `TradeTickValueProfit` | `double` | `float`     | Wartość tick dla obliczania zysku                    |
| `TradeTickValueLoss`   | `double` | `float`     | Wartość tick dla obliczania straty                   |
| `TradeTickSize`        | `double` | `float`     | Minimalna zmiana ceny (rozmiar tick)                 |
| `TradeContractSize`    | `double` | `float`     | Rozmiar kontraktu (rozmiar lota, np. 100000 dla EURUSD) |

---

## 🧩 Uwagi i wskazówki

* **Zapytanie wsadowe:** odpytuj wiele symboli w jednym wywołaniu dla wydajności.
* **Wartość tick:** wartość w walucie konta jednego ruchu o tick.
* **Rozmiar kontraktu:** rozmiar jednego standardowego lota (np. 100000 jednostek dla EURUSD).
* **Obliczanie zysku/straty:** użyj wartości tick i rozmiaru tick do obliczenia P/L na pip/tick.
* **Automatyczne ponowne połączenie:** wbudowana ochrona przed przejściowymi błędami gRPC.
* **Wymagane połączenie:** najpierw wywołaj `connect_by_host_port()` lub `connect_by_server_name()`.
* **Bezpieczeństwo wątków:** można bezpiecznie wywoływać równolegle z wielu zadań asyncio.

---

## 🔗 Przykłady użycia

### 1) Pobierz wartości tick dla wielu symboli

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
            print(f"  Wartość tick: ${info.TradeTickValue:.2f}")
            print(f"  Rozmiar tick: {info.TradeTickSize}")
            print(f"  Rozmiar kontraktu: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Oblicz zysk na pip

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Oblicz zysk na pip dla podanego symbolu i wolumenu"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Nie znaleziono symbolu {symbol}")

    info = data.symbol_tick_size_infos[0]

    # Oblicz zysk na pip (zakładając 10 ticków na pip dla większości par)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Wolumen: {lots} lots")
    print(f"  Zysk na pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# Użycie:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) Oblicz wymagany depozyt

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """Oblicz wymagany depozyt dla pozycji"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Nie znaleziono symbolu {symbol}")

    info = data.symbol_tick_size_infos[0]

    # Depozyt = (Rozmiar kontraktu * Loty * Cena) / Dźwignia
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Obliczanie depozytu dla {symbol}:")
    print(f"  Wolumen: {lots} lots")
    print(f"  Cena: {price}")
    print(f"  Dźwignia: 1:{leverage}")
    print(f"  Rozmiar kontraktu: {info.TradeContractSize:.0f}")
    print(f"  Wymagany depozyt: ${margin:.2f}")

    return margin

# Użycie:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) Pobierz informacje o tick dla wszystkich głównych par

```python
async def get_major_pairs_info(account: MT5Account):
    """Pobierz informacje o wartości tick dla głównych par walutowych"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nInformacje o tickach głównych par:")
    print(f"{'Symbol':<10} {'Wartość tick':<12} {'Rozmiar tick':<12} {'Rozmiar kontraktu':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Użycie:
await get_major_pairs_info(account)
```

### 5) Oblicz wartość pozycji

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Oblicz całkowitą wartość pozycji"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Nie znaleziono symbolu {symbol}")

    info = data.symbol_tick_size_infos[0]

    # Wartość pozycji = Rozmiar kontraktu * Loty * Cena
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

    print(f"\nObliczanie wartości pozycji:")
    print(f"  Symbol: {symbol}")
    print(f"  Wolumen: {lots} lots")
    print(f"  Cena: {price}")
    print(f"  Rozmiar kontraktu: {info.TradeContractSize:.0f}")
    print(f"  Wartość pozycji: ${position_value:,.2f}")

    return result

# Użycie:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) Porównaj wartości tick między symbolami

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """Porównaj wartości tick dla wielu symboli"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Sortuj według wartości tick
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nSymbole posortowane według wartości tick:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} na tick")

    return sorted_infos

# Użycie:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) Oblicz dystans Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Oblicz maksymalny dystans SL dla podanej maksymalnej straty"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Nie znaleziono symbolu {symbol}")

    info = data.symbol_tick_size_infos[0]

    # Oblicz dozwolone pipy
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nObliczanie Stop Loss dla {symbol}:")
    print(f"  Wolumen: {lots} lots")
    print(f"  Maksymalna strata: ${max_loss:.2f}")
    print(f"  Zysk na pip: ${profit_per_pip:.2f}")
    print(f"  Maksymalny dystans SL: {max_pips:.1f} pips")

    return max_pips

# Użycie:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) Zweryfikuj istnienie symboli

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Sprawdź, które symbole są prawidłowe i dostępne"""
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

    print(f"\nWalidacja symboli:")
    print(f"  Prawidłowe symbole: {valid}")
    if invalid:
        print(f"  Nieprawidłowe symbole: {invalid}")

    return result

# Użycie:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## Typowe wzorce

### Pobierz wartość tick dla pojedynczego symbolu

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Pobierz wartość tick dla pojedynczego symbolu"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### Oblicz ryzyko na pozycję

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Oblicz kwotę ryzyka dla pozycji ze SL"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 Zobacz także

* [opened_orders](./opened_orders.md) - Pobierz aktualnie otwarte pozycje
* [positions_total](./positions_total.md) - Pobierz liczbę otwartych pozycji
