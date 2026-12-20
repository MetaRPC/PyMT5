# Legg inn BUY LIMIT med SL/TP (`buy_limit_with_sltp`)

> **Sugar-metode:** legger inn ventende BUY LIMIT-ordre med Stop Loss og Take Profit.

**API-informasjon:**

* **Metode:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Returverdi:** ordrens ticket-nummer (`int`)
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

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

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `symbol` | `Optional[str]` | Nei | `None` | Handelssymbol (bruker standard hvis ikke angitt) |
| `volume` | `float` | Nei | `0.01` | Ordrevolum i lot |
| `price` | `float` | Ja | `0.0` | Limit-pris (må være UNDER gjeldende ASK) |
| `sl` | `Optional[float]` | Nei | `None` | Stop Loss-pris (absolutt pris) |
| `tp` | `Optional[float]` | Nei | `None` | Take Profit-pris (absolutt pris) |
| `sl_pips` | `Optional[float]` | Nei | `None` | Stop Loss i pip fra inngang (alternativ til sl) |
| `tp_pips` | `Optional[float]` | Nei | `None` | Take Profit i pip fra inngang (alternativ til tp) |
| `comment` | `str` | Nei | `""` | Ordrekommentar (synlig i terminalen) |
| `magic` | `int` | Nei | `0` | Magic-nummer for å identifisere ordren |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `int` | Ordrens ticket-nummer (unik identifikator) |

**Kaster:**

- `ValueError` hvis symbol ikke er angitt og ingen standard er satt
- `RuntimeError` hvis innlegging av ordre feiler (returned_code != 10009)

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Legger inn BUY LIMIT-ordre under gjeldende pris
- Setter SL/TP på den ventende ordren
- Når ordren fylles, er SL/TP automatisk aktive
- Støtter både absolutte priser og pip fra inngang

**Viktig oppførsel:**

- BUY LIMIT-prisen må være UNDER gjeldende ASK
- SL/TP beregnes fra inngangspris (ikke gjeldende pris)
- BUY: SL under inngang, TP over inngang
- Pip-beregning bruker inngangsprisen som referanse
- Ordren forblir ventende til prisen er nådd

---

## ⚡ Under panseret

```
MT5Sugar.buy_limit_with_sltp()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP from entry price
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar validerer parameteren for inngangspris
2. Hvis sl_pips eller tp_pips er angitt, hentes symbolinfo for punktverdi
3. Beregner SL/TP fra inngangspris: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. Bygger OrderSendRequest med TMT5_ORDER_TYPE_BUY_LIMIT og SL/TP
5. Sender ordren gjennom Service → Account → gRPC
6. Returnerer ordre-ticket, ordren forblir ventende

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Når du bruker den

**Bruk `buy_limit_with_sltp()` når:**

- du vil kjøpe til lavere pris med automatisk risikostyring
- du planlegger inngang med forhåndsdefinerte SL/TP
- du kjører en «kjøp på dip»-strategi med beskyttelse
- du setter opp ordre før markedet beveger seg

**Ikke bruk den når:**

- du trenger umiddelbar inngang (bruk `buy_market_with_sltp()`)
- du vil endre SL/TP etter at ordren fylles
- prisen kanskje aldri når limit-nivået

---

## 🔗 Eksempler

### Eksempel 1: kjøp på dip med pip-beskyttelse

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

    # Gjeldende ASK: 1.0850
    # Legg inn BUY LIMIT på 1.0840 med SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pip under inngang 1.0840
        tp_pips=100,  # 100 pip over inngang 1.0840
        comment="Buy dip protected"
    )

    print(f"BUY LIMIT-ordre: #{ticket} på 1.0840")
    print(f"Når fylt: SL=1.0790, TP=1.0940")
```

### Eksempel 2: inngang ved støttenivå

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

    # Støtte på 1.0820
    support = 1.0820

    # Legg inn BUY LIMIT ved støtte med absolutte SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pip under støtte
        tp=support + 0.0100,  # TP 100 pip over
        comment="Support bounce"
    )

    print(f"Ordre ved støtte {support}: #{ticket}")
```

### Eksempel 3: grid-handel med beskyttelse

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

    # Gjeldende ASK: 1.0850
    # Legg inn grid av BUY LIMIT-ordre under
    base_price = 1.0840
    grid_step = 0.0010  # 10 pip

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
        print(f"Grid-ordre #{ticket} på {entry_price}")

    print(f"Totalt antall grid-ordre: {len(tickets)}")
```

---

## Vanlige feil

**Feil 1: gjeldende pris brukes til SL/TP-beregning**
```python
# FEIL: Beregner SL/TP fra gjeldende pris
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# FEIL: SL/TP skal være relative til inngang (1.0840), ikke gjeldende (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # FEIL: Basert på gjeldende pris
    tp=ask + 0.0100   # FEIL: Basert på gjeldende pris
)
```

**Løsning:** beregn SL/TP fra inngangspris, eller bruk pip
```python
entry_price = 1.0840

# Alternativ 1: bruk pip (automatisk beregning fra inngang)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Alternativ 2: beregn fra inngangspris
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # Fra inngang
    tp=entry_price + 0.0100   # Fra inngang
)
```

**Feil 2: inngangspris over gjeldende ASK**
```python
# FEIL: BUY LIMIT må være UNDER gjeldende pris
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Over gjeldende ASK
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Løsning:** sørg for at limit-prisen er under gjeldende ASK
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (under)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Feil 3: SL/TP-retning glemmes**
```python
# FEIL: SL over inngang, TP under inngang (baklengs!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # FEIL: Over inngang
    tp=1.0830   # FEIL: Under inngang
)
```

**Løsning:** BUY = SL under, TP over
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # Under inngang
    tp=entry + 0.0100   # Over inngang
)
```

---

## Tips

**Tips 1: bruk pip for rene ordre**
```python
# Pip beregner automatisk riktig SL/TP fra inngang
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # Blir 1.0790
    tp_pips=100,  # Blir 1.0940
    comment="Clean setup"
)
```

**Tips 2: legg inn ordre i forkant av kjente nivåer**
```python
# Økonomisk kalender: støtte på 1.0820
# Legg inn ordre før markedet når nivået
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# Ordren venter til prisen faller til 1.0820
```

**Tips 3: sjekk ordrestatus senere**
```python
# Legg inn ordre
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Senere: sjekk om den er fylt
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Ordre #{ticket} er fylt og er nå en posisjon")
        break

if not filled:
    print(f"Ordre #{ticket} er fortsatt ventende")
```

---

## 📚 Se også

- [sell_limit_with_sltp](sell_limit_with_sltp.md) — SELL LIMIT med SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) — BUY til markedspris med SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) — BUY LIMIT uten SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — endre SL/TP etter fylling
