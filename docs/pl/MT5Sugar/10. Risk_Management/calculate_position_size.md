# Oblicz wielkość pozycji (`calculate_position_size`)

> **Metoda Sugar:** oblicza optymalną wielkość pozycji na podstawie procentu ryzyka konta i stop loss.

**Informacje o API:**

* **Metoda:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **Zwraca:** wielkość pozycji w lots (float)
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Tak | - | Symbol handlowy (np. "EURUSD") |
| `risk_percent` | `float` | Tak | - | Ryzyko jako procent salda (np. 2.0 dla 2%) |
| `sl_pips` | `float` | Tak | - | Odległość Stop Loss w pips |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `float` | Optymalna wielkość pozycji w lots, dostosowana do ograniczeń symbolu |

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Oblicza wielkość pozycji na podstawie stałego procentu ryzyka
- Używa standardowego wzoru zarządzania ryzykiem forex
- Automatycznie dostosowuje do ograniczeń wolumenu symbolu
- Zwraca wolumen gotowy do użycia w zleceniach

**Kluczowe zachowania:**

- Wzór: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Wartość pip obliczana jako: `point × 10 × contract_size`
- Zaokrągla do volume_step symbolu
- Ogranicza do volume_min i volume_max
- Oparte na bieżącym saldzie konta

**Wzór zarządzania ryzykiem:**

1. Oblicz kwotę ryzyka w walucie konta
2. Oblicz wartość pip dla 1 lota
3. Oblicz volume = risk_amount / (sl_pips × pip_value)
4. Zaokrąglij i ogranicz do ograniczeń symbolu

---

## ⚡ Pod maską

```
MT5Sugar.calculate_position_size()
    ↓ calls
MT5Sugar.get_balance()
    ↓ calls
MT5Sugar.get_symbol_info(symbol)
    ↓ calculates:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ rounds to volume_step
    ↓ clamps to volume_min/volume_max
    ↓ returns adjusted volume
```

**Łańcuch wywołań:**

1. Sugar wywołuje get_balance(), aby pobrać bieżące saldo
2. Sugar wywołuje get_symbol_info() dla parametrów symbolu
3. Sugar oblicza risk_amount z salda i risk_percent
4. Sugar oblicza pip_value przy użyciu point i contract_size
5. Sugar oblicza surowy wolumen według wzoru
6. Sugar zaokrągla wolumen do volume_step
7. Sugar ogranicza do volume_min i volume_max
8. Zwraca ostateczny wolumen

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- Używa: get_balance (linia 386), get_symbol_info (linia 1615)

---

## Kiedy używać

**Użyj `calculate_position_size()`, gdy:**

- Wdrażasz zarządzanie ryzykiem opartym na stałym procencie
- Budujesz automatyczne systemy handlowe
- Obliczasz bezpieczne wielkości pozycji
- Dobierasz wielkość pozycji w oparciu o ryzyko
- Stosujesz zasady zarządzania kapitałem

**Nie używaj, gdy:**

- Używasz stałych wielkości lota
- Ręcznie dobierasz wielkość pozycji
- Nie używasz stop loss
- Potrzebujesz bardziej złożonych obliczeń ryzyka
- Wielkość pozycji jest z góry ustalona

---

## 🔗 Przykłady

### Przykład 1: podstawowe ryzyko 2% na transakcję

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # Ryzyko 2% na transakcję
    sl_pips = 50  # Stop loss 50 pips

    # Oblicz wielkość pozycji
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Pobierz informacje o koncie
    balance = await sugar.get_balance()

    print(f"Saldo konta: ${balance:.2f}")
    print(f"Ryzyko na transakcję: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop loss: {sl_pips} pips")
    print(f"Wielkość pozycji: {volume} lots")

    # Złóż zlecenie z obliczoną wielkością
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Zlecenie złożone: {ticket}")

# Wynik:
# Saldo konta: $10000.00
# Ryzyko na transakcję: 2.0% = $200.00
# Stop loss: 50 pips
# Wielkość pozycji: 0.4 lots
# Zlecenie złożone: 123456789
```

### Przykład 2: różne poziomy ryzyka

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # Wypróbuj różne poziomy ryzyka
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Wielkości pozycji dla {symbol} przy SL {sl_pips} pips:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  Ryzyko {risk_pct}%: {volume} lots")

# Wynik:
# Wielkości pozycji dla EURUSD przy SL 30 pips:
#   Ryzyko 0.5%: 0.17 lots
#   Ryzyko 1.0%: 0.33 lots
#   Ryzyko 2.0%: 0.67 lots
#   Ryzyko 5.0%: 1.67 lots
```

### Przykład 3: ciasny vs szeroki stop loss

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # Różne wielkości stop loss
    stop_losses = [20, 50, 100, 200]

    print(f"Wielkości pozycji przy ryzyku {risk_percent}%:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  SL {sl_pips} pips: {volume} lots")

# Wynik:
# Wielkości pozycji przy ryzyku 2.0%:
#   SL 20 pips: 1.0 lots
#   SL 50 pips: 0.4 lots
#   SL 100 pips: 0.2 lots
#   SL 200 pips: 0.1 lots
```

---

## Częste pułapki

**Pułapka 1: użycie points zamiast pips**
```python
# BŁĄD: sl_pips oczekuje pips, nie points
sl_points = 200  # 200 points = 20 pips dla EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# Oblicza dla 200 pips zamiast 20 pips, wolumen będzie 10x za mały
```

**Rozwiązanie:** przelicz points na pips
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**Pułapka 2: brak sprawdzenia minimalnego wolumenu**
```python
# Bardzo ciasny SL lub niskie ryzyko może dać wolumen < minimum
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Zwraca volume_min (0.01), nawet jeśli obliczenie daje 0.001
```

**Rozwiązanie:** sprawdź, co otrzymujesz
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Uwaga: używany minimalny wolumen {volume}")
    print("Rozważ zwiększenie risk% lub poszerzenie stop loss")
```

**Pułapka 3: zmiana salda podczas handlu**
```python
# Obliczony wolumen na podstawie początkowego salda
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Po kilku transakcjach saldo się zmieniło
# Ale używasz starego obliczenia wolumenu
await sugar.buy_market("EURUSD", volume=volume)  # Może ryzykować więcej/mniej niż 2%
```

**Rozwiązanie:** przeliczaj przed każdą transakcją
```python
# Zawsze obliczaj na nowo przed każdą transakcją
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Użyj od razu
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## Wskazówki

**Wskazówka 1: bezpieczny dobór wielkości pozycji z walidacją**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Oblicz wielkość pozycji z walidacją."""
    # Oblicz
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Pobierz ograniczenia
    info = await sugar.get_symbol_info(symbol)

    # Sprawdź, czy przy minimum
    if volume == info.volume_min:
        print(f"UWAGA: przy minimalnym wolumenie {volume}")
        print(f"Rzeczywiste ryzyko może być wyższe niż {risk_pct}%")

    # Sprawdź, czy przy maksimum
    if volume == info.volume_max:
        print(f"UWAGA: przy maksymalnym wolumenie {volume}")
        print(f"Ryzyko przekracza {risk_pct}% - zmniejsz ryzyko lub poszerz SL")

    return volume

# Użycie
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**Wskazówka 2: oblicz rzeczywiste ryzyko w dolarach**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Oblicz i wyświetl ryzyko w dolarach."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Pobierz informacje o symbolu
    info = await sugar.get_symbol_info(symbol)

    # Oblicz wartość pip
    pip_value = info.point * 10 * info.contract_size

    # Oblicz ryzyko w dolarach
    dollar_risk = sl_pips * pip_value * volume

    print(f"Saldo: ${balance:.2f}")
    print(f"Ryzyko: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Wolumen: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"Rzeczywiste ryzyko: ${dollar_risk:.2f}")

# Użycie
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**Wskazówka 3: alokacja ryzyka na wiele pozycji**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Rozłóż łączne ryzyko na wiele pozycji."""
    # Podziel ryzyko równo
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# Użycie
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# Każda pozycja ryzykuje 2% (6% / 3 pozycje)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 Zobacz także

- [calculate_required_margin](calculate_required_margin.md) - obliczenie depozytu dla pozycji
- [can_open_position](can_open_position.md) - sprawdzenie, czy pozycję można otworzyć
- [get_balance](../2.%20Account_Properties/get_balance.md) - pobranie salda konta
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - pobranie parametrów symbolu
