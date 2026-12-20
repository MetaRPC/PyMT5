# Pobieranie stawek depozytu symbolu

> **Żądanie:** pobierz stawki depozytu dla symbolu i typu zlecenia.

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.symbol_info_margin_rate(...)` (zdefiniowano w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.MarketInfo`
* **Definicja Proto:** `SymbolInfoMarginRate` (zdefiniowano w `mt5-term-api-market-info.proto`)

### RPC

* **Usługa:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Klient niskiego poziomu (wygenerowany):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 Tylko to, co najważniejsze

* **Czym jest.** Pobiera stawki depozytu początkowego i utrzymaniowego dla konkretnego symbolu i typu zlecenia.
* **Dlaczego jest potrzebna.** Obliczaj wymagania depozytowe przed składaniem zleceń, zrozum warunki dźwigni.
* **Kiedy używać.** Użyj przed handlem, aby oszacować potrzeby depozytowe, zwłaszcza dla różnych typów zleceń (BUY/SELL).

---

## 🎯 Cel

Użyj jej, aby odpytać wymagania depozytowe:

* Oblicz wymagany depozyt przed otwarciem pozycji
* Zrozum różnice depozytu między zleceniami BUY i SELL
* Oszacuj wpływ dźwigni na depozyt
* Zweryfikuj dostępny depozyt przed handlem
* Porównaj wymagania depozytowe między symbolami
* Planuj wielkość pozycji na podstawie dostępności depozytu

---

## 📚 Samouczek

Aby uzyskać szczegółowe wyjaśnienie linia po linii z przykładami, zobacz:
**-> [symbol_info_margin_rate - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Sygnatura metody

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Wiadomość żądania:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Wiadomość odpowiedzi:**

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

## 🔽 Dane wejściowe

| Parametr     | Typ                      | Opis                                  |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (required)         | Nazwa symbolu                         |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | Typ zlecenia (BUY, SELL itd.)         |
| `deadline`    | `datetime` (optional)   | Deadline dla wywołania gRPC (data i czas UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Zdarzenie do anulowania operacji |

---

## ⬆️ Wynik

| Pole                      | Typ      | Typ Python  | Opis                            |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | Stawka depozytu początkowego    |
| `maintenance_margin_rate` | `double` | `float`     | Stawka depozytu utrzymaniowego  |

**Wartość zwracana:** Metoda zwraca obiekt `SymbolInfoMarginRateData` z polami stawek depozytu.

---

## 🧱 Powiązane wyliczenia (z Proto)

> **Uwaga:** W kodzie Python użyj pełnej ścieżki enum z modułu market_info.

### `ENUM_ORDER_TYPE`

Zdefiniowano w `mt5-term-api-market-info.proto`.

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | Zlecenie rynkowe kupna |
| `ORDER_TYPE_SELL` | 1 | Zlecenie rynkowe sprzedaży |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Zlecenie oczekujące Buy Limit |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Zlecenie oczekujące Sell Limit |
| `ORDER_TYPE_BUY_STOP` | 4 | Zlecenie oczekujące Buy Stop |
| `ORDER_TYPE_SELL_STOP` | 5 | Zlecenie oczekujące Sell Stop |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Zlecenie oczekujące Buy Stop Limit |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Zlecenie oczekujące Sell Stop Limit |
| `ORDER_TYPE_CLOSE_BY` | 8 | Zamknięcie przeciwnym zleceniem |

**Użycie w Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Pobierz stawki depozytu dla zleceń BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Stawka depozytu początkowego: {rates.initial_margin_rate}")
print(f"Stawka depozytu utrzymaniowego: {rates.maintenance_margin_rate}")
```

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** Wbudowana ochrona przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem przez `execute_with_reconnect`.
* **Domyślny timeout:** Jeśli `deadline` ma wartość `None`, metoda będzie czekać w nieskończoność (lub do przekroczenia timeout serwera).
* **Znaczenie stawek depozytu:**
  - **Stawka depozytu początkowego:** Stawka używana przy otwieraniu pozycji (mnożona przez wartość kontraktu)
  - **Stawka depozytu utrzymaniowego:** Stawka używana do utrzymania otwartej pozycji
* **Różnice stawek:** Zlecenia BUY i SELL mogą mieć różne stawki depozytu dla tego samego symbolu.
* **Konta hedge:** Na kontach hedge stawki depozytu są zwykle takie same dla BUY i SELL.
* **Konta netting:** Na kontach netting obliczenia depozytu mogą się różnić w zależności od kierunku pozycji.
* **Obliczanie:** Wymagany depozyt = (Rozmiar kontraktu × Wolumen × Cena) × Stawka depozytu
* **Obsługa UUID:** UUID instancji terminala jest automatycznie generowany przez serwer, jeśli nie zostanie podany. 
  Dla jawnej kontroli (np. w scenariuszach strumieniowych) przekaż `id_=uuid4()` do konstruktora.
  
---

## 🔗 Przykłady użycia

### 1) Pobierz stawki depozytu dla zlecenia BUY

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Pobierz stawki depozytu dla zlecenia BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Stawki depozytu zlecenia BUY:")
print(f"  Początkowy: {rates.initial_margin_rate}")
print(f"  Utrzymaniowy: {rates.maintenance_margin_rate}")
```

### 2) Porównaj stawki depozytu BUY i SELL

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Pobierz stawki depozytu BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Pobierz stawki depozytu SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Stawki depozytu XAUUSD:")
print(f"  BUY  - Początkowy: {buy_rates.initial_margin_rate}, Utrzymaniowy: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Początkowy: {sell_rates.initial_margin_rate}, Utrzymaniowy: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Takie same stawki depozytu dla obu kierunków (konto hedge)")
else:
    print("  Różne stawki depozytu (sprawdź typ konta)")
```

### 3) Oblicz wymagany depozyt przed handlem

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Oblicz wymagany depozyt do otwarcia pozycji"""

    # Pobierz stawki depozytu
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # Pobierz rozmiar kontraktu
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Pobierz bieżącą cenę (ASK dla BUY, BID dla SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # Oblicz depozyt
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# Użycie
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Wymagany depozyt dla 1.0 lota EURUSD BUY: ${margin:.2f}")
```

### 4) Sprawdź, czy dostępny jest wystarczający depozyt

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Sprawdź, czy konto ma wystarczający depozyt do otwarcia pozycji"""

    # Oblicz wymagany depozyt (z poprzedniego przykładu)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Pobierz wolny depozyt
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Sprawdź, czy wystarczający
    if free_margin >= required_margin:
        print(f"[OK] Wystarczający depozyt:")
        print(f"  Wymagany: ${required_margin:.2f}")
        print(f"  Dostępny: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] Niewystarczający depozyt:")
        print(f"  Wymagany: ${required_margin:.2f}")
        print(f"  Dostępny: ${free_margin:.2f}")
        print(f"  Deficyt: ${required_margin - free_margin:.2f}")
        return False

# Użycie
if await can_open_position(account, "EURUSD", 2.0):
    print("Konto ma wystarczający wolny depozyt, aby otworzyć pozycję 2.0 lota (według tej estymacji)")
```

### 5) Pobierz stawki depozytu z timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Ustaw deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Pobrano stawki depozytu: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Timeout lub błąd: {e}")
```

### 6) Porównaj wymagania depozytowe między symbolami

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """Porównaj wymagania depozytowe dla wielu symboli"""

    print(f"{'Symbol':<10} {'Stawka pocz.':<15} {'Stawka utrzym.':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} ERROR: {e}")

# Użycie
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 Zobacz także

* [symbol_info_double](./symbol_info_double.md) - Pobierz właściwości double symbolu (rozmiar kontraktu, ceny)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - Oblicz depozyt dla konkretnych parametrów zlecenia
* [account_info_double](../1. Account_Information/account_info_double.md) - Pobierz informacje o depozycie konta
