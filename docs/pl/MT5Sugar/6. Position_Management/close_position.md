# Pełne zamknięcie pozycji (`close_position`)

> **Metoda Sugar:** zamyka otwartą pozycję po numerze ticketu w jednym wywołaniu.

**Informacje o API:**

* **Metoda:** `sugar.close_position(ticket: int)`
* **Zwraca:** `True`, jeśli zamknięto pomyślnie, w przeciwnym razie `False`
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Tak | - | Numer ticketu pozycji do zamknięcia |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `bool` | `True`, jeśli pozycję zamknięto (return_code == 10009), w przeciwnym razie `False` |

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Zamyka całą pozycję po numerze ticketu
- Automatycznie tworzy przeciwne zlecenie rynkowe (BUY→SELL, SELL→BUY)
- Zwraca logiczny status powodzenia
- Weryfikuje kod zwrotny z terminala

**Kluczowe zachowania:**

- Pozycje BUY zamykane są zleceniem SELL po cenie BID
- Pozycje SELL zamykane są zleceniem BUY po cenie ASK
- Zwraca False, jeśli zamknięcie się nie powiodło (bez wyjątku)
- Po powodzeniu pozycja jest usuwana z terminala

---

## ⚡ Pod maską

```
MT5Sugar.close_position()
    ↓ builds OrderCloseRequest
MT5Service.close_order()
    ↓ calls
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**Łańcuch wywołań:**

1. Sugar tworzy OrderCloseRequest z ticketem
2. Sugar wywołuje Service.close_order()
3. Service przekazuje do Account.order_close()
4. Account wysyła żądanie gRPC do terminala
5. Terminal tworzy przeciwne zlecenie rynkowe, aby zamknąć pozycję
6. Sugar sprawdza return_code == 10009 (TRADE_RETCODE_DONE)
7. Zwraca True przy powodzeniu, False przy niepowodzeniu

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## Kiedy używać

**Użyj `close_position()`, gdy:**

- Musisz całkowicie wyjść z pozycji
- Ręcznie realizujesz zysk lub ucinasz straty
- Awaryjnie zamykasz pozycję
- Porządkujesz pozycje na koniec sesji handlowej

**Nie używaj, gdy:**

- Chcesz zamknąć częściowo (użyj `close_position_partial()`)
- Chcesz zamknąć wszystkie pozycje (użyj `close_all_positions()`)
- Pozycja jest już zamknięta

---

## 🔗 Przykłady

### Przykład 1: podstawowe zamknięcie pozycji

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otwórz pozycję
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Pozycja otwarta: #{ticket}")

    # Zamknij pozycję
    success = await sugar.close_position(ticket)

    if success:
        print(f"Pozycja #{ticket} zamknięta pomyślnie")
    else:
        print(f"Nie udało się zamknąć pozycji #{ticket}")
```

### Przykład 2: zamknięcie ze sprawdzeniem zysku

```python
async def close_with_profit_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otwórz pozycję
    ticket = await sugar.buy_market(volume=0.1)

    # Monitoruj zysk
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Bieżący zysk: ${profit:.2f}")

        # Zamknij, jeśli zysk >= $50 lub strata >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Pozycja zamknięta przy ${profit:.2f}")
                break
            else:
                print("Zamknięcie nieudane, ponawianie...")

        await asyncio.sleep(5)
```

### Przykład 3: zamykanie wielu pozycji

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otwórz wiele pozycji
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Pozycja {i+1}: #{ticket}")

    # Zamknij każdą pozycję
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Zamknięto #{ticket}")
        else:
            print(f"Niepowodzenie #{ticket}")
```

---

## Częste pułapki

**Pułapka 1: brak sprawdzenia wartości zwracanej**
```python
# ŹLE: zakładanie, że zamknięcie zawsze się udaje
await sugar.close_position(ticket)
# Pozycja może nadal być otwarta, jeśli zamknięcie się nie powiodło!
```

**Rozwiązanie:** zawsze sprawdzaj wartość zwracaną
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Nie udało się zamknąć pozycji {ticket}")
    # Obsłuż niepowodzenie (ponów próbę, alert itp.)
```

**Pułapka 2: próba zamknięcia już zamkniętej pozycji**
```python
# Zamknij pozycję
await sugar.close_position(ticket)

# BŁĄD: próba ponownego zamknięcia
await sugar.close_position(ticket)  # Zwraca False
```

**Rozwiązanie:** śledź zamknięte pozycje
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Później: sprawdź przed zamknięciem
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**Pułapka 3: ignorowanie warunków rynkowych**
```python
# Rynek zamknięty w weekend
success = await sugar.close_position(ticket)  # Zwraca False
```

**Rozwiązanie:** sprawdź godziny handlu lub obsłuż to łagodnie
```python
success = await sugar.close_position(ticket)

if not success:
    # Może to być zamknięty rynek, problem z połączeniem itp.
    print("Zamknięcie nieudane - sprawdź status rynku")
```

---

## Wskazówki

**Wskazówka 1: użyj try-except dla odporności**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Pozycja zamknięta")
    else:
        print("Zamknięcie zwróciło False")

except Exception as e:
    print(f"Wyjątek podczas zamykania: {e}")
```

**Wskazówka 2: połącz ze sprawdzeniem zysku pozycji**
```python
# Pobierz końcowy zysk przed zamknięciem
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Zamknięto z zyskiem: ${profit:.2f}")
```

**Wskazówka 3: zamykaj pozycje po magic number**
```python
# Pobierz wszystkie pozycje
positions_data = await sugar._service.get_opened_orders()

# Zamknij tylko pozycje z określonym magic
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Zamknięto magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 Zobacz także

- [close_all_positions](close_all_positions.md) - zamknięcie wszystkich otwartych pozycji
- [close_position_partial](close_position_partial.md) - częściowe zamknięcie pozycji
- [buy_market](../4.%20Simple_Trading/buy_market.md) - otwarcie pozycji BUY
- [sell_market](../4.%20Simple_Trading/sell_market.md) - otwarcie pozycji SELL
