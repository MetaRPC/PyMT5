# Złożenie zlecenia BUY LIMIT (`buy_limit`)

> **Metoda Sugar:** Składa zlecenie oczekujące BUY LIMIT, aby kupić poniżej bieżącej ceny.

**Informacje o API:**

* **Metoda:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Zwraca:** Numer ticketu zlecenia (`int`)
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def buy_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślny | Opis |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nie | `None` | Symbol handlowy (używa domyślnego, jeśli nie podano) |
| `volume` | `float` | Nie | `0.01` | Wolumen zlecenia w lotach |
| `price` | `float` | Tak | `0.0` | Cena limit (musi być PONIŻEJ bieżącego ASK) |
| `comment` | `str` | Nie | `""` | Komentarz zlecenia (widoczny w terminalu) |
| `magic` | `int` | Nie | `0` | Magic number do identyfikacji zlecenia |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `int` | Numer ticketu zlecenia (unikalny identyfikator) |

**Zgłasza:**

- `ValueError`, jeśli nie podano symbolu i nie ustawiono domyślnego
- `RuntimeError`, jeśli złożenie zlecenia się nie powiedzie (returned_code != 10009)

---

## 🏛️ Podstawy

**Co robi:**

- Tworzy zlecenie oczekujące BUY LIMIT
- Zlecenie uruchamia się, gdy cena ASK spadnie do określonego poziomu
- Automatycznie przekształca się w pozycję BUY po uruchomieniu
- Zlecenie pozostaje oczekujące do uruchomienia lub anulowania

**Kluczowe zachowania:**

- Cena BUY LIMIT musi być PONIŻEJ bieżącego ASK
- Zlecenie realizuje się tylko po określonej cenie lub lepszej
- Używane do kupna po niższej cenie (kupno dołka)
- Nie używa poślizgu (zlecenie limit realizuje się po dokładnej cenie)

---

## ⚡ Pod maską

```
MT5Sugar.buy_limit()
    ↓ buduje OrderSendRequest
MT5Service.place_order()
    ↓ wywołuje
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Łańcuch wywołań:**

1. Sugar buduje OrderSendRequest z TMT5_ORDER_TYPE_BUY_LIMIT
2. Sugar wywołuje Service.place_order() z żądaniem
3. Service przekazuje do Account.order_send()
4. Account wysyła żądanie gRPC do terminala
5. Sugar waliduje returned_code == 10009 (TRADE_RETCODE_DONE)
6. Zwraca ticket zlecenia z result.order
7. Zlecenie pozostaje oczekujące w terminalu do osiągnięcia ceny

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kiedy używać

**Używaj `buy_limit()`, gdy:**

- Chcesz kupić po niższej cenie (czekasz na cofnięcie)
- Planujesz wejście zanim cena osiągnie poziom
- Chcesz uniknąć płacenia spreadu przy natychmiastowej realizacji
- Wdrażasz strategię kupna dołka

**Nie używaj, gdy:**

- Potrzebujesz natychmiastowej pozycji (użyj `buy_market()`)
- Chcesz kupić powyżej bieżącej ceny (użyj `buy_stop()`)
- Cena może nigdy nie osiągnąć poziomu limit (rozważ zlecenie rynkowe)

---

## 🔗 Przykłady

### Przykład 1: Podstawowe zlecenie Buy Limit

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Bieżący ASK: 1.0850
    # Złożenie BUY LIMIT po 1.0840 (poniżej bieżącej ceny)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"Złożono zlecenie BUY LIMIT: #{ticket}")

# Output:
# Złożono zlecenie BUY LIMIT: #123456791
```

### Przykład 2: Wiele zleceń limit (handel siatkowy)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Bieżąca cena: 1.0850
    # Złożenie zleceń BUY LIMIT na wielu poziomach
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"Zlecenie #{ticket} po {price}")

    print(f"Łącznie złożonych zleceń: {len(tickets)}")
```

### Przykład 3: Warunkowe zlecenie limit

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Pobranie bieżącej ceny
    ask = await sugar.get_ask()

    # Złożenie limit 20 pips poniżej bieżącej ceny
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips poniżej

    # Zapewnienie, że cena jest rozsądna
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"BUY LIMIT ustawiony po {limit_price}")
    else:
        print("Obliczono nieprawidłową cenę limit")
```

---

## Częste pułapki

**Pułapka 1: Cena powyżej bieżącego ASK**
```python
# BŁĄD: BUY LIMIT musi być PONIŻEJ bieżącej ceny
# Bieżący ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Powyżej bieżącej ceny
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**Rozwiązanie:** Zapewnij, że cena limit jest poniżej bieżącego ASK
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (poniżej bieżącej)
ticket = await sugar.buy_limit(price=limit_price)
```

**Pułapka 2: Błędny format ceny**
```python
# BŁĄD: Używanie pips zamiast ceny
ticket = await sugar.buy_limit(price=20)  # ŹLE: 20 to nie cena
```

**Rozwiązanie:** Użyj rzeczywistej ceny, nie pips
```python
# Najpierw pobierz bieżącą cenę
ask = await sugar.get_ask()  # 1.0850

# Oblicz cenę docelową
target = ask - 0.0020  # 20 pips poniżej dla EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## Wskazówki od profesjonalistów

**Wskazówka 1: Użyj liczby cyfr symbolu dla precyzji ceny**
```python
# Zapewnij, że cena ma poprawną liczbę miejsc dziesiętnych
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# Zaokrąglij cenę limit do liczby cyfr symbolu
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**Wskazówka 2: Monitoruj zlecenia oczekujące**
```python
# Złóż zlecenie limit
ticket = await sugar.buy_limit(price=1.0840)

# Sprawdź, czy zlecenie wciąż oczekuje, czy zostało zrealizowane
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Zlecenie {ticket} wciąż oczekuje")
        break
else:
    print(f"Zlecenie {ticket} zrealizowane (stało się pozycją)")
```

**Wskazówka 3: Połącz ze Stop Loss**
```python
# Złóż zlecenie limit, następnie zmodyfikuj z SL po realizacji
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Poczekaj na realizację zlecenia (staje się pozycją)
# Następnie dodaj stop loss
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # SL 20 pips
    )
except ValueError:
    print("Zlecenie jeszcze niezrealizowane")
```

---

## 📚 Zobacz także

- [sell_limit](sell_limit.md) - Złożenie zlecenia oczekującego SELL LIMIT
- [buy_stop](buy_stop.md) - Złożenie zlecenia oczekującego BUY STOP
- [buy_market](buy_market.md) - Natychmiastowe otwarcie pozycji BUY
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - BUY LIMIT z SL/TP
