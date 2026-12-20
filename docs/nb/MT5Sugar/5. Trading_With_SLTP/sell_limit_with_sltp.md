# Legg inn SELL LIMIT med SL/TP (`sell_limit_with_sltp`)

> **Sugar-metode:** legger inn ventende SELL LIMIT-ordre med Stop Loss og Take Profit.

**API-informasjon:**

* **Metode:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Returverdi:** ordrens ticket-nummer (`int`)
* **Lag:** høyt (MT5Sugar)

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

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `symbol` | `Optional[str]` | Nei | `None` | Handelssymbol (bruker standard hvis ikke angitt) |
| `volume` | `float` | Nei | `0.01` | Ordrevolum i lot |
| `price` | `float` | Ja | `0.0` | Limit-pris (må være OVER gjeldende BID) |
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

- Legger inn SELL LIMIT-ordre over gjeldende pris
- Setter SL/TP på den ventende ordren
- Når ordren fylles, er SL/TP automatisk aktive
- Støtter både absolutte priser og pip fra inngang

**Viktig oppførsel:**

- SELL LIMIT-prisen må være OVER gjeldende BID
- SL/TP beregnes fra inngangspris (ikke gjeldende pris)
- SELL: SL over inngang, TP under inngang
- Pip-beregning bruker inngangsprisen som referanse
- Ordren forblir ventende til prisen er nådd

---

## ⚡ Under panseret

```
MT5Sugar.sell_limit_with_sltp()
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
3. Beregner SL/TP fra inngangspris: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. Bygger OrderSendRequest med TMT5_ORDER_TYPE_SELL_LIMIT og SL/TP
5. Sender ordren gjennom Service → Account → gRPC
6. Returnerer ordre-ticket, ordren forblir ventende

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Når du bruker den

**Bruk `sell_limit_with_sltp()` når:**

- du vil selge til høyere pris med automatisk risikostyring
- du planlegger inngang med forhåndsdefinerte SL/TP
- du kjører en «selg på rally»-strategi med beskyttelse
- du setter opp ordre før markedet beveger seg

**Ikke bruk den når:**

- du trenger umiddelbar inngang (bruk `sell_market_with_sltp()`)
- du vil endre SL/TP etter at ordren fylles
- prisen kanskje aldri når limit-nivået

---

## 🔗 Eksempler

### Eksempel 1: selg på rally med pip-beskyttelse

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

    # Gjeldende BID: 1.0850
    # Legg inn SELL LIMIT på 1.0870 med SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pip over inngang 1.0870
        tp_pips=100,  # 100 pip under inngang 1.0870
        comment="Sell rally protected"
    )

    print(f"SELL LIMIT-ordre: #{ticket} på 1.0870")
    print(f"Når fylt: SL=1.0920, TP=1.0770")
```

### Eksempel 2: inngang ved motstandsnivå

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

    # Motstand på 1.0900
    resistance = 1.0900

    # Legg inn SELL LIMIT ved motstand med absolutte SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pip over motstand
        tp=resistance - 0.0100,  # TP 100 pip under
        comment="Resistance rejection"
    )

    print(f"Ordre ved motstand {resistance}: #{ticket}")
```

### Eksempel 3: stige med gevinstmål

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

    # Åpne SELL-posisjon først
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Legg deretter inn SELL LIMIT-ordre som gevinstmål
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pip: lukk 0.1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pip: lukk 0.1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pip: lukk 0.1, SL 20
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
        print(f"Gevinstmål #{ticket} på {entry}")
```

---

## Vanlige feil

**Feil 1: inngangspris under gjeldende BID**
```python
# FEIL: SELL LIMIT må være OVER gjeldende pris
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Under gjeldende BID
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Løsning:** sørg for at limit-prisen er over gjeldende BID
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (over)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Feil 2: feil SL/TP-retning for SELL**
```python
# FEIL: SL under inngang, TP over inngang (baklengs!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # FEIL: Under inngang
    tp=1.0900   # FEIL: Over inngang
)
```

**Løsning:** SELL = SL over, TP under
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Over inngang (1.0920)
    tp=entry - 0.0100   # Under inngang (1.0770)
)
```

**Feil 3: beregning fra gjeldende pris i stedet for inngang**
```python
# FEIL: SL/TP relative til gjeldende, ikke inngang
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # FEIL: Fra gjeldende (1.0900)
    tp=bid - 0.0100   # FEIL: Fra gjeldende (1.0750)
)
# Når ordren fylles på 1.0870, er SL bare 30 pip unna!
```

**Løsning:** bruk pip, eller beregn fra inngangspris
```python
entry = 1.0870

# Alternativ 1: bruk pip (automatisk)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pip fra inngang
    tp_pips=100   # 100 pip fra inngang
)

# Alternativ 2: beregn fra inngang
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Fra inngang
    tp=entry - 0.0100   # Fra inngang
)
```

---

## Tips

**Tips 1: legg inn ordre på forhånd ved viktige nivåer**
```python
# Legg inn ordre før markedet når motstand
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

print(f"La inn {len(tickets)} motstandsordre")
```

**Tips 2: dynamisk SL ut fra avstand til inngang**
```python
# Strammere SL for nærmere mål
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Nært mål = stram SL
    (1.0880, 40),  # Middels mål = middels SL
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

**Tips 3: kombiner med posisjonsskalering**
```python
# Åpne liten posisjon, legg til mer med limit
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Legg til mer hvis prisen rallier til motstand
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pip over
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"Innledende: #{initial}, tillegg: #{add_on}")
```

---

## 📚 Se også

- [buy_limit_with_sltp](buy_limit_with_sltp.md) — BUY LIMIT med SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) — SELL til markedspris med SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) — SELL LIMIT uten SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — endre SL/TP etter fylling
