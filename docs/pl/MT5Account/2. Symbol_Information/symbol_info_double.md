# Pobieranie właściwości double symbolu

> **Żądanie:** pobierz wartość właściwości typu double dla symbolu.

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.symbol_info_double(...)` (zdefiniowano w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.MarketInfo`
* **Definicja Proto:** `SymbolInfoDouble` (zdefiniowano w `mt5-term-api-market-info.proto`)

### RPC

* **Usługa:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Klient niskiego poziomu (wygenerowany):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 Tylko to, co najważniejsze

* **Czym jest.** Pobiera pojedynczą wartość właściwości typu double dla symbolu (BID, ASK, VOLUME itd.).
* **Dlaczego jest potrzebna.** Pobierz konkretne numeryczne właściwości symbolu bez pobierania wszystkich danych symbolu.
* **Kiedy używać.** Użyj `symbol_params_many()` dla wielu właściwości. Użyj tej metody do zapytań o pojedynczą właściwość.

---

## 🎯 Cel

Użyj jej, aby odpytać konkretne właściwości double symbolu:

* Pobierz bieżące ceny BID/ASK
* Sprawdź wolumeny handlowe
* Pobierz wymagania depozytowe
* Pobierz stawki swap
* Odpytuj wartości tick i rozmiary kontraktów
* Monitoruj ceny i limity sesji

---

## 📚 Samouczek

Aby uzyskać szczegółowe wyjaśnienie linia po linii z przykładami, zobacz:
**-> [symbol_info_double - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Sygnatura metody

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Wiadomość żądania:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Wiadomość odpowiedzi:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 Dane wejściowe

| Parametr    | Typ                             | Opis                                 |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (required)                | Nazwa symbolu                        |
| `property`  | `SymbolInfoDoubleProperty` (enum) | Właściwość do pobrania (BID, ASK itd.) |
| `deadline`    | `datetime` (optional)   | Deadline dla wywołania gRPC (data i czas UTC)          |
| `cancellation_event` | `asyncio.Event` (optional) | Zdarzenie do anulowania operacji                 |

---

## ⬆️ Wynik - `SymbolInfoDoubleData`

| Pole    | Typ      | Typ Python  | Opis                                 |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | Wartość żądanej właściwości          |

**Wartość zwracana:** Metoda zwraca obiekt `SymbolInfoDoubleData`. Dostęp do wartości numerycznej uzyskasz przez atrybut `.value`.

## 🧱 Powiązane wyliczenia (z Proto)

> **Uwaga:** W kodzie Python użyj pełnej ścieżki enum z modułu market_info.

### `SymbolInfoDoubleProperty`

Zdefiniowano w `mt5-term-api-market-info.proto`.

### Właściwości cen

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | Bieżąca cena Bid |
| `SYMBOL_BIDHIGH` | 1 | Maksymalny Bid dnia |
| `SYMBOL_BIDLOW` | 2 | Minimalny Bid dnia |
| `SYMBOL_ASK` | 3 | Bieżąca cena Ask |
| `SYMBOL_ASKHIGH` | 4 | Maksymalny Ask dnia |
| `SYMBOL_ASKLOW` | 5 | Minimalny Ask dnia |
| `SYMBOL_LAST` | 6 | Cena ostatniej transakcji |
| `SYMBOL_LASTHIGH` | 7 | Maksymalny Last dnia |
| `SYMBOL_LASTLOW` | 8 | Minimalny Last dnia |

### Właściwości wolumenu

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | Rzeczywisty wolumen dnia |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | Maksymalny rzeczywisty wolumen dnia |
| `SYMBOL_VOLUMELOW_REAL` | 11 | Minimalny rzeczywisty wolumen dnia |
| `SYMBOL_VOLUME_MIN` | 22 | Minimalny wolumen transakcji |
| `SYMBOL_VOLUME_MAX` | 23 | Maksymalny wolumen transakcji |
| `SYMBOL_VOLUME_STEP` | 24 | Minimalny krok zmiany wolumenu |
| `SYMBOL_VOLUME_LIMIT` | 25 | Maksymalny dozwolony łączny wolumen |

### Właściwości handlu

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | Wartość punktu symbolu |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | Obliczona cena tick dla pozycji |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | Obliczona cena tick dla zysku |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | Obliczona cena tick dla straty |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | Minimalna zmiana ceny |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | Rozmiar kontraktu handlowego |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | Narosłe odsetki |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | Wartość nominalna |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | Stopa płynności |

### Stawki swap

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Wartość swap dla pozycji długiej |
| `SYMBOL_SWAP_SHORT` | 27 | Wartość swap dla pozycji krótkiej |
| `SYMBOL_SWAP_SUNDAY` | 28 | Wartość swap dla niedzieli |
| `SYMBOL_SWAP_MONDAY` | 29 | Wartość swap dla poniedziałku |
| `SYMBOL_SWAP_TUESDAY` | 30 | Wartość swap dla wtorku |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | Wartość swap dla środy |
| `SYMBOL_SWAP_THURSDAY` | 32 | Wartość swap dla czwartku |
| `SYMBOL_SWAP_FRIDAY` | 33 | Wartość swap dla piątku |
| `SYMBOL_SWAP_SATURDAY` | 34 | Wartość swap dla soboty |

### Wymagania depozytowe

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | Depozyt początkowy |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | Depozyt utrzymaniowy |
| `SYMBOL_MARGIN_HEDGED` | 48 | Depozyt zabezpieczony (hedged) |

### Właściwości sesji

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | Łączny wolumen bieżącej sesji |
| `SYMBOL_SESSION_TURNOVER` | 38 | Łączny obrót bieżącej sesji |
| `SYMBOL_SESSION_INTEREST` | 39 | Łączne otwarte zainteresowanie (open interest) |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | Bieżący wolumen zleceń kupna |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | Bieżący wolumen zleceń sprzedaży |
| `SYMBOL_SESSION_OPEN` | 42 | Cena otwarcia bieżącej sesji |
| `SYMBOL_SESSION_CLOSE` | 43 | Cena zamknięcia bieżącej sesji |
| `SYMBOL_SESSION_AW` | 44 | Średnia ważona cena |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | Cena rozliczeniowa bieżącej sesji |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | Minimalna cena bieżącej sesji |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | Maksymalna cena bieżącej sesji |

### Analiza cen i opcje

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | Cena wykonania opcji |
| `SYMBOL_PRICE_CHANGE` | 49 | Zmiana ceny w % |
| `SYMBOL_PRICE_VOLATILITY` | 50 | Zmienność ceny w % |
| `SYMBOL_PRICE_THEORETICAL` | 51 | Teoretyczna cena opcji |
| `SYMBOL_PRICE_DELTA` | 52 | Delta opcji/warrantu |
| `SYMBOL_PRICE_THETA` | 53 | Theta opcji/warrantu |
| `SYMBOL_PRICE_GAMMA` | 54 | Gamma opcji/warrantu |
| `SYMBOL_PRICE_VEGA` | 55 | Vega opcji/warrantu |
| `SYMBOL_PRICE_RHO` | 56 | Rho opcji/warrantu |
| `SYMBOL_PRICE_OMEGA` | 57 | Omega opcji/warrantu |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | Wrażliwość opcji/warrantu |
| `SYMBOL_COUNT` | 59 | Łączna liczba właściwości |

**Użycie w Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dostęp do stałych cen
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Użyj w wywołaniu metody
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** Wbudowana ochrona przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem przez `execute_with_reconnect`.
* **Domyślny timeout:** Jeśli `deadline` ma wartość `None`, metoda będzie czekać w nieskończoność (lub do przekroczenia timeout serwera).
* **Dostępność właściwości:** Nie wszystkie właściwości są dostępne dla wszystkich symboli. Sprawdź dokumentację brokera dla właściwości specyficznych dla symbolu.
* **Wartości tick:** Użyj właściwości `SYMBOL_TRADE_TICK_VALUE` do dokładnych obliczeń zysku/straty.
* **Limity wolumenu:** Zawsze sprawdzaj `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` i `SYMBOL_VOLUME_STEP` przed składaniem zleceń.

---

## 🔗 Przykłady użycia

### 1) Pobierz ceny BID i ASK

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Pobierz cenę BID (format skrócony - zalecany)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# Pobierz cenę ASK
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# Oblicz spread
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) Pobierz limity wolumenu do handlu

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Pobierz ograniczenia wolumenu dla symbolu"""

    # Pobierz minimalny wolumen
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Pobierz maksymalny wolumen
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Pobierz krok wolumenu
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Limity wolumenu dla {symbol}:")
    print(f"  Min: {min_vol_data.value:.2f} lots")
    print(f"  Max: {max_vol_data.value:.2f} lots")
    print(f"  Krok: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# Użycie:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) Pobierz stawki swap

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Pobierz stawki swap dla pozycji długich i krótkich"""

    # Pobierz swap długi
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Pobierz swap krótki
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap dla {symbol}:")
    print(f"  Długi: {long_swap_data.value:.2f}")
    print(f"  Krótki: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# Użycie:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) Pobierz rozmiar tick i rozmiar kontraktu

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Pobierz rozmiar tick i rozmiar kontraktu do precyzyjnych obliczeń"""

    # Pobierz rozmiar tick (minimalna zmiana ceny)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Pobierz rozmiar kontraktu
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Pobierz wartość punktu
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"Specyfikacja handlowa dla {symbol}:")
    print(f"  Rozmiar tick: {tick_size_data.value}")
    print(f"  Rozmiar kontraktu: {contract_size_data.value}")
    print(f"  Wartość punktu: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Użycie:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) Sprawdź, czy cena mieści się w limitach sesji

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Sprawdź, czy cena mieści się w limitach bieżącej sesji"""

    # Pobierz limity cen sesji
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] Cena {price} mieści się w limitach [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] Cena {price} jest poza limitami [{min_price}, {max_price}]")
        return False

# Użycie:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## Typowe wzorce

### Zweryfikuj wolumen przed zleceniem

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """Sprawdź, czy wolumen spełnia wymagania symbolu"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Sprawdź zakres
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Wolumen {volume} poza zakresem [{min_vol}, {max_vol}]")
        return False

    # Sprawdź krok
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Wolumen {volume} nie pasuje do kroku {step}")
        return False

    return True
```

### Pobierz bieżącą cenę rynkową

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """Pobierz bieżącą cenę rynkową dla kupna lub sprzedaży"""

    if side.upper() == "BUY":
        # Dla zleceń kupna użyj ceny ASK
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # Dla zleceń sprzedaży użyj ceny BID
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 Zobacz także

* [symbol_info_integer](./symbol_info_integer.md) - Pobierz właściwości całkowite
* [symbol_info_string](./symbol_info_string.md) - Pobierz właściwości tekstowe
* [symbol_params_many](./symbol_params_many.md) - Pobierz wszystkie parametry symbolu naraz
