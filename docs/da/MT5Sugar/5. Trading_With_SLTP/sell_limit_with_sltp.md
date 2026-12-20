# Placér SELL LIMIT med SL/TP (`sell_limit_with_sltp`)

> **Sugar-metode:** Placerer en afventende SELL LIMIT-ordre med Stop Loss og Take Profit.

**API-information:**

* **Metode:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Returnerer:** Ordre-ticketnummer (`int`)
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def sell_limit_with_sltp(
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
| `price` | `float` | Ja | `0.0` | Limit-pris (skal være OVER den aktuelle BID) |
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

- Placerer en SELL LIMIT-ordre over den aktuelle pris
- Sætter SL/TP på den afventende ordre
- Når ordren udfyldes, er SL/TP automatisk aktive
- Understøtter både absolutte priser og pips fra indgang

**Vigtige adfærdstræk:**

- SELL LIMIT-prisen skal være OVER den aktuelle BID
- SL/TP beregnes ud fra indgangsprisen (ikke den aktuelle pris)
- SELL: SL over indgang, TP under indgang
- Pips-beregningen bruger indgangsprisen som reference
- Ordren forbliver afventende, indtil prisen er nået

---

## ⚡ Under motorhjelmen

```
MT5Sugar.sell_limit_with_sltp()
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
3. Beregner SL/TP ud fra indgangsprisen: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. Bygger OrderSendRequest med TMT5_ORDER_TYPE_SELL_LIMIT og SL/TP
5. Sender ordren gennem Service → Account → gRPC
6. Returnerer ordre-ticket, ordren forbliver afventende

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Hvornår skal den bruges

**Brug `sell_limit_with_sltp()`, når:**

- Du vil sælge til en højere pris med automatisk risikostyring
- Du planlægger en indgang med foruddefineret SL/TP
- Du bruger en sell-the-rally-strategi med beskyttelse
- Du opsætter ordrer, før markedet bevæger sig

**Brug den ikke, når:**

- Du har brug for øjeblikkelig indgang (brug `sell_market_with_sltp()`)
- Du vil ændre SL/TP, efter ordren udfyldes
- Prisen måske aldrig når limit-niveauet

---

## 🔗 Eksempler

### Eksempel 1: Sælg rallyet med pips-beskyttelse

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aktuel BID: 1.0850
    # Placér SELL LIMIT ved 1.0870 med SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pips over indgangen på 1.0870
        tp_pips=100,  # 100 pips under indgangen på 1.0870
        comment="Sell rally protected"
    )

    print(f"SELL LIMIT-ordre: #{ticket} ved 1.0870")
    print(f"Ved udfyldelse: SL=1.0920, TP=1.0770")
```

### Eksempel 2: Indgang ved resistance-niveau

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

    # Resistance ved 1.0900
    resistance = 1.0900

    # Placér SELL LIMIT ved resistance med absolut SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pips over resistance
        tp=resistance - 0.0100,  # TP 100 pips under
        comment="Resistance rejection"
    )

    print(f"Ordre ved resistance {resistance}: #{ticket}")
```

### Eksempel 3: Stige af gevinstmål

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Åbn først en SELL-position
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Placér derefter SELL LIMIT-ordrer som gevinstmål
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: luk 0.1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: luk 0.1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: luk 0.1, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"Gevinstmål #{ticket} ved {entry}")
```

---

## Almindelige faldgruber

**Faldgrube 1: Indgangspris under den aktuelle BID**
```python
# FEJL: SELL LIMIT skal være OVER den aktuelle pris
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Under den aktuelle BID
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Løsning:** Sørg for, at limit-prisen er over den aktuelle BID
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (over)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Faldgrube 2: Forkert SL/TP-retning for SELL**
```python
# FEJL: SL under indgang, TP over indgang (omvendt!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # FORKERT: Under indgang
    tp=1.0900   # FORKERT: Over indgang
)
```

**Løsning:** SELL = SL over, TP under
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Over indgang (1.0920)
    tp=entry - 0.0100   # Under indgang (1.0770)
)
```

**Faldgrube 3: At beregne ud fra den aktuelle pris i stedet for indgang**
```python
# FORKERT: SL/TP relative til aktuel, ikke indgang
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # FORKERT: Fra aktuel (1.0900)
    tp=bid - 0.0100   # FORKERT: Fra aktuel (1.0750)
)
# Når ordren udfyldes ved 1.0870, er SL kun 30 pips væk!
```

**Løsning:** Brug pips eller beregn ud fra indgangsprisen
```python
entry = 1.0870

# Mulighed 1: Brug pips (automatisk)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pips fra indgang
    tp_pips=100   # 100 pips fra indgang
)

# Mulighed 2: Beregn ud fra indgang
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Fra indgang
    tp=entry - 0.0100   # Fra indgang
)
```

---

## Pro Tips

**Tip 1: Placér ordrer forud ved nøgleniveauer**
```python
# Placér ordrer, før markedet når resistance
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"Placerede {len(tickets)} resistance-ordrer")
```

**Tip 2: Dynamisk SL baseret på indgangsafstand**
```python
# Tættere SL for nærmere mål
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Nært mål = tæt SL
    (1.0880, 40),  # Mellemmål = mellem SL
    (1.0900, 50)   # Fjernt mål = bredere SL
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**Tip 3: Kombiner med positionsskalering**
```python
# Åbn en lille position, tilføj mere med limits
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Tilføj mere, hvis prisen rallyer til resistance
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips over
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"Initial: #{initial}, Add-on: #{add_on}")
```

---

## 📚 Se også

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT med SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) - SELL til markedspris med SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SELL LIMIT uden SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Ændr SL/TP efter udfyldelse
