# Lägg BUY LIMIT med SL/TP (`buy_limit_with_sltp`)

> **Sugar-metod:** Lägger en BUY LIMIT pending-order med Stop Loss och Take Profit.

**API-information:**

* **Metod:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Returnerar:** Orderns ticketnummer (`int`)
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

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

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Handelssymbol (använder standard om inget anges) |
| `volume` | `float` | Nej | `0.01` | Ordervolym i lots |
| `price` | `float` | Ja | `0.0` | Limit-pris (måste vara UNDER aktuellt ASK) |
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

- Lägger en BUY LIMIT-order under aktuellt pris
- Ställer in SL/TP på pending-ordern
- När ordern fylls är SL/TP automatiskt aktiva
- Stöder både absoluta priser och pips från ingången

**Viktiga beteenden:**

- BUY LIMIT-priset måste vara UNDER aktuellt ASK
- SL/TP beräknas från ingångspriset (inte aktuellt pris)
- BUY: SL under ingång, TP över ingång
- Pips-beräkningen använder ingångspriset som referens
- Ordern förblir pending tills priset nås

---

## ⚡ Under huven

```
MT5Sugar.buy_limit_with_sltp()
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
3. Beräknar SL/TP från ingångspriset: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. Bygger OrderSendRequest med TMT5_ORDER_TYPE_BUY_LIMIT och SL/TP
5. Skickar ordern genom Service → Account → gRPC
6. Returnerar order-ticket, ordern förblir pending

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## När du ska använda den

**Använd `buy_limit_with_sltp()` när:**

- Du vill köpa till lägre pris med automatisk riskhantering
- Du planerar ingång med fördefinierad SL/TP
- Buy the dip-strategi med skydd
- Du lägger order innan marknaden rör sig

**Använd den inte när:**

- Du behöver omedelbar ingång (använd `buy_market_with_sltp()`)
- Du vill modifiera SL/TP efter att ordern fyllts
- Priset kanske aldrig når limit-nivån

---

## 🔗 Exempel

### Exempel 1: Buy dip med pips-skydd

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

    # Aktuellt ASK: 1.0850
    # Lägg BUY LIMIT vid 1.0840 med SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pips under ingången 1.0840
        tp_pips=100,  # 100 pips över ingången 1.0840
        comment="Buy dip protected"
    )

    print(f"BUY LIMIT-order: #{ticket} vid 1.0840")
    print(f"När fylld: SL=1.0790, TP=1.0940")
```

### Exempel 2: Ingång vid stödnivå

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

    # Stöd vid 1.0820
    support = 1.0820

    # Lägg BUY LIMIT vid stödet med absoluta SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pips under stödet
        tp=support + 0.0100,  # TP 100 pips över
        comment="Support bounce"
    )

    print(f"Order vid stöd {support}: #{ticket}")
```

### Exempel 3: Grid trading med skydd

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

    # Aktuellt ASK: 1.0850
    # Lägg ett grid av BUY LIMIT-order nedanför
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
        print(f"Grid-order #{ticket} vid {entry_price}")

    print(f"Totalt antal grid-order: {len(tickets)}")
```

---

## Vanliga fallgropar

**Fallgrop 1: Att använda aktuellt pris för SL/TP-beräkning**
```python
# FEL: Att beräkna SL/TP från aktuellt pris
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# FEL: SL/TP bör vara relativa till ingången (1.0840), inte aktuellt (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # FEL: Baserat på aktuellt pris
    tp=ask + 0.0100   # FEL: Baserat på aktuellt pris
)
```

**Lösning:** Beräkna SL/TP från ingångspriset eller använd pips
```python
entry_price = 1.0840

# Alternativ 1: Använd pips (automatisk beräkning från ingång)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Alternativ 2: Beräkna från ingångspris
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # Från ingång
    tp=entry_price + 0.0100   # Från ingång
)
```

**Fallgrop 2: Ingångspris över aktuellt ASK**
```python
# FEL: BUY LIMIT måste vara UNDER aktuellt pris
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Över aktuellt ASK
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Lösning:** Säkerställ att limit-priset är under aktuellt ASK
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (under)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Fallgrop 3: Att glömma SL/TP-riktningen**
```python
# FEL: SL över ingång, TP under ingång (bakvänt!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # FEL: Över ingång
    tp=1.0830   # FEL: Under ingång
)
```

**Lösning:** BUY = SL under, TP över
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # Under ingång
    tp=entry + 0.0100   # Över ingång
)
```

---

## Proffstips

**Tips 1: Använd pips för rena order**
```python
# Pips beräknar automatiskt korrekt SL/TP från ingången
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # Blir 1.0790
    tp_pips=100,  # Blir 1.0940
    comment="Clean setup"
)
```

**Tips 2: Lägg order i förväg vid kända nivåer**
```python
# Ekonomisk kalender: stöd vid 1.0820
# Lägg order innan marknaden når nivån
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# Ordern väntar tills priset faller till 1.0820
```

**Tips 3: Kontrollera orderns status senare**
```python
# Lägg order
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Senare: kontrollera om fylld
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Order #{ticket} fylld och nu en position")
        break

if not filled:
    print(f"Order #{ticket} fortfarande pending")
```

---

## 📚 Se även

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT med SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) - BUY till marknadspris med SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - BUY LIMIT utan SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modifiera SL/TP efter fyllning
