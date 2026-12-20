# Modyfikacja SL/TP pozycji (`modify_position_sltp`)

> **Metoda Sugar:** modyfikuje Stop Loss i/lub Take Profit otwartej pozycji.

**Informacje o API:**

* **Metoda:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **Zwraca:** `True`, jeśli zmodyfikowano pomyślnie, w przeciwnym razie `False`
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Tak | - | Numer ticketu pozycji |
| `sl` | `Optional[float]` | Nie | `None` | Nowa cena Stop Loss (None zachowuje bieżącą) |
| `tp` | `Optional[float]` | Nie | `None` | Nowa cena Take Profit (None zachowuje bieżącą) |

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

- Pobiera bieżącą pozycję po tickecie
- Modyfikuje Stop Loss i/lub Take Profit
- Zachowuje niemodyfikowane wartości
- Weryfikuje modyfikację z terminalem

**Kluczowe zachowania:**

- Przekaż `None`, aby zachować bieżący SL lub TP bez zmian
- Musi respektować minimalny poziom stopu brokera
- SL/TP musi być poprawny dla kierunku pozycji
- Zwraca False, jeśli modyfikacja się nie powiodła

---

## ⚡ Pod maską

```
MT5Sugar.modify_position_sltp()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ finds position, preserves current SL/TP
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ calls
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Łańcuch wywołań:**

1. Sugar pobiera wszystkie pozycje przez Service.get_opened_orders()
2. Sugar szuka pozycji o pasującym tickecie
3. Jeśli nie znajdzie, zgłasza ValueError
4. Sugar zachowuje bieżący SL/TP, jeśli nowe wartości to None
5. Sugar tworzy OrderModifyRequest z ticketem i nowym SL/TP
6. Sugar wywołuje Service.modify_order()
7. Service przekazuje do Account.order_modify()
8. Zwraca True, jeśli returned_code == 10009, w przeciwnym razie False

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## Kiedy używać

**Użyj `modify_position_sltp()`, gdy:**

- Korygujesz Stop Loss po tym, jak pozycja wejdzie w zysk
- Ustawiasz Take Profit po otwarciu pozycji
- Wdrażasz strategie trailing stop
- Korygujesz zarządzanie ryzykiem

**Nie używaj, gdy:**

- Chcesz zmodyfikować tylko SL (użyj `modify_position_sl()` dla czytelności)
- Chcesz zmodyfikować tylko TP (użyj `modify_position_tp()` dla czytelności)
- Pozycja jest już zamknięta

---

## 🔗 Przykłady

### Przykład 1: dodanie SL/TP do istniejącej pozycji

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otwórz pozycję bez SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Pozycja otwarta: #{ticket}")

    # Dodaj SL/TP po otwarciu
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss na 1.0800
        tp=1.0950   # Take Profit na 1.0950
    )

    if success:
        print("SL/TP dodane pomyślnie")
    else:
        print("Nie udało się dodać SL/TP")

```

### Przykład 2: przesunięcie Stop Loss na próg rentowności

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otwórz pozycję BUY po 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Początkowy SL 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Monitoruj pozycję
    while True:
        current_price = await sugar.get_bid()

        # Przesuń SL na próg rentowności przy zysku 30 pips
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Przesuń SL na wejście (próg rentowności)
                tp=None          # Zachowaj TP bez zmian
            )

            if success:
                print("Stop Loss przesunięty na próg rentowności")
                break

        await asyncio.sleep(5)

```

### Przykład 3: trailing stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otwórz pozycję BUY
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # Początkowy SL 50 pips

    # Ustaw początkowy SL
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # Podążaj stopem
    while True:
        current_price = await sugar.get_bid()

        # Aktualizuj najlepszą cenę
        if current_price > best_price:
            best_price = current_price

            # Oblicz nowy SL
            new_sl = best_price - trailing_distance

            # Przesuwaj SL tylko w górę, nigdy w dół
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL podążył do {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Częste pułapki

**Pułapka 1: zły kierunek SL/TP**
```python
# Pozycja BUY otwarta po 1.0850
ticket = await sugar.buy_market()

# BŁĄD: SL powyżej wejścia, TP poniżej wejścia (na odwrót!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # ŹLE: SL powyżej wejścia
    tp=1.0800   # ŹLE: TP poniżej wejścia
)
# Modyfikacja najpewniej się nie powiedzie
```

**Rozwiązanie:** pamiętaj — przy BUY: SL poniżej, TP powyżej
```python
# Pozycja BUY po 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Poprawnie: SL poniżej wejścia
    tp=1.0950   # Poprawnie: TP powyżej wejścia
)
```

**Pułapka 2: brak obsługi braku pozycji**
```python
# Pozycja już zamknięta lub nieprawidłowy ticket
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**Rozwiązanie:** najpierw sprawdź, czy pozycja istnieje
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Nie znaleziono pozycji {ticket}")
```

**Pułapka 3: SL/TP zbyt blisko bieżącej ceny**
```python
# Broker wymaga minimalnego poziomu stopu 10 pips
bid = await sugar.get_bid()  # 1.0850

# BŁĄD: SL tylko 2 pips dalej (minimum brokera to 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # Zbyt blisko!
)
# Zwraca False
```

**Rozwiązanie:** respektuj minimalny poziom stopu brokera
```python
bid = await sugar.get_bid()

# Użyj co najmniej minimum brokera (np. 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pips dalej
)
```

---

## Wskazówki

**Wskazówka 1: modyfikuj tylko to, czego potrzebujesz**
```python
# Zmodyfikuj tylko SL, zachowaj TP bez zmian
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Zmodyfikuj tylko TP, zachowaj SL bez zmian
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# Zmodyfikuj oba
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Wskazówka 2: usuń SL/TP, ustawiając na 0**
```python
# Usuń Stop Loss i Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**Wskazówka 3: zbiorcza modyfikacja wielu pozycji**
```python
# Zmodyfikuj SL dla wszystkich pozycji
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # Przesuń SL na próg rentowności dla wszystkich zyskownych pozycji
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Cena wejścia
            tp=None
        )
        print(f"Pozycja #{pos.ticket} przesunięta na próg rentowności")
```

---

## 📚 Zobacz także

- [modify_position_sl](modify_position_sl.md) - modyfikacja samego Stop Loss
- [modify_position_tp](modify_position_tp.md) - modyfikacja samego Take Profit
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - otwarcie z SL/TP
- [close_position](close_position.md) - pełne zamknięcie pozycji
