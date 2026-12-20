# Otwarcie pozycji SELL na rynku (`sell_market`)

> **Metoda Sugar:** Otwiera pozycję SELL po bieżącej cenie rynkowej w jednym wywołaniu.

**Informacje o API:**

* **Metoda:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Zwraca:** Numer ticketu pozycji (`int`)
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def sell_market(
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

- Pobiera bieżącą cenę BID z terminala
- Tworzy żądanie zlecenia rynkowego SELL
- Realizuje zlecenie z tolerancją poślizgu 10 points
- Zwraca numer ticketu przy powodzeniu

**Kluczowe zachowania:**

- SELL = zysk, gdy cena SPADA
- Używa ceny BID (niższa cena)
- Domyślny poślizg: 10 points
- Zgłasza wyjątek, jeśli zlecenie się nie powiedzie
- Pozycja otwiera się natychmiast po cenie rynkowej

---

## ⚡ Pod maską

```
MT5Sugar.sell_market()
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
2. Sugar buduje OrderSendRequest z TMT5_ORDER_TYPE_SELL
3. Sugar wywołuje Service.place_order() z żądaniem
4. Service przekazuje do Account.order_send()
5. Account wysyła żądanie gRPC do terminala
6. Sugar waliduje returned_code == 10009 (TRADE_RETCODE_DONE)
7. Zwraca numer ticketu z result.order

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kiedy używać

**Używaj `sell_market()`, gdy:**

- Oczekujesz, że cena pójdzie W DÓŁ
- Potrzebujesz natychmiastowej realizacji pozycji
- Nie potrzebujesz Stop Loss ani Take Profit (proste wejście)
- Budujesz podstawowe strategie handlowe

**Nie używaj, gdy:**

- Potrzebujesz SL/TP przy wejściu (użyj `sell_market_with_sltp()`)
- Chcesz wejść po konkretnej cenie (użyj `sell_limit()` lub `sell_stop()`)
- Rynek jest zamknięty lub mało płynny
- Cena porusza się zbyt szybko (rozważ zlecenia oczekujące)

---

## 🔗 Przykłady

### Przykład 1: Podstawowa pozycja SELL

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otwarcie pozycji SELL z domyślnym wolumenem (0.01 lota)
    ticket = await sugar.sell_market()
    print(f"Pozycja otwarta: #{ticket}")

# Output:
# Pozycja otwarta: #123456790
```

### Przykład 2: SELL z własnymi parametrami

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Otwarcie pozycji SELL 0.1 lota na GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### Przykład 3: Strategia hedgingowa (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Otwarcie przeciwnych pozycji w celu hedgingu
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Hedge otwarty: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Monitoruj i zamknij zyskowną stronę później
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    except RuntimeError as e:
        print(f"Hedging nieudany: {e}")
```

---

## Częste pułapki

**Pułapka 1: Mylenie BUY i SELL**
```python
# ŹLE: Myślenie, że SELL oznacza "sprzedaj, aby zamknąć" pozycję
# SELL otwiera NOWĄ pozycję, która zyskuje na spadku ceny
ticket = await sugar.sell_market()  # Otwiera nową pozycję SELL

# Aby zamknąć pozycję, użyj zamiast tego close_position()
await sugar.close_position(ticket)
```

**Rozwiązanie:** Pamiętaj: SELL = otwarcie pozycji short
```python
# Otwarcie pozycji short (SELL)
sell_ticket = await sugar.sell_market()  # Zysk, jeśli cena spadnie

# Zamknięcie tej pozycji
await sugar.close_position(sell_ticket)
```

**Pułapka 2: Mylenie ASK z BID w myślach**
```python
# SELL używa ceny BID (niższa)
# Jeśli bieżące ceny: BID=1.08430, ASK=1.08445
# SELL otwiera się po 1.08430 (BID)
# Zysk, jeśli cena spadnie poniżej 1.08430
```

**Rozwiązanie:** Pamiętaj: SELL używa BID, BUY używa ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL otwiera się po BID
sell_ticket = await sugar.sell_market()  # Otwiera się po 1.08430
```

**Pułapka 3: Błędne oczekiwania co do kierunku zysku**
```python
# ŹLE: Oczekiwanie zysku, gdy cena rośnie
ticket = await sugar.sell_market()
# Cena idzie z 1.0843 → 1.0850
# Wynik: STRATA (nie zysk)

# POPRAWNIE: Zysk, gdy cena spada
ticket = await sugar.sell_market()
# Cena idzie z 1.0843 → 1.0835
# Wynik: ZYSK
```

---

## Wskazówki od profesjonalistów

**Wskazówka 1: Sprawdź trend przed SELL**
```python
# Proste przecięcie średniej kroczącej dla trendu
current_price = await sugar.get_bid()

# SELL, gdy cena jest poniżej średniej kroczącej (trend spadkowy)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**Wskazówka 2: Połącz z monitorowaniem pozycji**
```python
import asyncio

# Otwórz SELL i monitoruj zysk
ticket = await sugar.sell_market(volume=0.1)

# Odpytuj zysk pozycji, aż osiągnięty zostanie cel
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # pozycja już nieotwarta
    print(f"Bieżący zysk: ${pos.profit:.2f}")

    # Zamknij, jeśli osiągnięto cel zysku
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**Wskazówka 3: Użyj kontroli spreadu przed SELL**
```python
# Zapewnij wąski spread przed sprzedażą
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips dla EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread zbyt szeroki dla SELL: {spread}")
```

---

## 📚 Zobacz także

- [buy_market](buy_market.md) - Otwarcie pozycji BUY na rynku
- [sell_limit](sell_limit.md) - Złożenie zlecenia oczekującego SELL LIMIT
- [sell_stop](sell_stop.md) - Złożenie zlecenia oczekującego SELL STOP
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - Otwarcie SELL z SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Zamknięcie pozycji po tickecie
