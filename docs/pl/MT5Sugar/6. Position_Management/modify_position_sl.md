# Modyfikacja samego Stop Loss pozycji (`modify_position_sl`)

> **Metoda Sugar:** wygodna metoda do modyfikacji wyłącznie Stop Loss pozycji.

**Informacje o API:**

* **Metoda:** `sugar.modify_position_sl(ticket, sl)`
* **Zwraca:** `True`, jeśli zmodyfikowano pomyślnie, w przeciwnym razie `False`
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Tak | - | Numer ticketu pozycji |
| `sl` | `float` | Tak | - | Nowa cena Stop Loss |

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

- Modyfikuje tylko cenę Stop Loss
- Pozostawia Take Profit bez zmian
- Wygodny wrapper wokół `modify_position_sltp()`
- Czytelniejsza składnia dla modyfikacji samego SL

**Kluczowe zachowania:**

- Take Profit pozostaje bez zmian
- Musi respektować minimalny poziom stopu brokera
- SL musi być poprawny dla kierunku pozycji
- Wewnętrznie wywołuje `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ Pod maską

```
MT5Sugar.modify_position_sl()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Łańcuch wywołań:**

1. Sugar wywołuje modify_position_sltp() z parametrem sl i tp=None
2. Pełny łańcuch opisuje [modify_position_sltp](modify_position_sltp.md)
3. Wartość Take Profit jest zachowywana z bieżącej pozycji

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Wywołanie wewnętrzne: `src/pymt5/mt5_sugar.py:1196`

---

## Kiedy używać

**Użyj `modify_position_sl()`, gdy:**

- Musisz zmienić tylko Stop Loss
- Wdrażasz trailing stop
- Przesuwasz SL na próg rentowności
- Take Profit ma pozostać bez zmian

**Nie używaj, gdy:**

- Musisz zmodyfikować zarówno SL, jak i TP (użyj `modify_position_sltp()`)
- Chcesz zmodyfikować tylko TP (użyj `modify_position_tp()`)

---

## 🔗 Przykłady

### Przykład 1: przesunięcie SL na próg rentowności

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otwórz pozycję po 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Poczekaj na zysk 30 pips
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # Przesuń SL na próg rentowności (TP pozostaje na pierwotnym celu)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL przesunięty na próg rentowności: {entry_price}")
                break

        await asyncio.sleep(5)

```

### Przykład 2: zacieśnienie Stop Loss

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otwórz z SL 50 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"Początkowy SL: {initial_sl}")

    # Po pewnym czasie zacieśnij do 30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL zacieśniony do: {new_sl}")

```

### Przykład 3: prosty trailing stop

```python
async def simple_trailing():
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

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # Początkowy SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # Podążaj stopem
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # Przesuwaj SL tylko w górę
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL podążył do: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Częste pułapki

**Pułapka 1: zapominanie, że TP pozostaje bez zmian**
```python
# Jeśli pozycja miała TP na 1.0950, pozostaje on na 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP nadal wynosi 1.0950, nie został usunięty
```

**Rozwiązanie:** aby zmodyfikować również TP, użyj modify_position_sltp()
```python
# Zmodyfikuj oba
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**Pułapka 2: zły kierunek SL**
```python
# Pozycja BUY po 1.0850
ticket = await sugar.buy_market()

# BŁĄD: SL powyżej ceny wejścia
await sugar.modify_position_sl(ticket, sl=1.0900)  # Zły kierunek
```

**Rozwiązanie:** pamiętaj — przy BUY: SL poniżej wejścia
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Poprawnie
```

**Pułapka 3: brak sprawdzenia wartości zwracanej**
```python
# Modyfikacja może się nie powieść (limity brokera itp.)
await sugar.modify_position_sl(ticket, sl=1.0800)
# SL mógł się nie zmienić, jeśli operacja się nie powiodła
```

**Rozwiązanie:** sprawdzaj wartość zwracaną
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("Modyfikacja SL nieudana")
```

---

## Wskazówki

**Wskazówka 1: usuń SL, ustawiając go na 0**
```python
# Usuń Stop Loss (zachowaj TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**Wskazówka 2: zbiorcza modyfikacja SL dla wszystkich pozycji**
```python
# Przesuń wszystkie pozycje na próg rentowności
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # Przesuń SL na cenę wejścia
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Pozycja #{pos.ticket} przesunięta na próg rentowności")
```

**Wskazówka 3: stopniowe zacieśnianie SL**
```python
# Stopniowo zacieśniaj SL w miarę ruchu ceny
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Coraz ciaśniej

for new_sl in stops:
    # Poczekaj, aż cena uzasadni ciaśniejszy SL
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL zacieśniony do {new_sl}")
```

---

## 📚 Zobacz także

- [modify_position_tp](modify_position_tp.md) - modyfikacja samego Take Profit
- [modify_position_sltp](modify_position_sltp.md) - modyfikacja zarówno SL, jak i TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - otwarcie z SL/TP
- [close_position](close_position.md) - zamknięcie pozycji
