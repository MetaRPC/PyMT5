# Pobierz łączny pływający zysk (`get_total_profit`)

> **Metoda Sugar:** zwraca łączny niezrealizowany zysk/stratę ze wszystkich otwartych pozycji.

**Informacje o API:**

* **Metoda:** `sugar.get_total_profit()`
* **Zwraca:** łączny pływający P&L jako float
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Parametry wejściowe

Brak

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `float` | Łączny pływający zysk/strata w walucie konta (dodatni = zysk, ujemny = strata) |

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Sumuje zysk/stratę ze wszystkich otwartych pozycji
- Zwraca łączny niezrealizowany P&L
- Zwraca 0.0, jeśli brak pozycji
- Obliczany w walucie konta (USD, EUR itp.)

**Kluczowe zachowania:**

- Obejmuje WSZYSTKIE otwarte pozycje
- Dodatni = łączny zysk
- Ujemny = łączna strata
- Zwraca 0.0, jeśli brak pozycji (nie None)
- Tylko pływający (niezrealizowany) P&L

---

## ⚡ Pod maską

```
MT5Sugar.get_total_profit()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ sums all pos.profit values
    ↓ returns total
```

**Łańcuch wywołań:**

1. Sugar wywołuje Service.get_opened_orders()
2. Sugar przechodzi przez position_infos
3. Sumuje pos.profit dla każdej pozycji
4. Zwraca łączną sumę

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kiedy używać

**Użyj `get_total_profit()`, gdy:**

- Monitorujesz ogólne wyniki konta
- Zarządzasz ryzykiem (zamknij wszystko, jeśli strata zbyt duża)
- Śledzisz dzienny zysk/stratę
- Stosujesz limity P&L dla całego konta

**Nie używaj, gdy:**

- Potrzebujesz zysku dla konkretnego symbolu (użyj `get_profit_by_symbol()`)
- Potrzebujesz zrealizowanego zysku (użyj metod historii)
- Potrzebujesz właściwości pływającego zysku (użyj `get_floating_profit()`)

---

## 🔗 Przykłady

### Przykład 1: podstawowe sprawdzenie P&L

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pobierz łączny zysk
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Łączny zysk: ${total:.2f}")
    elif total < 0:
        print(f"Łączna strata: ${abs(total):.2f}")
    else:
        print("Próg rentowności lub brak pozycji")
```

### Przykład 2: Stop Loss dla wszystkich pozycji

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # Zamknij wszystko, jeśli strata przekroczy $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"Bieżący P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Osiągnięto maks. stratę (${total_profit:.2f}), zamykanie wszystkich pozycji")
            closed = await sugar.close_all_positions()
            print(f"Zamknięto {closed} pozycji")
            break

        await asyncio.sleep(5)
```

### Przykład 3: cel zysku

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Otwórz wiele pozycji
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Monitorowanie w oczekiwaniu na łączny zysk ${target_profit}...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Osiągnięto cel: ${total:.2f}")

            # Zamknij wszystko i zabezpiecz zysk
            await sugar.close_all_positions()
            break

        print(f"Bieżąco: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## Częste pułapki

**Pułapka 1: mylenie z właściwością floating_profit**
```python
# Oba robią to samo, ale inną składnią
total1 = await sugar.get_total_profit()      # Metoda
total2 = await sugar.get_floating_profit()   # Również metoda (Account_Properties)

# Użyj get_floating_profit() z grupy Account_Properties
```

**Pułapka 2: oczekiwanie None zamiast 0**
```python
# Zwraca 0.0, jeśli brak pozycji, a nie None
profit = await sugar.get_total_profit()

if profit:  # 0.0 jest fałszywe, ale poprawne
    print("Jest zysk/strata")
```

**Rozwiązanie:** porównuj jawnie
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("Brak P&L lub brak pozycji")
```

**Pułapka 3: użycie dla zrealizowanego zysku**
```python
# BŁĄD: get_total_profit() pokazuje tylko OTWARTE pozycje
# Zysk z zamkniętych pozycji nie jest uwzględniony
profit = await sugar.get_total_profit()
# To jest tylko pływający (niezrealizowany) zysk
```

**Rozwiązanie:** używaj metod historii dla zrealizowanego zysku
```python
# Pływający zysk (otwarte pozycje)
floating = await sugar.get_total_profit()

# Zrealizowany zysk (zamknięte dzisiaj)
# realized = await sugar.get_profit_today()

print(f"Pływający: ${floating:.2f}")
# print(f"Zrealizowany: ${realized:.2f}")
```

---

## Wskazówki

**Wskazówka 1: obliczanie procentu zysku**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Pływający P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**Wskazówka 2: porównanie z wykorzystanym depozytem**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Zwrot z depozytu: {return_on_margin:+.2f}%")
```

**Wskazówka 3: loguj zmiany zysku**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Loguj, jeśli zmiana >= $1
            print(f"P&L zmienił się: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 Zobacz także

- [get_profit_by_symbol](get_profit_by_symbol.md) - zysk dla konkretnego symbolu
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - to samo co get_total_profit
- [get_open_positions](get_open_positions.md) - pobranie wszystkich pozycji
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - zamknięcie wszystkich
