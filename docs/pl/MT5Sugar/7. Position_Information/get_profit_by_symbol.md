# Pobierz zysk według symbolu (`get_profit_by_symbol`)

> **Metoda Sugar:** zwraca łączny niezrealizowany zysk/stratę dla konkretnego symbolu.

**Informacje o API:**

* **Metoda:** `sugar.get_profit_by_symbol(symbol)`
* **Zwraca:** łączny pływający P&L dla symbolu jako float
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Tak | - | Symbol handlowy (np. "EURUSD") |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `float` | Łączny pływający P&L dla symbolu w walucie konta (dodatni = zysk, ujemny = strata) |

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Sumuje zysk/stratę dla wszystkich pozycji wskazanego symbolu
- Zwraca łączny niezrealizowany P&L dla tego symbolu
- Zwraca 0.0, jeśli brak pozycji dla symbolu
- Obliczany w walucie konta

**Kluczowe zachowania:**

- Dopasowanie symbolu uwzględnia wielkość liter
- Obejmuje zarówno pozycje BUY, jak i SELL
- Zwraca 0.0, jeśli brak pasujących pozycji
- Tylko pływający (niezrealizowany) P&L

---

## ⚡ Pod maską

```
MT5Sugar.get_profit_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters by symbol
    ↓ sums pos.profit where pos.symbol == symbol
    ↓ returns total
```

**Łańcuch wywołań:**

1. Sugar wywołuje Service.get_opened_orders()
2. Sugar filtruje position_infos po symbolu
3. Sumuje pos.profit dla pasujących pozycji
4. Zwraca łączną sumę (0.0, jeśli brak dopasowań)

**Powiązane pliki:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kiedy używać

**Użyj `get_profit_by_symbol()`, gdy:**

- Monitorujesz wyniki dla konkretnego symbolu
- Zarządzasz ryzykiem w oparciu o symbol
- Porównujesz rentowność między symbolami
- Realizujesz strategie skupione na symbolu

**Nie używaj, gdy:**

- Potrzebujesz łącznego zysku dla wszystkich symboli (użyj `get_total_profit()`)
- Potrzebujesz zysku konkretnej pozycji (użyj position.profit)
- Potrzebujesz zrealizowanego zysku (użyj metod historii)

---

## 🔗 Przykłady

### Przykład 1: podstawowy P&L dla symbolu

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pobierz zysk dla EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"Zysk EURUSD: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"Strata EURUSD: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD na progu rentowności lub brak pozycji")
```

### Przykład 2: porównanie wyników symboli

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("Wyniki symboli:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "zysk" if profit > 0 else "strata"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: brak pozycji")
```

### Przykład 3: Stop Loss dla konkretnego symbolu

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # Zamknij EURUSD, jeśli strata przekroczy $50

    # Otwórz pozycje EURUSD
    await sugar.buy_market(symbol, volume=0.1)

    print(f"Monitorowanie {symbol} pod kątem maks. straty ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"P&L {symbol}: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Osiągnięto maks. stratę, zamykanie wszystkich pozycji {symbol}")

            # Zamknij wszystkie pozycje symbolu
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Zamknięto {closed} pozycji {symbol}")
            break

        await asyncio.sleep(5)
```

---

## Częste pułapki

**Pułapka 1: symbol wrażliwy na wielkość liter**
```python
# BŁĄD: wielkość liter w symbolu ma znaczenie
profit = await sugar.get_profit_by_symbol("eurusd")
# Zwraca 0.0, jeśli pozycje mają symbol "EURUSD"
```

**Rozwiązanie:** używaj symboli pisanych wielkimi literami
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**Pułapka 2: oczekiwanie None zamiast 0**
```python
# Zwraca 0.0, jeśli brak pozycji, a nie None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 jest fałszywe
    print("Jest zysk/strata")
```

**Rozwiązanie:** porównuj jawnie
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"P&L EURUSD: ${profit:.2f}")
else:
    print("EURUSD bez ekspozycji lub brak pozycji")
```

**Pułapka 3: brak sprawdzenia, czy pozycje istnieją**
```python
# Pobieranie zysku dla symbolu bez pozycji
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Zwraca 0.0, nie można odróżnić:
# 1. Brak pozycji
# 2. Pozycje na progu rentowności
```

**Rozwiązanie:** najpierw sprawdź liczbę pozycji
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} pozycji: ${profit:.2f}")
else:
    print("Brak pozycji XAUUSD")
```

---

## Wskazówki

**Wskazówka 1: znajdź najlepszy/najgorszy symbol**
```python
# Pobierz wszystkie handlowane symbole
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Znajdź najlepszy wynik
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Najlepszy: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Najgorszy: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**Wskazówka 2: ekspozycja na symbol wraz z P&L**
```python
async def symbol_exposure(sugar, symbol):
    """Pobierz pełne informacje o ekspozycji na symbol."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# Użycie
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} poz, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**Wskazówka 3: zamknij symbol, jeśli nierentowny**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Zamknij pozycje dla symboli ze stratą > próg."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Zamknięto {closed} pozycji {symbol} (strata: ${profit:.2f})")
```

---

## 📚 Zobacz także

- [get_total_profit](get_total_profit.md) - łączny zysk dla wszystkich symboli
- [get_positions_by_symbol](get_positions_by_symbol.md) - pobranie pozycji dla symbolu
- [count_open_positions](count_open_positions.md) - liczenie według symbolu
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - zamknięcie wszystkich dla symbolu
