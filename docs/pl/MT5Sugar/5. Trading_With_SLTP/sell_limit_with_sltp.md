# Złożenie SELL LIMIT z SL/TP (`sell_limit_with_sltp`)

> **Metoda Sugar:** Składa zlecenie oczekujące SELL LIMIT ze Stop Loss i Take Profit.

**Informacje o API:**

* **Metoda:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Zwraca:** Numer ticketu zlecenia (`int`)
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def sell_limit_with_sltp(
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
| `price` | `float` | Tak | `0.0` | Cena limit (musi być POWYŻEJ bieżącego BID) |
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

- Składa zlecenie SELL LIMIT powyżej bieżącej ceny
- Ustawia SL/TP na zleceniu oczekującym
- Gdy zlecenie się zrealizuje, SL/TP są automatycznie aktywne
- Obsługuje zarówno ceny bezwzględne, jak i pips od wejścia

**Kluczowe zachowania:**

- Cena SELL LIMIT musi być POWYŻEJ bieżącego BID
- SL/TP obliczane od ceny wejścia (nie od bieżącej ceny)
- SELL: SL powyżej wejścia, TP poniżej wejścia
- Obliczenie pips używa ceny wejścia jako odniesienia
- Zlecenie pozostaje oczekujące do osiągnięcia ceny

---

## ⚡ Pod maską

```
MT5Sugar.sell_limit_with_sltp()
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
3. Oblicza SL/TP od ceny wejścia: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. Buduje OrderSendRequest z TMT5_ORDER_TYPE_SELL_LIMIT oraz SL/TP
5. Wysyła zlecenie przez Service → Account → gRPC
6. Zwraca ticket zlecenia, zlecenie pozostaje oczekujące

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kiedy używać

**Używaj `sell_limit_with_sltp()`, gdy:**

- Chcesz sprzedać po wyższej cenie z automatycznym zarządzaniem ryzykiem
- Planujesz wejście ze zdefiniowanym SL/TP
- Stosujesz strategię sprzedaży na wzroście z ochroną
- Ustawiasz zlecenia przed ruchem rynku

**Nie używaj, gdy:**

- Potrzebujesz natychmiastowego wejścia (użyj `sell_market_with_sltp()`)
- Chcesz modyfikować SL/TP po realizacji zlecenia
- Cena może nigdy nie osiągnąć poziomu limit

---

## 🔗 Przykłady

### Przykład 1: Sprzedaż na wzroście z ochroną w pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Bieżący BID: 1.0850
    # Złożenie SELL LIMIT po 1.0870 z SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pips powyżej wejścia 1.0870
        tp_pips=100,  # 100 pips poniżej wejścia 1.0870
        comment="Sell rally protected"
    )

    print(f"Zlecenie SELL LIMIT: #{ticket} po 1.0870")
    print(f"Po realizacji: SL=1.0920, TP=1.0770")
```

### Przykład 2: Wejście na poziomie oporu

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Opór na 1.0900
    resistance = 1.0900

    # Złożenie SELL LIMIT na oporze z bezwzględnym SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pips powyżej oporu
        tp=resistance - 0.0100,  # TP 100 pips poniżej
        comment="Resistance rejection"
    )

    print(f"Zlecenie na oporze {resistance}: #{ticket}")
```

### Przykład 3: Drabina celów zysku

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Najpierw otwórz pozycję SELL
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Następnie złóż zlecenia SELL LIMIT jako cele zysku
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: zamknij 0.1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: zamknij 0.1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: zamknij 0.1, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"Cel zysku #{ticket} po {entry}")
```

---

## Częste pułapki

**Pułapka 1: Cena wejścia poniżej bieżącego BID**
```python
# BŁĄD: SELL LIMIT musi być POWYŻEJ bieżącej ceny
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Poniżej bieżącego BID
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Rozwiązanie:** Zapewnij, że cena limit jest powyżej bieżącego BID
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (powyżej)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Pułapka 2: Błędny kierunek SL/TP dla SELL**
```python
# BŁĄD: SL poniżej wejścia, TP powyżej wejścia (odwrotnie!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # ŹLE: Poniżej wejścia
    tp=1.0900   # ŹLE: Powyżej wejścia
)
```

**Rozwiązanie:** SELL = SL powyżej, TP poniżej
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Powyżej wejścia (1.0920)
    tp=entry - 0.0100   # Poniżej wejścia (1.0770)
)
```

**Pułapka 3: Obliczanie od bieżącej ceny zamiast od wejścia**
```python
# ŹLE: SL/TP względem bieżącej, nie wejścia
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # ŹLE: Od bieżącej (1.0900)
    tp=bid - 0.0100   # ŹLE: Od bieżącej (1.0750)
)
# Gdy zlecenie zrealizuje się po 1.0870, SL jest oddalony tylko o 30 pips!
```

**Rozwiązanie:** Użyj pips lub oblicz od ceny wejścia
```python
entry = 1.0870

# Opcja 1: Użyj pips (automatyczne)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pips od wejścia
    tp_pips=100   # 100 pips od wejścia
)

# Opcja 2: Oblicz od wejścia
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Od wejścia
    tp=entry - 0.0100   # Od wejścia
)
```

---

## Wskazówki od profesjonalistów

**Wskazówka 1: Składaj zlecenia z wyprzedzeniem przy kluczowych poziomach**
```python
# Złóż zlecenia, zanim rynek osiągnie opór
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"Złożono {len(tickets)} zleceń na oporze")
```

**Wskazówka 2: Dynamiczny SL na podstawie odległości wejścia**
```python
# Ciaśniejszy SL dla bliższych celów
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Bliski cel = ciasny SL
    (1.0880, 40),  # Średni cel = średni SL
    (1.0900, 50)   # Daleki cel = szerszy SL
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**Wskazówka 3: Połącz ze skalowaniem pozycji**
```python
# Otwórz małą pozycję, dodaj więcej zleceniami limit
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Dodaj więcej, jeśli cena wzrośnie do oporu
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips powyżej
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"Początkowa: #{initial}, Dodatkowa: #{add_on}")
```

---

## 📚 Zobacz także

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT z SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) - SELL na rynku z SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SELL LIMIT bez SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modyfikacja SL/TP po realizacji
