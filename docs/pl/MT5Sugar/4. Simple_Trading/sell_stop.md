# Złożenie zlecenia SELL STOP (`sell_stop`)

> **Metoda Sugar:** Składa zlecenie oczekujące SELL STOP, aby sprzedać poniżej bieżącej ceny (wejście na przełamaniu).

**Informacje o API:**

* **Metoda:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Zwraca:** Numer ticketu zlecenia (`int`)
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def sell_stop(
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
| `price` | `float` | Tak | `0.0` | Cena stop (musi być PONIŻEJ bieżącego BID) |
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

- Tworzy zlecenie oczekujące SELL STOP
- Zlecenie uruchamia się, gdy cena BID spadnie do określonego poziomu
- Automatycznie przekształca się w pozycję SELL po uruchomieniu
- Zlecenie pozostaje oczekujące do uruchomienia lub anulowania

**Kluczowe zachowania:**

- Cena SELL STOP musi być PONIŻEJ bieżącego BID
- Używane do handlu na przełamaniu (sprzedaż, gdy cena przebija wsparcie)
- Realizuje się po cenie rynkowej po osiągnięciu ceny stop (nie po dokładnej cenie)
- Przydatne w strategiach podążania za trendem i przełamania wsparcia

---

## ⚡ Pod maską

```
MT5Sugar.sell_stop()
    ↓ buduje OrderSendRequest
MT5Service.place_order()
    ↓ wywołuje
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Łańcuch wywołań:**

1. Sugar buduje OrderSendRequest z TMT5_ORDER_TYPE_SELL_STOP
2. Sugar wywołuje Service.place_order() z żądaniem
3. Service przekazuje do Account.order_send()
4. Account wysyła żądanie gRPC do terminala
5. Sugar waliduje returned_code == 10009 (TRADE_RETCODE_DONE)
6. Zwraca ticket zlecenia z result.order
7. Zlecenie pozostaje oczekujące do osiągnięcia poziomu stop przez cenę

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kiedy używać

**Używaj `sell_stop()`, gdy:**

- Handlujesz przełamania poniżej wsparcia
- Podążasz za trendem spadkowym (sprzedaż momentum)
- Chcesz wejść tylko, jeśli cena potwierdzi kierunek
- Wdrażasz strategie przełamania

**Nie używaj, gdy:**

- Potrzebujesz natychmiastowej pozycji (użyj `sell_market()`)
- Chcesz sprzedać po wyższej cenie (użyj `sell_limit()`)
- Cena może się odwrócić przed osiągnięciem stopu
- Na rynku bocznym (fałszywe przełamania)

---

## 🔗 Przykłady

### Przykład 1: Podstawowe wejście na przełamaniu

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Bieżący BID: 1.0850
    # Wsparcie na 1.0830
    # Złożenie SELL STOP poniżej wsparcia
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"Złożono zlecenie SELL STOP: #{ticket}")

# Output:
# Złożono zlecenie SELL STOP: #123456794
```

### Przykład 2: Wiele poziomów wsparcia

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Bieżąca cena: 1.0850
    # Kluczowe poziomy wsparcia
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Złóż SELL STOP nieco poniżej każdego wsparcia
        stop_price = support - 0.0005  # 5 pips poniżej

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP po {stop_price}: #{ticket}")

    print(f"Łącznie zleceń przełamania: {len(tickets)}")
```

### Przykład 3: Podążanie za trendem z SELL STOP

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Pobranie bieżącego dołka
    bid = await sugar.get_bid()

    # Złożenie SELL STOP 20 pips poniżej bieżącej ceny
    # (wchodzi tylko, jeśli trend spadkowy jest kontynuowany)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips poniżej

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP po {stop_price} (potwierdza trend spadkowy)")
    print(f"Zlecenie: #{ticket}")
```

---

## Częste pułapki

**Pułapka 1: Cena powyżej bieżącego BID**
```python
# BŁĄD: SELL STOP musi być PONIŻEJ bieżącej ceny
# Bieżący BID: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Powyżej bieżącej ceny
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**Rozwiązanie:** Zapewnij, że cena stop jest poniżej bieżącego BID
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (poniżej bieżącej)
ticket = await sugar.sell_stop(price=stop_price)
```

**Pułapka 2: Mylenie SELL STOP z SELL LIMIT**
```python
# SELL LIMIT: Sprzedaż POWYŻEJ bieżącej ceny (lepsza cena)
# SELL STOP: Sprzedaż PONIŻEJ bieżącej ceny (przełamanie)

# Bieżąca cena: 1.0850

# LIMIT: Sprzedaj, jeśli cena wzrośnie do 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: Sprzedaj, jeśli cena spadnie do 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**Pułapka 3: Fałszywe przełamania**
```python
# Cena dotyka poziomu stop, a następnie się odwraca
# Zlecenie uruchamia się po 1.0830, następnie cena wzrasta do 1.0850
# Wynik: Natychmiastowa strata

# Zlecenie stop złożone po 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# Cena skacze do 1.0829 (uruchamia zlecenie)
# Cena wzrasta z powrotem do 1.0850 (strata)
```

**Rozwiązanie:** Złóż stop poza istotnym poziomem z buforem
```python
# Dodaj bufor poza wsparciem
support = 1.0830
buffer = 0.0005  # bufor 5 pips

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Wskazówki od profesjonalistów

**Wskazówka 1: Użyj z dziennym dołkiem**
```python
# Strategia przełamania: sprzedaż poniżej wczorajszego dołka
yesterday_low = 1.0835

# Złóż SELL STOP 5 pips poniżej
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**Wskazówka 2: Połącz z wieloma interwałami czasowymi**
```python
# Złóż SELL STOP poniżej wsparcia na wielu interwałach czasowych
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# Użyj najsilniejszego (najniższego) wsparcia
main_support = min(h4_support, h1_support, m15_support)

# Złóż poniżej najsilniejszego wsparcia
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 Zobacz także

- [buy_stop](buy_stop.md) - Złożenie zlecenia oczekującego BUY STOP
- [sell_limit](sell_limit.md) - Złożenie zlecenia oczekującego SELL LIMIT
- [sell_market](sell_market.md) - Natychmiastowe otwarcie pozycji SELL
