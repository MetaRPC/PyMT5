# Modyfikacja samego Take Profit pozycji (`modify_position_tp`)

> **Metoda Sugar:** wygodna metoda do modyfikacji wyłącznie Take Profit pozycji.

**Informacje o API:**

* **Metoda:** `sugar.modify_position_tp(ticket, tp)`
* **Zwraca:** `True`, jeśli zmodyfikowano pomyślnie, w przeciwnym razie `False`
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Tak | - | Numer ticketu pozycji |
| `tp` | `float` | Tak | - | Nowa cena Take Profit |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `bool` | `True`, jeśli modyfikacja się powiodła (return_code == 10009), w przeciwnym razie `False` |

**Zgłasza:**
- `ValueError`, jeśli nie znaleziono pozycji o podanym tickecie

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Modyfikuje tylko cenę Take Profit
- Pozostawia Stop Loss bez zmian
- Wygodny wrapper wokół `modify_position_sltp()`
- Czytelniejsza składnia dla modyfikacji samego TP

**Kluczowe zachowania:**

- Stop Loss pozostaje bez zmian
- Musi respektować minimalny poziom stopu brokera
- TP musi być poprawny dla kierunku pozycji
- Wewnętrznie wywołuje `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ Pod maską

```
MT5Sugar.modify_position_tp()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Łańcuch wywołań:**

1. Sugar wywołuje modify_position_sltp() z parametrem tp i sl=None
2. Pełny łańcuch opisuje [modify_position_sltp](modify_position_sltp.md)
3. Wartość Stop Loss jest zachowywana z bieżącej pozycji

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Wywołanie wewnętrzne: `src/pymt5/mt5_sugar.py:1196`

---

## Kiedy używać

**Użyj `modify_position_tp()`, gdy:**

- Musisz zmienić tylko Take Profit
- Rozszerzasz cel zysku
- Dodajesz TP do pozycji bez TP
- Stop Loss ma pozostać bez zmian

**Nie używaj, gdy:**

- Musisz zmodyfikować zarówno SL, jak i TP (użyj `modify_position_sltp()`)
- Chcesz zmodyfikować tylko SL (użyj `modify_position_sl()`)

---

## 🔗 Przykłady

### Przykład 1: dodanie TP do pozycji

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otwórz pozycję bez TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # Początkowo bez TP
    )

    print(f"Pozycja otwarta: #{ticket} tylko z SL")

    # Później dodaj Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # TP 100 pips

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP dodany na {tp_price}")

```

### Przykład 2: rozszerzenie celu zysku

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otwórz z konserwatywnym TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # Konserwatywny stosunek R/R 1:1
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"Początkowy TP: {initial_tp} (50 pips)")

    # Jeśli trend trwa, rozszerz TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # Rozszerz TP do 100 pips
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP rozszerzony do {new_tp} (100 pips)")

```

### Przykład 3: dynamiczny TP w oparciu o zmienność

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otwórz pozycję
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # Oblicz TP na podstawie niedawnego ruchu ceny (uproszczone)
    # W rzeczywistości użyj ATR lub innej miary zmienności
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # Ustaw TP na 3x bieżący spread
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Dynamiczny TP ustawiony na {tp_price}")
        print(f"Odległość TP: {tp_distance:.5f}")

```

---

## Częste pułapki

**Pułapka 1: zapominanie, że SL pozostaje bez zmian**
```python
# Jeśli pozycja miała SL na 1.0800, pozostaje on na 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL nadal wynosi 1.0800, nie został usunięty
```

**Rozwiązanie:** aby zmodyfikować również SL, użyj modify_position_sltp()
```python
# Zmodyfikuj oba
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Pułapka 2: zły kierunek TP**
```python
# Pozycja BUY po 1.0850
ticket = await sugar.buy_market()

# BŁĄD: TP poniżej ceny wejścia
await sugar.modify_position_tp(ticket, tp=1.0800)  # Zły kierunek
```

**Rozwiązanie:** pamiętaj — przy BUY: TP powyżej wejścia
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Poprawnie
```

**Pułapka 3: ustawienie TP zbyt blisko**
```python
# Broker wymaga minimalnej odległości
bid = await sugar.get_bid()  # 1.0850

# BŁĄD: TP tylko 2 pips dalej (minimum brokera to 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# Zwraca False
```

**Rozwiązanie:** respektuj minimalny poziom stopu brokera
```python
bid = await sugar.get_bid()

# Użyj co najmniej minimum brokera (np. 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## Wskazówki

**Wskazówka 1: usuń TP, ustawiając go na 0**
```python
# Usuń Take Profit (zachowaj SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**Wskazówka 2: dostosuj TP do wielkości pozycji**
```python
# Większe pozycje = bliższy TP (mniejsze ryzyko)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Duża pozycja: konserwatywny TP (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # Mała pozycja: agresywny TP (100 pips)
        tp = pos.price_open + 0.0100

    # Dla pozycji BUY
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**Wskazówka 3: progresywna korekta TP**
```python
# Rozszerzaj TP w miarę jak pozycja zyskuje
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Progresywne cele

for new_tp in tps:
    # Poczekaj, aż cena zbliży się do bieżącego TP
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP rozszerzony do {new_tp}")
```

---

## 📚 Zobacz także

- [modify_position_sl](modify_position_sl.md) - modyfikacja samego Stop Loss
- [modify_position_sltp](modify_position_sltp.md) - modyfikacja zarówno SL, jak i TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - otwarcie z SL/TP
- [close_position](close_position.md) - zamknięcie pozycji
