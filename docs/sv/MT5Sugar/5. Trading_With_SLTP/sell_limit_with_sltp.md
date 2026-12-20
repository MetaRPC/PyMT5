# Lägg SELL LIMIT med SL/TP (`sell_limit_with_sltp`)

> **Sugar-metod:** Lägger en SELL LIMIT pending-order med Stop Loss och Take Profit.

**API-information:**

* **Metod:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Returnerar:** Orderns ticketnummer (`int`)
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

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

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Handelssymbol (använder standard om inget anges) |
| `volume` | `float` | Nej | `0.01` | Ordervolym i lots |
| `price` | `float` | Ja | `0.0` | Limit-pris (måste vara ÖVER aktuellt BID) |
| `sl` | `Optional[float]` | Nej | `None` | Stop Loss-pris (absolut pris) |
| `tp` | `Optional[float]` | Nej | `None` | Take Profit-pris (absolut pris) |
| `sl_pips` | `Optional[float]` | Nej | `None` | Stop Loss i pips från ingång (alternativ till sl) |
| `tp_pips` | `Optional[float]` | Nej | `None` | Take Profit i pips från ingång (alternativ till tp) |
| `comment` | `str` | Nej | `""` | Orderkommentar (synlig i terminalen) |
| `magic` | `int` | Nej | `0` | Magic number för orderidentifiering |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `int` | Orderns ticketnummer (unik identifierare) |

**Utlöser:**

- `ValueError` om symbol inte anges och ingen standard är inställd
- `RuntimeError` om orderläggningen misslyckas (returned_code != 10009)

---

## 🏛️ Grunderna

**Vad den gör:**

- Lägger en SELL LIMIT-order över aktuellt pris
- Ställer in SL/TP på pending-ordern
- När ordern fylls är SL/TP automatiskt aktiva
- Stöder både absoluta priser och pips från ingången

**Viktiga beteenden:**

- SELL LIMIT-priset måste vara ÖVER aktuellt BID
- SL/TP beräknas från ingångspriset (inte aktuellt pris)
- SELL: SL över ingång, TP under ingång
- Pips-beräkningen använder ingångspriset som referens
- Ordern förblir pending tills priset nås

---

## ⚡ Under huven

```
MT5Sugar.sell_limit_with_sltp()
    ↓ om pips anges, hämtar
MT5Sugar.get_symbol_info()
    ↓ beräknar SL/TP från ingångspris
    ↓ bygger OrderSendRequest med SL/TP
MT5Service.place_order()
    ↓ anropar
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Anropskedja:**

1. Sugar validerar parametern för ingångspris
2. Om sl_pips eller tp_pips anges, hämtas symbolinformation för point-värdet
3. Beräknar SL/TP från ingångspriset: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. Bygger OrderSendRequest med TMT5_ORDER_TYPE_SELL_LIMIT och SL/TP
5. Skickar ordern genom Service → Account → gRPC
6. Returnerar order-ticket, ordern förblir pending

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## När du ska använda den

**Använd `sell_limit_with_sltp()` när:**

- Du vill sälja till högre pris med automatisk riskhantering
- Du planerar ingång med fördefinierad SL/TP
- Sell the rally-strategi med skydd
- Du lägger order innan marknaden rör sig

**Använd den inte när:**

- Du behöver omedelbar ingång (använd `sell_market_with_sltp()`)
- Du vill modifiera SL/TP efter att ordern fyllts
- Priset kanske aldrig når limit-nivån

---

## 🔗 Exempel

### Exempel 1: Sell rally med pips-skydd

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

    # Aktuellt BID: 1.0850
    # Lägg SELL LIMIT vid 1.0870 med SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pips över ingången 1.0870
        tp_pips=100,  # 100 pips under ingången 1.0870
        comment="Sell rally protected"
    )

    print(f"SELL LIMIT-order: #{ticket} vid 1.0870")
    print(f"När fylld: SL=1.0920, TP=1.0770")
```

### Exempel 2: Ingång vid motståndsnivå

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

    # Motstånd vid 1.0900
    resistance = 1.0900

    # Lägg SELL LIMIT vid motståndet med absoluta SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pips över motståndet
        tp=resistance - 0.0100,  # TP 100 pips under
        comment="Resistance rejection"
    )

    print(f"Order vid motstånd {resistance}: #{ticket}")
```

### Exempel 3: Vinstmålsstege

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

    # Öppna SELL-position först
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Lägg sedan SELL LIMIT-order som vinstmål
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: stäng 0.1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: stäng 0.1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: stäng 0.1, SL 20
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
        print(f"Vinstmål #{ticket} vid {entry}")
```

---

## Vanliga fallgropar

**Fallgrop 1: Ingångspris under aktuellt BID**
```python
# FEL: SELL LIMIT måste vara ÖVER aktuellt pris
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Under aktuellt BID
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Lösning:** Säkerställ att limit-priset är över aktuellt BID
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (över)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Fallgrop 2: Fel SL/TP-riktning för SELL**
```python
# FEL: SL under ingång, TP över ingång (bakvänt!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # FEL: Under ingång
    tp=1.0900   # FEL: Över ingång
)
```

**Lösning:** SELL = SL över, TP under
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Över ingång (1.0920)
    tp=entry - 0.0100   # Under ingång (1.0770)
)
```

**Fallgrop 3: Att beräkna från aktuellt pris istället för ingången**
```python
# FEL: SL/TP relativa till aktuellt, inte ingången
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # FEL: Från aktuellt (1.0900)
    tp=bid - 0.0100   # FEL: Från aktuellt (1.0750)
)
# När ordern fylls vid 1.0870 är SL bara 30 pips bort!
```

**Lösning:** Använd pips eller beräkna från ingångspriset
```python
entry = 1.0870

# Alternativ 1: Använd pips (automatiskt)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pips från ingång
    tp_pips=100   # 100 pips från ingång
)

# Alternativ 2: Beräkna från ingång
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Från ingång
    tp=entry - 0.0100   # Från ingång
)
```

---

## Proffstips

**Tips 1: Lägg order i förväg vid viktiga nivåer**
```python
# Lägg order innan marknaden når motstånd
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

print(f"Lade {len(tickets)} motståndsorder")
```

**Tips 2: Dynamisk SL baserat på ingångsavstånd**
```python
# Snävare SL för närmare mål
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Nära mål = snäv SL
    (1.0880, 40),  # Medelmål = medel-SL
    (1.0900, 50)   # Långt mål = bredare SL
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

**Tips 3: Kombinera med positionsskalning**
```python
# Öppna liten position, lägg till mer med limits
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Lägg till mer om priset rallyar till motstånd
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips över
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"Initial: #{initial}, Add-on: #{add_on}")
```

---

## 📚 Se även

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT med SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) - SELL till marknadspris med SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SELL LIMIT utan SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modifiera SL/TP efter fyllning
