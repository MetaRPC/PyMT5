# Placér BUY LIMIT med SL/TP (`buy_limit_with_sltp`)

> **Sugar-metode:** Placerer en afventende BUY LIMIT-ordre med Stop Loss og Take Profit.

**API-information:**

* **Metode:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Returnerer:** Ordre-ticketnummer (`int`)
* **Lag:** HIGH (MT5Sugar)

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

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Handelssymbol (bruger standard, hvis ikke angivet) |
| `volume` | `float` | Nej | `0.01` | Ordrevolumen i lots |
| `price` | `float` | Ja | `0.0` | Limit-pris (skal være UNDER den aktuelle ASK) |
| `sl` | `Optional[float]` | Nej | `None` | Stop Loss-pris (absolut pris) |
| `tp` | `Optional[float]` | Nej | `None` | Take Profit-pris (absolut pris) |
| `sl_pips` | `Optional[float]` | Nej | `None` | Stop Loss i pips fra indgang (alternativ til sl) |
| `tp_pips` | `Optional[float]` | Nej | `None` | Take Profit i pips fra indgang (alternativ til tp) |
| `comment` | `str` | Nej | `""` | Ordrekommentar (synlig i terminalen) |
| `magic` | `int` | Nej | `0` | Magic number til ordreidentifikation |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `int` | Ordre-ticketnummer (unik identifikator) |

**Kaster:**

- `ValueError` hvis symbol ikke er angivet, og ingen standard er sat
- `RuntimeError` hvis ordreplaceringen mislykkes (returned_code != 10009)

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Placerer en BUY LIMIT-ordre under den aktuelle pris
- Sætter SL/TP på den afventende ordre
- Når ordren udfyldes, er SL/TP automatisk aktive
- Understøtter både absolutte priser og pips fra indgang

**Vigtige adfærdstræk:**

- BUY LIMIT-prisen skal være UNDER den aktuelle ASK
- SL/TP beregnes ud fra indgangsprisen (ikke den aktuelle pris)
- BUY: SL under indgang, TP over indgang
- Pips-beregningen bruger indgangsprisen som reference
- Ordren forbliver afventende, indtil prisen er nået

---

## ⚡ Under motorhjelmen

```
MT5Sugar.buy_limit_with_sltp()
    ↓ hvis pips angivet, henter
MT5Sugar.get_symbol_info()
    ↓ beregner SL/TP ud fra indgangsprisen
    ↓ bygger OrderSendRequest med SL/TP
MT5Service.place_order()
    ↓ kalder
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5-terminal
```

**Kaldekæde:**

1. Sugar validerer parameteren for indgangsprisen
2. Hvis sl_pips eller tp_pips er angivet, hentes symbolinfo for point-værdien
3. Beregner SL/TP ud fra indgangsprisen: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. Bygger OrderSendRequest med TMT5_ORDER_TYPE_BUY_LIMIT og SL/TP
5. Sender ordren gennem Service → Account → gRPC
6. Returnerer ordre-ticket, ordren forbliver afventende

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Hvornår skal den bruges

**Brug `buy_limit_with_sltp()`, når:**

- Du vil købe til en lavere pris med automatisk risikostyring
- Du planlægger en indgang med foruddefineret SL/TP
- Du bruger en buy-the-dip-strategi med beskyttelse
- Du opsætter ordrer, før markedet bevæger sig

**Brug den ikke, når:**

- Du har brug for øjeblikkelig indgang (brug `buy_market_with_sltp()`)
- Du vil ændre SL/TP, efter ordren udfyldes
- Prisen måske aldrig når limit-niveauet

---

## 🔗 Eksempler

### Eksempel 1: Køb dippet med pips-beskyttelse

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

    # Aktuel ASK: 1.0850
    # Placér BUY LIMIT ved 1.0840 med SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pips under indgangen på 1.0840
        tp_pips=100,  # 100 pips over indgangen på 1.0840
        comment="Buy dip protected"
    )

    print(f"BUY LIMIT-ordre: #{ticket} ved 1.0840")
    print(f"Ved udfyldelse: SL=1.0790, TP=1.0940")
```

### Eksempel 2: Indgang ved support-niveau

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

    # Support ved 1.0820
    support = 1.0820

    # Placér BUY LIMIT ved support med absolut SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pips under support
        tp=support + 0.0100,  # TP 100 pips over
        comment="Support bounce"
    )

    print(f"Ordre ved support {support}: #{ticket}")
```

### Eksempel 3: Grid-trading med beskyttelse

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

    # Aktuel ASK: 1.0850
    # Placér et grid af BUY LIMIT-ordrer nedenunder
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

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
        print(f"Grid-ordre #{ticket} ved {entry_price}")

    print(f"Samlede grid-ordrer: {len(tickets)}")
```

---

## Almindelige faldgruber

**Faldgrube 1: At bruge den aktuelle pris til SL/TP-beregning**
```python
# FORKERT: At beregne SL/TP ud fra den aktuelle pris
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# FEJL: SL/TP bør være relative til indgang (1.0840), ikke aktuel (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # FORKERT: Baseret på den aktuelle pris
    tp=ask + 0.0100   # FORKERT: Baseret på den aktuelle pris
)
```

**Løsning:** Beregn SL/TP ud fra indgangsprisen eller brug pips
```python
entry_price = 1.0840

# Mulighed 1: Brug pips (automatisk beregning fra indgang)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Mulighed 2: Beregn ud fra indgangsprisen
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # Fra indgang
    tp=entry_price + 0.0100   # Fra indgang
)
```

**Faldgrube 2: Indgangspris over den aktuelle ASK**
```python
# FEJL: BUY LIMIT skal være UNDER den aktuelle pris
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Over den aktuelle ASK
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Løsning:** Sørg for, at limit-prisen er under den aktuelle ASK
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (under)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Faldgrube 3: At glemme SL/TP-retningen**
```python
# FEJL: SL over indgang, TP under indgang (omvendt!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # FORKERT: Over indgang
    tp=1.0830   # FORKERT: Under indgang
)
```

**Løsning:** BUY = SL under, TP over
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # Under indgang
    tp=entry + 0.0100   # Over indgang
)
```

---

## Pro Tips

**Tip 1: Brug pips for rene ordrer**
```python
# Pips beregner automatisk korrekt SL/TP fra indgang
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # Bliver 1.0790
    tp_pips=100,  # Bliver 1.0940
    comment="Clean setup"
)
```

**Tip 2: Placér ordrer forud for kendte niveauer**
```python
# Økonomisk kalender: support ved 1.0820
# Placér ordren, før markedet når niveauet
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# Ordren venter, indtil prisen falder til 1.0820
```

**Tip 3: Tjek ordrestatus senere**
```python
# Placér ordren
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Senere: tjek, om den er udfyldt
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Ordre #{ticket} udfyldt og nu en position")
        break

if not filled:
    print(f"Ordre #{ticket} stadig afventende")
```

---

## 📚 Se også

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT med SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) - BUY til markedspris med SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - BUY LIMIT uden SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Ændr SL/TP efter udfyldelse
