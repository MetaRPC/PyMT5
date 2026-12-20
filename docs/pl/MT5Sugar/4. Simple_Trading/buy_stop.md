# Złożenie zlecenia BUY STOP (`buy_stop`)

> **Metoda Sugar:** Składa zlecenie oczekujące BUY STOP, aby kupić powyżej bieżącej ceny (wejście na wybiciu).

**Informacje o API:**

* **Metoda:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Zwraca:** Numer ticketu zlecenia (`int`)
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def buy_stop(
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
| `price` | `float` | Tak | `0.0` | Cena stop (musi być POWYŻEJ bieżącego ASK) |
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

- Tworzy zlecenie oczekujące BUY STOP
- Zlecenie uruchamia się, gdy cena ASK wzrośnie do określonego poziomu
- Automatycznie przekształca się w pozycję BUY po uruchomieniu
- Zlecenie pozostaje oczekujące do uruchomienia lub anulowania

**Kluczowe zachowania:**

- Cena BUY STOP musi być POWYŻEJ bieżącego ASK
- Używane do handlu na wybiciu (kupno, gdy cena przebija opór)
- Realizuje się po cenie rynkowej po osiągnięciu ceny stop (nie po dokładnej cenie)
- Przydatne w strategiach podążania za trendem

---

## ⚡ Pod maską

```
MT5Sugar.buy_stop()
    ↓ buduje OrderSendRequest
MT5Service.place_order()
    ↓ wywołuje
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Łańcuch wywołań:**

1. Sugar buduje OrderSendRequest z TMT5_ORDER_TYPE_BUY_STOP
2. Sugar wywołuje Service.place_order() z żądaniem
3. Service przekazuje do Account.order_send()
4. Account wysyła żądanie gRPC do terminala
5. Sugar waliduje returned_code == 10009 (TRADE_RETCODE_DONE)
6. Zwraca ticket zlecenia z result.order
7. Zlecenie pozostaje oczekujące do osiągnięcia poziomu stop przez cenę

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kiedy używać

**Używaj `buy_stop()`, gdy:**

- Handlujesz wybicia powyżej oporu
- Podążasz za trendem wzrostowym (kupno momentum)
- Chcesz wejść tylko, jeśli cena potwierdzi kierunek
- Wdrażasz strategie wybicia

**Nie używaj, gdy:**

- Potrzebujesz natychmiastowej pozycji (użyj `buy_market()`)
- Chcesz kupić po niższej cenie (użyj `buy_limit()`)
- Cena może się odwrócić przed osiągnięciem stopu
- Na rynku bocznym (fałszywe wybicia)

---

## 🔗 Przykłady

### Przykład 1: Podstawowe wejście na wybiciu

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Bieżący ASK: 1.0850
    # Opór na 1.0870
    # Złożenie BUY STOP powyżej oporu
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"Złożono zlecenie BUY STOP: #{ticket}")

# Output:
# Złożono zlecenie BUY STOP: #123456793
```

### Przykład 2: Wiele poziomów wybicia

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Bieżąca cena: 1.0850
    # Kluczowe poziomy oporu
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Złóż BUY STOP nieco powyżej każdego oporu
        stop_price = resistance + 0.0005  # 5 pips powyżej

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP po {stop_price}: #{ticket}")

    print(f"Łącznie zleceń wybicia: {len(tickets)}")
```

### Przykład 3: Podążanie za trendem z BUY STOP

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Pobranie bieżącego szczytu
    ask = await sugar.get_ask()

    # Złożenie BUY STOP 20 pips powyżej bieżącej ceny
    # (wchodzi tylko, jeśli trend wzrostowy jest kontynuowany)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips powyżej

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP po {stop_price} (potwierdza trend wzrostowy)")
    print(f"Zlecenie: #{ticket}")
```

---

## Częste pułapki

**Pułapka 1: Cena poniżej bieżącego ASK**
```python
# BŁĄD: BUY STOP musi być POWYŻEJ bieżącej ceny
# Bieżący ASK: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Poniżej bieżącej ceny
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**Rozwiązanie:** Zapewnij, że cena stop jest powyżej bieżącego ASK
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (powyżej bieżącej)
ticket = await sugar.buy_stop(price=stop_price)
```

**Pułapka 2: Mylenie BUY STOP z BUY LIMIT**
```python
# BUY LIMIT: Kupno PONIŻEJ bieżącej ceny (lepsza cena)
# BUY STOP: Kupno POWYŻEJ bieżącej ceny (wybicie)

# Bieżąca cena: 1.0850

# LIMIT: Kup, jeśli cena spadnie do 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: Kup, jeśli cena wzrośnie do 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**Pułapka 3: Fałszywe wybicia**
```python
# Cena dotyka poziomu stop, a następnie się odwraca
# Zlecenie uruchamia się po 1.0870, następnie cena spada do 1.0850
# Wynik: Natychmiastowa strata

# Zlecenie stop złożone po 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# Cena skacze do 1.0871 (uruchamia zlecenie)
# Cena spada z powrotem do 1.0850 (strata)
```

**Rozwiązanie:** Złóż stop poza istotnym poziomem z buforem
```python
# Dodaj bufor poza oporem
resistance = 1.0870
buffer = 0.0005  # bufor 5 pips

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Wskazówki od profesjonalistów

**Wskazówka 1: Połącz ze Stop Loss**
```python
# Złóż BUY STOP z natychmiastowym planem SL
stop_price = 1.0870
stop_loss = 1.0850  # 20 pips poniżej wejścia

# Złóż zlecenie
ticket = await sugar.buy_stop(price=stop_price)

# Po realizacji zlecenia (staje się pozycją) dodaj SL
# Monitoruj i zmodyfikuj po otwarciu pozycji
```

**Wskazówka 2: Użyj z dziennym szczytem**
```python
# Strategia wybicia: kupno powyżej wczorajszego szczytu
yesterday_high = 1.0865

# Złóż BUY STOP 5 pips powyżej
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 Zobacz także

- [sell_stop](sell_stop.md) - Złożenie zlecenia oczekującego SELL STOP
- [buy_limit](buy_limit.md) - Złożenie zlecenia oczekującego BUY LIMIT
- [buy_market](buy_market.md) - Natychmiastowe otwarcie pozycji BUY
