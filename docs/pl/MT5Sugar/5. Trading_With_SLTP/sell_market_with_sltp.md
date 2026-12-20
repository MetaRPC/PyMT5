# Otwarcie pozycji SELL z SL/TP (`sell_market_with_sltp`)

> **Metoda Sugar:** Otwiera pozycję SELL na rynku ze Stop Loss i Take Profit w jednym wywołaniu.

**Informacje o API:**

* **Metoda:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Zwraca:** Numer ticketu pozycji (`int`)
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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
| `volume` | `float` | Nie | `0.01` | Wolumen pozycji w lotach |
| `sl` | `Optional[float]` | Nie | `None` | Cena Stop Loss (cena bezwzględna) |
| `tp` | `Optional[float]` | Nie | `None` | Cena Take Profit (cena bezwzględna) |
| `sl_pips` | `Optional[float]` | Nie | `None` | Stop Loss w pips (alternatywa dla sl) |
| `tp_pips` | `Optional[float]` | Nie | `None` | Take Profit w pips (alternatywa dla tp) |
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

- Otwiera pozycję SELL po bieżącej cenie BID
- Automatycznie ustawia Stop Loss i Take Profit
- Obsługuje zarówno ceny bezwzględne, jak i notację w pips
- Oblicza SL/TP z pips na podstawie wartości point symbolu

**Kluczowe zachowania:**

- SELL: SL powyżej wejścia, TP poniżej wejścia
- Można użyć cen bezwzględnych (sl, tp) LUB pips (sl_pips, tp_pips)
- Obliczenie pips: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- Pobiera informacje o symbolu, jeśli użyto pips
- Domyślny poślizg: 10 points

---

## ⚡ Pod maską

```
MT5Sugar.sell_market_with_sltp()
    ↓ pobiera cenę
MT5Service.get_symbol_tick()
    ↓ jeśli podano pips, pobiera
MT5Sugar.get_symbol_info()
    ↓ oblicza ceny SL/TP
    ↓ buduje OrderSendRequest z SL/TP
MT5Service.place_order()
    ↓ wywołuje
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Łańcuch wywołań:**

1. Sugar pobiera bieżący tick (cena BID)
2. Jeśli podano sl_pips lub tp_pips, pobiera informacje o symbolu dla wartości point
3. Oblicza ceny SL/TP: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. Buduje OrderSendRequest z polami stop_loss i take_profit
5. Wysyła zlecenie przez Service → Account → gRPC
6. Zwraca numer ticketu przy powodzeniu

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kiedy używać

**Używaj `sell_market_with_sltp()`, gdy:**

- Potrzebujesz zarządzania ryzykiem od wejścia (wymagane SL/TP)
- Chcesz ustawić SL/TP w pips (łatwiejsze niż obliczanie cen)
- Wdrażasz strategie automatyczne ze stałym stosunkiem ryzyko/zysk
- Oczekujesz spadku ceny ze zdefiniowanym ryzykiem

**Nie używaj, gdy:**

- Chcesz dodać SL/TP później (użyj `sell_market()`, a następnie `modify_position_sltp()`)
- Potrzebujesz złożonej logiki modyfikacji zleceń
- SL/TP nie są początkowo wymagane

---

## 🔗 Przykłady

### Przykład 1: Użycie pips (zalecane)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otwarcie SELL z SL 50 pips i TP 100 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips powyżej wejścia
        tp_pips=100,  # Take Profit 100 pips poniżej wejścia
        comment="1:2 risk/reward"
    )

    print(f"Pozycja SELL otwarta: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (R/R 1:2)")

# Output:
# Pozycja SELL otwarta: #123456796
# SL: 50 pips, TP: 100 pips (R/R 1:2)
```

### Przykład 2: Użycie cen bezwzględnych

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Pobranie bieżącej ceny
    bid = await sugar.get_bid()  # 1.0850

    # Otwarcie SELL z konkretnymi cenami SL/TP
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss na 1.0900 (powyżej wejścia)
        tp=1.0750,  # Take Profit na 1.0750 (poniżej wejścia)
        comment="Resistance/Support levels"
    )

    print(f"SELL po {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### Przykład 3: Strategia trendu spadkowego

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Sprawdzenie, czy w trendzie spadkowym (uproszczone)
    bid = await sugar.get_bid()

    # Otwarcie SELL w oczekiwaniu na kontynuację
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Ciasny stop
        tp_pips=120,  # 3x zysk
        comment="Downtrend continuation"
    )

    print(f"Pozycja SELL: #{ticket}")
    print(f"Ryzyko/Zysk: 1:3")

    # Monitorowanie pozycji
    floating_profit = await sugar.get_floating_profit()
    print(f"Bieżący P&L: ${floating_profit:.2f}")
```

---

## Częste pułapki

**Pułapka 1: Błędny kierunek SL/TP dla SELL**
```python
# BŁĄD: SL poniżej wejścia, TP powyżej wejścia (odwrotnie!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # ŹLE: SL poniżej wejścia
    tp=1.0900   # ŹLE: TP powyżej wejścia
)
# Zlecenie prawdopodobnie zawiedzie lub uruchomi się natychmiast
```

**Rozwiązanie:** Pamiętaj SELL: SL powyżej, TP poniżej
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Poprawnie: SL powyżej wejścia (50 pips)
    tp=1.0750   # Poprawnie: TP poniżej wejścia (100 pips)
)
```

**Pułapka 2: Mylenie logiki SL/TP dla BUY i SELL**
```python
# BUY: SL poniżej, TP powyżej
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 pips PONIŻEJ wejścia
    tp_pips=100  # 100 pips POWYŻEJ wejścia
)

# SELL: SL powyżej, TP poniżej (odwrotnie!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 pips POWYŻEJ wejścia
    tp_pips=100  # 100 pips PONIŻEJ wejścia
)
```

**Pułapka 3: Używanie tych samych cen bezwzględnych dla wielu transakcji**
```python
# BŁĄD: Rynek się przesunął, stare ceny SL/TP nieprawidłowe
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 godzinę później, cena na 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Wciąż prawidłowe, ale bardzo daleko (100 pips!)
    tp=1.0750   # Już osiągnięte! Zlecenie zawodzi
)
```

**Rozwiązanie:** Użyj pips dla spójnego zachowania
```python
# Działa niezależnie od bieżącej ceny
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Później wciąż działa poprawnie
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Wskazówki od profesjonalistów

**Wskazówka 1: Trailing SELL z poprawą wejścia**
```python
# Jeśli cena spada, poczekaj na lepsze wejście
initial_bid = await sugar.get_bid()  # 1.0850

# Poczekaj 60 sekund
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# Lepsze wejście (cena spadła)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**Wskazówka 2: Połącz z poziomami oporu**
```python
# Sprzedaż na oporze z SL powyżej oporu
resistance = 1.0900
bid = await sugar.get_bid()

# Handluj tylko, jeśli blisko oporu
if abs(bid - resistance) < 0.0010:  # W zakresie 10 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 10 pips powyżej oporu
        tp=resistance - 0.0100,  # TP 100 pips poniżej
        comment="Sell at resistance"
    )
```

**Wskazówka 3: Skalowanie wejścia z wieloma pozycjami**
```python
# Otwórz wiele pozycji SELL z różnymi poziomami TP
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # TP 50, 75, 100 pips

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"Otwarto {len(tickets)} skalowanych pozycji")
```

---

## 📚 Zobacz także

- [buy_market_with_sltp](buy_market_with_sltp.md) - Otwarcie BUY z SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT z SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Otwarcie SELL bez SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modyfikacja SL/TP po otwarciu
