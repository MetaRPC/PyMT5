# Częściowe zamknięcie pozycji (`close_position_partial`)

> **Metoda Sugar:** zamyka część pozycji o wskazanym wolumenie.

**Informacje o API:**

* **Metoda:** `sugar.close_position_partial(ticket, volume)`
* **Zwraca:** `True`, jeśli częściowe zamknięcie się powiodło, w przeciwnym razie `False`
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Tak | - | Numer ticketu pozycji |
| `volume` | `float` | Tak | - | Wolumen do zamknięcia (musi być mniejszy niż wolumen pozycji) |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `bool` | `True`, jeśli częściowe zamknięcie się powiodło (return_code == 10009), w przeciwnym razie `False` |

**Zgłasza:**

- `ValueError`, jeśli nie znaleziono pozycji
- `ValueError`, jeśli volume >= wolumen pozycji

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Zamyka wskazany wolumen otwartej pozycji
- Pozostały wolumen zostaje jako pierwotna pozycja
- Tworzy przeciwne zlecenie rynkowe dla wskazanego wolumenu
- Ticket pierwotnej pozycji pozostaje, ze zmniejszonym wolumenem

**Kluczowe zachowania:**

- Wolumen musi być mniejszy niż wolumen pozycji
- Pozycje BUY: zamykane zleceniem SELL po cenie BID
- Pozycje SELL: zamykane zleceniem BUY po cenie ASK
- Pozostała pozycja zachowuje ten sam numer ticketu
- Używa domyślnego poślizgu 10 points

---

## ⚡ Pod maską

```
MT5Sugar.close_position_partial()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ validates volume < position.volume
    ↓ determines opposite order type
    ↓ fetches current price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest (opposite direction)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Łańcuch wywołań:**

1. Sugar pobiera wszystkie pozycje, aby znaleźć pasujący ticket
2. Zgłasza ValueError, jeśli nie znaleziono pozycji
3. Weryfikuje volume < position.volume (zgłasza, jeśli >=)
4. Ustala przeciwny typ zlecenia (BUY→SELL, SELL→BUY)
5. Pobiera bieżącą cenę tick (BID dla SELL, ASK dla BUY)
6. Tworzy OrderSendRequest z przeciwną operacją i częściowym wolumenem
7. Wysyła zlecenie przez Service.place_order()
8. Zwraca True, jeśli returned_code == 10009

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kiedy używać

**Użyj `close_position_partial()`, gdy:**

- Realizujesz częściowe zyski na poziomach docelowych
- Stopniowo wychodzisz z pozycji
- Zmniejszasz ekspozycję, utrzymując pozycję otwartą
- Wdrażasz wielopoziomowe strategie wyjścia

**Nie używaj, gdy:**

- Chcesz zamknąć całą pozycję (użyj `close_position()`)
- Wolumen jest równy lub większy niż wolumen pozycji
- Pozycja jest już zamknięta

---

## 🔗 Przykłady

### Przykład 1: realizacja połowy zysku

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otwórz pozycję 0.1 lota
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Pozycja otwarta: #{ticket}, 0.10 lots")

    # Poczekaj na zysk (uproszczone)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Zamknij połowę pozycji
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("Zamknięto 0.05 lots, pozostało 0.05 lots")
    else:
        print("Częściowe zamknięcie nieudane")

```

### Przykład 2: wielopoziomowa strategia wyjścia

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otwórz pozycję 0.3 lota
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Pozycja: #{ticket}, 0.30 lots po {entry_price}")

    # Wyjdź w 3 etapach
    targets = [
        (entry_price + 0.0030, 0.10, "Cel 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Cel 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Cel 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # Poczekaj, aż cena osiągnie cel
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - Zamknięto {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("Wszystkie cele osiągnięte, pozycja w pełni zamknięta")

```

### Przykład 3: redukcja ryzyka przy zysku

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otwórz pozycję
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Zamknij 75% przy zysku 50 pips, pozwól działać 25%
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # Zamknij 0.15 lots (75%), zachowaj 0.05 lots (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("Zamknięto 75%, pozwalam działać 25% z trailing stop")

                # Przesuń pozostałe 0.05 lots na próg rentowności
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## Częste pułapki

**Pułapka 1: zbyt duży wolumen**
```python
# Pozycja ma 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# BŁĄD: nie można zamknąć 0.10 ani więcej
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**Rozwiązanie:** zawsze zamykaj mniej niż wolumen pozycji
```python
# Zamknij część, nie całość
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**Pułapka 2: brak śledzenia pozostałego wolumenu**
```python
# Otwórz 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# Zamknij 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# BŁĄD: nie można zamknąć 0.06 (pozostało tylko 0.05)
await sugar.close_position_partial(ticket, volume=0.06)
```

**Rozwiązanie:** śledź lub sprawdzaj pozostały wolumen
```python
# Sprawdź wolumen pozycji przed zamknięciem
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Pozostały wolumen: {remaining}")

        # Zamknij tylko to, co pozostało
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**Pułapka 3: wiele częściowych zamknięć bez aktualizacji wolumenu**
```python
# Otwórz 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# Zamykaj etapami
await sugar.close_position_partial(ticket, 0.10)  # pozostało 0.20
await sugar.close_position_partial(ticket, 0.10)  # pozostało 0.10
await sugar.close_position_partial(ticket, 0.10)  # pozostało 0.00

# BŁĄD: pozycja w pełni zamknięta, ticket nieważny dla dalszych częściowych zamknięć
await sugar.close_position_partial(ticket, 0.05)
```

**Rozwiązanie:** sprawdź, czy pozycja nadal istnieje
```python
# Po każdym częściowym zamknięciu zweryfikuj, czy pozycja istnieje
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Sprawdź, czy pozycja nadal istnieje
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Pozycja w pełni zamknięta")
```

---

## Wskazówki

**Wskazówka 1: wychodź procentowo**
```python
# Pobierz bieżący wolumen pozycji
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # Zamknij 50% pozycji
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"Zamknięto 50%: {close_volume} lots")
```

**Wskazówka 2: połącz z korektą SL**
```python
# Zamknij część i przesuń SL na próg rentowności
entry_price = 1.0850

# Zamknij 50%
await sugar.close_position_partial(ticket, volume=0.05)

# Przesuń SL na próg rentowności dla pozostałej części
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**Wskazówka 3: piramidowa strategia wyjścia**
```python
# Wychodź piramidowo (najpierw większe ilości)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # Zamknij połowę
    (0.10, "33%"),  # Zamknij jedną trzecią pozostałej części
    (0.05, "17%")   # Pozwól działać małej ilości
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"Zamknięto {label}: {volume} lots")

    await asyncio.sleep(60)  # Odczekaj między wyjściami
```

---

## 📚 Zobacz także

- [close_position](close_position.md) - zamknięcie całej pozycji
- [close_all_positions](close_all_positions.md) - zamknięcie wszystkich pozycji
- [modify_position_sltp](modify_position_sltp.md) - modyfikacja SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - otwarcie pozycji BUY
