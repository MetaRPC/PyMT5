# Otwarcie pozycji BUY z SL/TP (`buy_market_with_sltp`)

> **Metoda Sugar:** Otwiera pozycję BUY na rynku ze Stop Loss i Take Profit w jednym wywołaniu.

**Informacje o API:**

* **Metoda:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Zwraca:** Numer ticketu pozycji (`int`)
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def buy_market_with_sltp(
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

- Otwiera pozycję BUY po bieżącej cenie ASK
- Automatycznie ustawia Stop Loss i Take Profit
- Obsługuje zarówno ceny bezwzględne, jak i notację w pips
- Oblicza SL/TP z pips na podstawie wartości point symbolu

**Kluczowe zachowania:**

- BUY: SL poniżej wejścia, TP powyżej wejścia
- Można użyć cen bezwzględnych (sl, tp) LUB pips (sl_pips, tp_pips)
- Obliczenie pips: `cena ± (pips × point × 10)`
- Pobiera informacje o symbolu, jeśli użyto pips
- Domyślny poślizg: 10 points

---

## ⚡ Pod maską

```
MT5Sugar.buy_market_with_sltp()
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

1. Sugar pobiera bieżący tick (cena ASK)
2. Jeśli podano sl_pips lub tp_pips, pobiera informacje o symbolu dla wartości point
3. Oblicza ceny SL/TP: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. Buduje OrderSendRequest z polami stop_loss i take_profit
5. Wysyła zlecenie przez Service → Account → gRPC
6. Zwraca numer ticketu przy powodzeniu

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kiedy używać

**Używaj `buy_market_with_sltp()`, gdy:**

- Potrzebujesz zarządzania ryzykiem od wejścia (wymagane SL/TP)
- Chcesz ustawić SL/TP w pips (łatwiejsze niż obliczanie cen)
- Wdrażasz strategie automatyczne ze stałym stosunkiem ryzyko/zysk
- Potrzebujesz pozycji otwartej z ochroną natychmiast

**Nie używaj, gdy:**

- Chcesz dodać SL/TP później (użyj `buy_market()`, a następnie `modify_position_sltp()`)
- Potrzebujesz złożonej logiki modyfikacji zleceń
- SL/TP nie są początkowo wymagane

---

## 🔗 Przykłady

### Przykład 1: Użycie pips (zalecane)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Otwarcie BUY z SL 50 pips i TP 100 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips poniżej wejścia
        tp_pips=100,  # Take Profit 100 pips powyżej wejścia
        comment="1:2 risk/reward"
    )

    print(f"Pozycja BUY otwarta: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (R/R 1:2)")

# Output:
# Pozycja BUY otwarta: #123456795
# SL: 50 pips, TP: 100 pips (R/R 1:2)
```

### Przykład 2: Użycie cen bezwzględnych

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Pobranie bieżącej ceny
    ask = await sugar.get_ask()  # 1.0850

    # Otwarcie BUY z konkretnymi cenami SL/TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss na 1.0800
        tp=1.0950,  # Take Profit na 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY po {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### Przykład 3: Strategia zarządzania ryzykiem

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Stałe ryzyko: 1% salda konta
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # Ryzyko 1%

    # Obliczenie wolumenu na podstawie SL 50 pips
    # Dla EURUSD: 1 pip = $1 na 0.1 lota
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Uproszczone

    # Otwarcie ze stosunkiem ryzyko/zysk 1:2
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2x zysk
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Pozycja: #{ticket}")
    print(f"Ryzyko: ${risk_amount:.2f} (1% z ${balance})")
    print(f"Wolumen: {volume:.2f} lotów")
```

---

## Częste pułapki

**Pułapka 1: Mieszanie pips i cen**
```python
# BŁĄD: Nie mieszaj sl/tp z sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Cena bezwzględna
    tp_pips=100     # Pips
)
# Oba zostaną użyte, tp_pips nadpisuje tp
```

**Rozwiązanie:** Użyj albo bezwzględnych, ALBO pips, nie obu
```python
# Opcja 1: Wszystko w pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Opcja 2: Wszystko bezwzględne
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**Pułapka 2: Błędny kierunek SL/TP dla BUY**
```python
# BŁĄD: SL powyżej wejścia, TP poniżej wejścia (odwrotnie!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # ŹLE: SL powyżej wejścia
    tp=1.0800   # ŹLE: TP poniżej wejścia
)
# Zlecenie prawdopodobnie zawiedzie lub uruchomi się natychmiast
```

**Rozwiązanie:** Pamiętaj BUY: SL poniżej, TP powyżej
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Poprawnie: SL poniżej wejścia (50 pips)
    tp=1.0950   # Poprawnie: TP powyżej wejścia (100 pips)
)
```

**Pułapka 3: SL/TP zbyt blisko wejścia**
```python
# BŁĄD: Nie uwzględniono minimalnego poziomu stop brokera
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # Zbyt blisko (minimum brokera to 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**Rozwiązanie:** Sprawdź minimalny poziom stop brokera
```python
# Użyj rozsądnych dystansów SL/TP
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Powyżej minimum brokera
    tp_pips=40
)
```

---

## Wskazówki od profesjonalistów

**Wskazówka 1: Szybki stosunek ryzyko/zysk 1:2**
```python
# Ustaw TP na 2x SL dla R/R 1:2
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**Wskazówka 2: Użyj pips dla spójnego ryzyka na różnych symbolach**
```python
# Te same wartości pips działają na różnych symbolach
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol} pozycja: #{ticket}")
```

**Wskazówka 3: Oblicz rzeczywistą kwotę ryzyka**
```python
# Sprawdź rzeczywiste ryzyko w dolarach przed handlem
sl_pips = 50
volume = 0.1

# Dla EURUSD: 1 pip ≈ $1 na 0.1 lota
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"Ryzyko: ${risk_dollars} dla {volume} lotów przy SL {sl_pips} pips")

if risk_dollars <= 100:  # Kontrola maksymalnego ryzyka
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 Zobacz także

- [sell_market_with_sltp](sell_market_with_sltp.md) - Otwarcie SELL z SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT z SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Otwarcie BUY bez SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modyfikacja SL/TP po otwarciu
