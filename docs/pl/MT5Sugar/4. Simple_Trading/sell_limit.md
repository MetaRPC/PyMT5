# Złożenie zlecenia SELL LIMIT (`sell_limit`)

> **Metoda Sugar:** Składa zlecenie oczekujące SELL LIMIT, aby sprzedać powyżej bieżącej ceny.

**Informacje o API:**

* **Metoda:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Zwraca:** Numer ticketu zlecenia (`int`)
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def sell_limit(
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
| `price` | `float` | Tak | `0.0` | Cena limit (musi być POWYŻEJ bieżącego BID) |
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

- Tworzy zlecenie oczekujące SELL LIMIT
- Zlecenie uruchamia się, gdy cena BID wzrośnie do określonego poziomu
- Automatycznie przekształca się w pozycję SELL po uruchomieniu
- Zlecenie pozostaje oczekujące do uruchomienia lub anulowania

**Kluczowe zachowania:**

- Cena SELL LIMIT musi być POWYŻEJ bieżącego BID
- Zlecenie realizuje się tylko po określonej cenie lub lepszej
- Używane do sprzedaży po wyższej cenie (sprzedaż na wzroście)
- Nie używa poślizgu (zlecenie limit realizuje się po dokładnej cenie)

---

## ⚡ Pod maską

```
MT5Sugar.sell_limit()
    ↓ buduje OrderSendRequest
MT5Service.place_order()
    ↓ wywołuje
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Łańcuch wywołań:**

1. Sugar buduje OrderSendRequest z TMT5_ORDER_TYPE_SELL_LIMIT
2. Sugar wywołuje Service.place_order() z żądaniem
3. Service przekazuje do Account.order_send()
4. Account wysyła żądanie gRPC do terminala
5. Sugar waliduje returned_code == 10009 (TRADE_RETCODE_DONE)
6. Zwraca ticket zlecenia z result.order
7. Zlecenie pozostaje oczekujące w terminalu do osiągnięcia ceny

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kiedy używać

**Używaj `sell_limit()`, gdy:**

- Chcesz sprzedać po wyższej cenie (czekasz na wzrost)
- Planujesz wejście zanim cena osiągnie poziom
- Oczekujesz, że cena wzrośnie, a następnie spadnie (sprzedaż na szczycie)
- Wdrażasz strategię sprzedaży na wzroście

**Nie używaj, gdy:**

- Potrzebujesz natychmiastowej pozycji (użyj `sell_market()`)
- Chcesz sprzedać poniżej bieżącej ceny (użyj `sell_stop()`)
- Cena może nigdy nie osiągnąć poziomu limit (rozważ zlecenie rynkowe)

---

## 🔗 Przykłady

### Przykład 1: Podstawowe zlecenie Sell Limit

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Bieżący BID: 1.0850
    # Złożenie SELL LIMIT po 1.0860 (powyżej bieżącej ceny)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"Złożono zlecenie SELL LIMIT: #{ticket}")

# Output:
# Złożono zlecenie SELL LIMIT: #123456792
```

### Przykład 2: Cele take profit

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Najpierw otwórz pozycję BUY
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"Pozycja BUY: #{buy_ticket}")

    # Ustaw zlecenia SELL LIMIT jako cele zysku
    # Bieżąca cena: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Take profit 30 pips: 0.1 lota
        (0.1, bid + 0.0050),  # Take profit 50 pips: 0.1 lota
        (0.1, bid + 0.0100)   # Take profit 100 pips: 0.1 lota
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"Cel zysku #{ticket} po {price}")
```

### Przykład 3: Sprzedaż na poziomie oporu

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

    # Znany poziom oporu
    resistance = 1.0900

    # Bieżąca cena
    bid = await sugar.get_bid()

    # Złóż zlecenie tylko, jeśli poniżej oporu
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT na oporze {resistance}: #{ticket}")

        # Odległość do oporu
        pips_away = (resistance - bid) / 0.0001
        print(f"Opór jest oddalony o {pips_away:.1f} pips")
    else:
        print("Już powyżej poziomu oporu")
```

---

## Częste pułapki

**Pułapka 1: Cena poniżej bieżącego BID**
```python
# BŁĄD: SELL LIMIT musi być POWYŻEJ bieżącej ceny
# Bieżący BID: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Poniżej bieżącej ceny
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**Rozwiązanie:** Zapewnij, że cena limit jest powyżej bieżącego BID
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (powyżej bieżącej)
ticket = await sugar.sell_limit(price=limit_price)
```

**Pułapka 2: Mylenie z zamknięciem BUY**
```python
# ŹLE: Myślenie, że SELL LIMIT zamknie pozycję BUY
buy_ticket = await sugar.buy_market()

# To NIE zamyka pozycji BUY
# Tworzy NOWE zlecenie oczekujące SELL LIMIT
sell_ticket = await sugar.sell_limit(price=1.0870)

# Aby zamknąć pozycję BUY, użyj:
await sugar.close_position(buy_ticket)
```

**Pułapka 3: Zbyt daleko od bieżącej ceny**
```python
# Zlecenie może nigdy się nie zrealizować, jeśli cena zbyt daleko
bid = await sugar.get_bid()  # 1.0850

# Złożenie 500 pips powyżej (może nigdy nie osiągnąć)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# Zlecenie pozostaje oczekujące w nieskończoność
```

**Rozwiązanie:** Używaj realistycznych celów cenowych
```python
bid = await sugar.get_bid()

# Rozsądny cel: 20-50 pips powyżej
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Wskazówki od profesjonalistów

**Wskazówka 1: Strategia sprzedaży siatkowej**
```python
# Złóż wiele zleceń SELL LIMIT powyżej bieżącej ceny
bid = await sugar.get_bid()

# Utwórz siatkę co 10 pips
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Poziom siatki {i}: {price}")
```

**Wskazówka 2: Połącz ze wsparciem/oporem**
```python
# Analiza techniczna: złóż zlecenie na oporze
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# Złóż SELL LIMIT na najbliższym oporze powyżej
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"Złożono zlecenie na oporze: {level}")
        break
```

---

## 📚 Zobacz także

- [buy_limit](buy_limit.md) - Złożenie zlecenia oczekującego BUY LIMIT
- [sell_stop](sell_stop.md) - Złożenie zlecenia oczekującego SELL STOP
- [sell_market](sell_market.md) - Natychmiastowe otwarcie pozycji SELL
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SELL LIMIT z SL/TP
