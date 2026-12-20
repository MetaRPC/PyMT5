# Zamknij wszystkie pozycje (`close_all_positions`)

> **Metoda Sugar:** zamyka wszystkie otwarte pozycje, opcjonalnie filtrowane po symbolu.

**Informacje o API:**

* **Metoda:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Zwraca:** liczbę zamkniętych pozycji (`int`)
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nie | `None` | Jeśli podano, zamyka tylko pozycje dla tego symbolu |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `int` | Liczba pomyślnie zamkniętych pozycji |

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Pobiera z terminala wszystkie otwarte pozycje
- Zamyka każdą pozycję po kolei
- Opcjonalnie filtruje po symbolu
- Kontynuuje zamykanie, nawet jeśli niektóre się nie powiodą

**Kluczowe zachowania:**

- Zwraca liczbę pomyślnie zamkniętych pozycji
- Filtruje po symbolu, jeśli go podano
- Kontynuuje mimo pojedynczych niepowodzeń (błąd jest logowany)
- Bezpieczna przy pustej liście pozycji (zwraca 0)

---

## ⚡ Pod maską

```
MT5Sugar.close_all_positions()
    ↓ fetches all positions
MT5Service.get_opened_orders()
    ↓ iterates and closes each
MT5Sugar.close_position() (for each)
    ↓ calls
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**Łańcuch wywołań:**

1. Sugar wywołuje Service.get_opened_orders(), aby pobrać wszystkie pozycje
2. Sugar przechodzi przez listę position_infos
3. Jeśli podano filtr symbolu, pomija pozycje niepasujące do symbolu
4. Dla każdej pozycji wywołuje wewnętrznie close_position()
5. Zlicza pomyślne zamknięcia (gdy close_position zwróciło True)
6. Kontynuuje, nawet jeśli pojedyncze zamknięcia się nie powiodą (loguje błąd)
7. Zwraca łączną liczbę pomyślnych zamknięć

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Zamknięcie wewnętrzne: `src/pymt5/mt5_sugar.py:1141`

---

## Kiedy używać

**Użyj `close_all_positions()`, gdy:**

- Porządkujesz pozycje na koniec dnia lub sesji handlowej
- Potrzebujesz awaryjnie wyjść ze wszystkich pozycji
- Resetujesz lub ponownie uruchamiasz strategię
- Zarządzasz ryzykiem w skali całego konta

**Nie używaj, gdy:**

- Chcesz zamknąć konkretną pozycję (użyj `close_position()`)
- Potrzebujesz zamknięć częściowych (użyj `close_position_partial()`)
- Chcesz zachować niektóre pozycje otwarte

---

## 🔗 Przykłady

### Przykład 1: zamknięcie wszystkich pozycji (bez filtra)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otwórz kilka pozycji
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Otwarte pozycje: #{ticket1}, #{ticket2}, #{ticket3}")

    # Zamknij wszystkie pozycje
    closed_count = await sugar.close_all_positions()

    print(f"Zamknięto {closed_count} pozycji")

# Wynik:
# Otwarte pozycje: #123456, #123457, #123458
# Zamknięto 3 pozycje
```

### Przykład 2: zamknięcie pozycji dla konkretnego symbolu

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Otwórz pozycje na różnych symbolach
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # Zamknij tylko pozycje EURUSD
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"Zamknięto {eurusd_closed} pozycji EURUSD")
    print("Pozycja GBPUSD nadal otwarta")

# Wynik:
# Zamknięto 2 pozycje EURUSD
# Pozycja GBPUSD nadal otwarta
```

### Przykład 3: porządkowanie na koniec dnia

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Logika handlowa w ciągu dnia...
    # (otwieranie pozycji, monitorowanie itp.)

    # O 17:00 zamknij wszystkie pozycje
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 17:00

        if now >= close_time:
            print("Koniec dnia - zamykanie wszystkich pozycji")

            closed_count = await sugar.close_all_positions()
            print(f"Zamknięto {closed_count} pozycji")

            # Pokaż końcowe saldo
            balance = await sugar.get_balance()
            print(f"Saldo końcowe: ${balance}")

            break

        await asyncio.sleep(60)  # Sprawdzaj co minutę
```

---

## Częste pułapki

**Pułapka 1: oczekiwanie, że wszystkie pozycje zostaną zamknięte**
```python
# Niektóre pozycje mogą nie zostać zamknięte
closed = await sugar.close_all_positions()

# Jeśli miałeś 5 pozycji, zamkniętych może być 4 lub 3
# (niektóre mogą się nie udać z powodu warunków rynkowych itp.)
```

**Rozwiązanie:** sprawdź wartość zwracaną i zweryfikuj
```python
# Pobierz liczbę przed zamknięciem
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Zamknij wszystkie
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Uwaga: zamknięto tylko {closed_count}/{initial_count}")
    # Ponów próbę lub zbadaj problem
```

**Pułapka 2: zamykanie pozycji przy zleceniach oczekujących**
```python
# close_all_positions() zamyka tylko POZYCJE, nie ZLECENIA OCZEKUJĄCE
await sugar.buy_limit(price=1.0840)  # Zlecenie oczekujące
await sugar.buy_market()              # Otwarta pozycja

closed = await sugar.close_all_positions()  # Zamyka tylko pozycję
# Zlecenie oczekujące nadal aktywne!
```

**Rozwiązanie:** anuluj zlecenia oczekujące osobno
```python
# Zamknij pozycje
await sugar.close_all_positions()

# Uwaga: close_all_positions() zamyka tylko otwarte pozycje; zlecenia oczekujące
# nie są naruszane i trzeba je anulować w warstwie service/account.
```

**Pułapka 3: brak obsługi częściowych niepowodzeń**
```python
# Jeśli 1 z 5 się nie uda, możesz tego nie zauważyć
closed = await sugar.close_all_positions()
# Po cichu kontynuuje, zwraca 4 zamiast 5
```

**Rozwiązanie:** loguj i sprawdzaj
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"Nie udało się zamknąć {initial - closed} pozycji")

    # Sprawdź, które pozycje pozostały
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Pozycja #{pos.ticket} nadal otwarta")
```

---

## Wskazówki

**Wskazówka 1: sprawdź łączny zysk przed zamknięciem**
```python
# Sprawdź łączny zysk/stratę przed zamknięciem wszystkich
total_profit = await sugar.get_floating_profit()

print(f"Łączny P&L: ${total_profit:.2f}")

# Zamknij wszystkie pozycje
closed = await sugar.close_all_positions()

print(f"Zamknięto {closed} pozycji z P&L ${total_profit:.2f}")
```

**Wskazówka 2: zamykaj po symbolu, po kolei**
```python
# Zamykaj pozycje symbol po symbolu, aby lepiej kontrolować proces
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: zamknięto {count} pozycji")
    total_closed += count

print(f"Łącznie zamknięto: {total_closed}")
```

**Wskazówka 3: ponów przy częściowym niepowodzeniu**
```python
# Ponów zamykanie pozostałych pozycji
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("Wszystkie pozycje zamknięte")
        break

    print(f"Próba {attempt + 1}: zamykanie {remaining} pozycji")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("Wszystkie pozycje zamknięte")
        break

    await asyncio.sleep(2)  # Odczekaj przed ponowną próbą
```

---

## 📚 Zobacz także

- [close_position](close_position.md) - zamknięcie konkretnej pozycji po tickecie
- [close_position_partial](close_position_partial.md) - częściowe zamknięcie pozycji
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - pobranie całkowitego niezrealizowanego zysku
