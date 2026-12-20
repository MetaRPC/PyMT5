# Otwarcie pozycji BUY na rynku (`buy_market`)

> **Metoda Sugar:** Otwiera pozycję BUY po bieżącej cenie rynkowej w jednym wywołaniu.

**Informacje o API:**

* **Metoda:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Zwraca:** Numer ticketu pozycji (`int`)
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def buy_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślny | Opis |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nie | `None` | Symbol handlowy (używa domyślnego, jeśli nie podano) |
| `volume` | `float` | Nie | `0.01` | Wolumen pozycji w lotach |
| `comment` | `str` | Nie | `""` | Komentarz zlecenia (widoczny w terminalu) |
| `magic` | `int` | Nie | `0` | Magic number do identyfikacji zlecenia |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `int` | Numer ticketu pozycji (unikalny identyfikator) |

**Zgłasza:**

- `ValueError`, jeśli nie podano symbolu i nie ustawiono domyślnego
- `RuntimeError`, jeśli realizacja zlecenia się nie powiedzie (returned_code != 10009)

---

## 🏛️ Podstawy

**Co robi:**

- Pobiera bieżącą cenę ASK z terminala
- Tworzy żądanie zlecenia rynkowego BUY
- Realizuje zlecenie z tolerancją poślizgu 10 points
- Zwraca numer ticketu przy powodzeniu

**Kluczowe zachowania:**

- BUY = zysk, gdy cena ROŚNIE
- Używa ceny ASK (wyższa cena)
- Domyślny poślizg: 10 points
- Zgłasza wyjątek, jeśli zlecenie się nie powiedzie
- Pozycja otwiera się natychmiast po cenie rynkowej

---

## ⚡ Pod maską

```
MT5Sugar.buy_market()
    ↓ pobiera cenę
MT5Service.get_symbol_tick()
    ↓ buduje OrderSendRequest
MT5Service.place_order()
    ↓ wywołuje
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Łańcuch wywołań:**

1. Sugar pobiera bieżący tick przez warstwę Service
2. Sugar buduje OrderSendRequest z TMT5_ORDER_TYPE_BUY
3. Sugar wywołuje Service.place_order() z żądaniem
4. Service przekazuje do Account.order_send()
5. Account wysyła żądanie gRPC do terminala
6. Sugar waliduje returned_code == 10009 (TRADE_RETCODE_DONE)
7. Zwraca numer ticketu z result.order

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kiedy używać

**Używaj `buy_market()`, gdy:**

- Oczekujesz, że cena pójdzie W GÓRĘ
- Potrzebujesz natychmiastowej realizacji pozycji
- Nie potrzebujesz Stop Loss ani Take Profit (proste wejście)
- Budujesz podstawowe strategie handlowe

**Nie używaj, gdy:**

- Potrzebujesz SL/TP przy wejściu (użyj `buy_market_with_sltp()`)
- Chcesz wejść po konkretnej cenie (użyj `buy_limit()` lub `buy_stop()`)
- Rynek jest zamknięty lub mało płynny
- Cena porusza się zbyt szybko (rozważ zlecenia oczekujące)

---

## 🔗 Przykłady

### Przykład 1: Podstawowa pozycja BUY

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otwarcie pozycji BUY z domyślnym wolumenem (0.01 lota)
    ticket = await sugar.buy_market()
    print(f"Pozycja otwarta: #{ticket}")

# Output:
# Pozycja otwarta: #123456789
```

### Przykład 2: BUY z własnymi parametrami

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Otwarcie pozycji BUY 0.1 lota na GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### Przykład 3: Obsługa błędów

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Sukces! Ticket: {ticket}")

        # Pobranie bieżącego salda po transakcji
        balance = await sugar.get_balance()
        print(f"Nowe saldo: ${balance}")

    except RuntimeError as e:
        print(f"Zlecenie nieudane: {e}")
        # Obsłuż niepowodzenie (np. niewystarczający depozyt, zamknięty rynek)
```

---

## Częste pułapki

**Pułapka 1: Niepodanie symbolu**
```python
# BŁĄD: Brak ustawionego domyślnego symbolu
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Zgłasza ValueError
```

**Rozwiązanie:** Zawsze ustaw domyślny lub przekaż symbol jawnie
```python
# Opcja 1: Ustaw domyślny
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Opcja 2: Przekaż jawnie
ticket = await sugar.buy_market(symbol="EURUSD")
```

**Pułapka 2: Niewystarczający depozyt**
```python
# BŁĄD: Próba otwarcia pozycji większej, niż pozwala depozyt konta
try:
    ticket = await sugar.buy_market(volume=10.0)  # Zbyt duża
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**Rozwiązanie:** Sprawdź wolny depozyt przed handlem
```python
free_margin = await sugar.get_free_margin()
# Oblicz bezpieczny wolumen na podstawie wolnego depozytu
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**Pułapka 3: Rynek zamknięty**
```python
# BŁĄD: Próba handlu w weekend lub święta
try:
    ticket = await sugar.buy_market()  # Rynek zamknięty
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**Rozwiązanie:** Sprawdź godziny handlu lub obsłuż elegancko
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Rynek zamknięty, ponowna próba później")
    else:
        raise
```

---

## Wskazówki od profesjonalistów

**Wskazówka 1: Zapisz ticket do późniejszych operacji**
```python
# Otwórz pozycję i zapisz ticket
ticket = await sugar.buy_market(volume=0.1)

# Później: zamknij tę konkretną pozycję
await sugar.close_position(ticket)
```

**Wskazówka 2: Użyj magic numbers do grupowania transakcji**
```python
# Transakcje strategii 1 używają magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# Transakcje strategii 2 używają magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# Zamknij tylko transakcje strategii 1, filtrując magic number
```

**Wskazówka 3: Sprawdź cenę przed otwarciem**
```python
# Zwaliduj, że cena wejścia jest rozsądna
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Handluj tylko, jeśli spread jest rozsądny
if spread < 0.0005:  # 5 pips dla EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread zbyt szeroki: {spread}")
```

---

## 📚 Zobacz także

- [sell_market](sell_market.md) - Otwarcie pozycji SELL na rynku
- [buy_limit](buy_limit.md) - Złożenie zlecenia oczekującego BUY LIMIT
- [buy_stop](buy_stop.md) - Złożenie zlecenia oczekującego BUY STOP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Otwarcie BUY z SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Zamknięcie pozycji po tickecie
