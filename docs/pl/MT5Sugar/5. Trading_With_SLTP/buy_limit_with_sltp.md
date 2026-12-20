# Złożenie BUY LIMIT z SL/TP (`buy_limit_with_sltp`)

> **Metoda Sugar:** Składa zlecenie oczekujące BUY LIMIT ze Stop Loss i Take Profit.

**Informacje o API:**

* **Metoda:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Zwraca:** Numer ticketu zlecenia (`int`)
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def buy_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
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
| `sl` | `Optional[float]` | Nie | `None` | Cena Stop Loss (cena bezwzględna) |
| `tp` | `Optional[float]` | Nie | `None` | Cena Take Profit (cena bezwzględna) |
| `sl_pips` | `Optional[float]` | Nie | `None` | Stop Loss w pips od wejścia (alternatywa dla sl) |
| `tp_pips` | `Optional[float]` | Nie | `None` | Take Profit w pips od wejścia (alternatywa dla tp) |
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

- Składa zlecenie BUY LIMIT poniżej bieżącej ceny
- Ustawia SL/TP na zleceniu oczekującym
- Gdy zlecenie się zrealizuje, SL/TP są automatycznie aktywne
- Obsługuje zarówno ceny bezwzględne, jak i pips od wejścia

**Kluczowe zachowania:**

- Cena BUY LIMIT musi być PONIŻEJ bieżącego ASK
- SL/TP obliczane od ceny wejścia (nie od bieżącej ceny)
- BUY: SL poniżej wejścia, TP powyżej wejścia
- Obliczenie pips używa ceny wejścia jako odniesienia
- Zlecenie pozostaje oczekujące do osiągnięcia ceny

---

## ⚡ Pod maską

```
MT5Sugar.buy_limit_with_sltp()
    ↓ jeśli podano pips, pobiera
MT5Sugar.get_symbol_info()
    ↓ oblicza SL/TP od ceny wejścia
    ↓ buduje OrderSendRequest z SL/TP
MT5Service.place_order()
    ↓ wywołuje
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Łańcuch wywołań:**

1. Sugar waliduje parametr ceny wejścia
2. Jeśli podano sl_pips lub tp_pips, pobiera informacje o symbolu dla wartości point
3. Oblicza SL/TP od ceny wejścia: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. Buduje OrderSendRequest z TMT5_ORDER_TYPE_BUY_LIMIT oraz SL/TP
5. Wysyła zlecenie przez Service → Account → gRPC
6. Zwraca ticket zlecenia, zlecenie pozostaje oczekujące

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kiedy używać

**Używaj `buy_limit_with_sltp()`, gdy:**

- Chcesz kupić po niższej cenie z automatycznym zarządzaniem ryzykiem
- Planujesz wejście ze zdefiniowanym SL/TP
- Stosujesz strategię kupna dołka z ochroną
- Ustawiasz zlecenia przed ruchem rynku

**Nie używaj, gdy:**

- Potrzebujesz natychmiastowego wejścia (użyj `buy_market_with_sltp()`)
- Chcesz modyfikować SL/TP po realizacji zlecenia
- Cena może nigdy nie osiągnąć poziomu limit

---

## 🔗 Przykłady

### Przykład 1: Kupno dołka z ochroną w pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Bieżący ASK: 1.0850
    # Złożenie BUY LIMIT po 1.0840 z SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pips poniżej wejścia 1.0840
        tp_pips=100,  # 100 pips powyżej wejścia 1.0840
        comment="Buy dip protected"
    )

    print(f"Zlecenie BUY LIMIT: #{ticket} po 1.0840")
    print(f"Po realizacji: SL=1.0790, TP=1.0940")
```

### Przykład 2: Wejście na poziomie wsparcia

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Wsparcie na 1.0820
    support = 1.0820

    # Złożenie BUY LIMIT na wsparciu z bezwzględnym SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pips poniżej wsparcia
        tp=support + 0.0100,  # TP 100 pips powyżej
        comment="Support bounce"
    )

    print(f"Zlecenie na wsparciu {support}: #{ticket}")
```

### Przykład 3: Handel siatkowy z ochroną

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Bieżący ASK: 1.0850
    # Złożenie siatki zleceń BUY LIMIT poniżej
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"Zlecenie siatki #{ticket} po {entry_price}")

    print(f"Łącznie zleceń siatki: {len(tickets)}")
```

---

## Częste pułapki

**Pułapka 1: Używanie bieżącej ceny do obliczenia SL/TP**
```python
# ŹLE: Obliczanie SL/TP od bieżącej ceny
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# BŁĄD: SL/TP powinny być względem wejścia (1.0840), nie bieżącej (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # ŹLE: Na podstawie bieżącej ceny
    tp=ask + 0.0100   # ŹLE: Na podstawie bieżącej ceny
)
```

**Rozwiązanie:** Oblicz SL/TP od ceny wejścia lub użyj pips
```python
entry_price = 1.0840

# Opcja 1: Użyj pips (automatyczne obliczenie od wejścia)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Opcja 2: Oblicz od ceny wejścia
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # Od wejścia
    tp=entry_price + 0.0100   # Od wejścia
)
```

**Pułapka 2: Cena wejścia powyżej bieżącego ASK**
```python
# BŁĄD: BUY LIMIT musi być PONIŻEJ bieżącej ceny
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Powyżej bieżącego ASK
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Rozwiązanie:** Zapewnij, że cena limit jest poniżej bieżącego ASK
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (poniżej)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Pułapka 3: Pominięcie kierunku SL/TP**
```python
# BŁĄD: SL powyżej wejścia, TP poniżej wejścia (odwrotnie!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # ŹLE: Powyżej wejścia
    tp=1.0830   # ŹLE: Poniżej wejścia
)
```

**Rozwiązanie:** BUY = SL poniżej, TP powyżej
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # Poniżej wejścia
    tp=entry + 0.0100   # Powyżej wejścia
)
```

---

## Wskazówki od profesjonalistów

**Wskazówka 1: Użyj pips dla czystych zleceń**
```python
# Pips automatycznie oblicza poprawne SL/TP od wejścia
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # Będzie 1.0790
    tp_pips=100,  # Będzie 1.0940
    comment="Clean setup"
)
```

**Wskazówka 2: Składaj zlecenia z wyprzedzeniem przy znanych poziomach**
```python
# Kalendarz ekonomiczny: wsparcie na 1.0820
# Złóż zlecenie, zanim rynek osiągnie poziom
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# Zlecenie czeka, aż cena spadnie do 1.0820
```

**Wskazówka 3: Sprawdź status zlecenia później**
```python
# Złóż zlecenie
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Później: sprawdź, czy zrealizowane
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Zlecenie #{ticket} zrealizowane i teraz jest pozycją")
        break

if not filled:
    print(f"Zlecenie #{ticket} wciąż oczekuje")
```

---

## 📚 Zobacz także

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT z SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) - BUY na rynku z SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - BUY LIMIT bez SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modyfikacja SL/TP po realizacji
