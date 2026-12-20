# BUY LIMIT met SL/TP plaatsen (`buy_limit_with_sltp`)

> **Sugar-methode:** plaatst een BUY LIMIT pending order met Stop Loss en Take Profit.

**API-informatie:**

* **Methode:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Geeft terug:** ticketnummer van de order (`int`)
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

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

## 🔽 Invoerparameters

| Parameter | Type | Verplicht | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nee | `None` | Handelssymbool (gebruikt standaard als niet opgegeven) |
| `volume` | `float` | Nee | `0.01` | Ordervolume in lots |
| `price` | `float` | Ja | `0.0` | Limietprijs (moet ONDER de huidige ASK liggen) |
| `sl` | `Optional[float]` | Nee | `None` | Stop Loss-prijs (absolute prijs) |
| `tp` | `Optional[float]` | Nee | `None` | Take Profit-prijs (absolute prijs) |
| `sl_pips` | `Optional[float]` | Nee | `None` | Stop Loss in pips vanaf de instap (alternatief voor sl) |
| `tp_pips` | `Optional[float]` | Nee | `None` | Take Profit in pips vanaf de instap (alternatief voor tp) |
| `comment` | `str` | Nee | `""` | Ordercommentaar (zichtbaar in terminal) |
| `magic` | `int` | Nee | `0` | Magic number voor orderidentificatie |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `int` | Ticketnummer van de order (unieke identificatie) |

**Gooit:**

- `ValueError` als er geen symbool is opgegeven en geen standaard is ingesteld
- `RuntimeError` als het plaatsen van de order mislukt (returned_code != 10009)

---

## 🏛️ Essentie

**Wat het doet:**

- Plaatst een BUY LIMIT-order onder de huidige prijs
- Stelt SL/TP in op de pending order
- Als de order wordt gevuld, is SL/TP automatisch actief
- Ondersteunt zowel absolute prijzen als pips vanaf de instap

**Belangrijkste gedrag:**

- De BUY LIMIT-prijs moet ONDER de huidige ASK liggen
- SL/TP berekend vanaf de instapprijs (niet de huidige prijs)
- BUY: SL onder de instap, TP boven de instap
- Pipsberekening gebruikt de instapprijs als referentie
- De order blijft pending tot de prijs is bereikt

---

## ⚡ Onder de motorkap

```
MT5Sugar.buy_limit_with_sltp()
    ↓ als pips opgegeven, haalt op
MT5Sugar.get_symbol_info()
    ↓ berekent SL/TP vanaf de instapprijs
    ↓ bouwt OrderSendRequest met SL/TP
MT5Service.place_order()
    ↓ roept aan
MT5Account.order_send()
    ↓ gRPC-protobuf
TradingHelperService.OrderSend()
    ↓ MT5-terminal
```

**Aanroepketen:**

1. Sugar valideert de parameter voor de instapprijs
2. Als sl_pips of tp_pips is opgegeven, haalt het symboolinfo op voor de point-waarde
3. Berekent SL/TP vanaf de instapprijs: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. Bouwt OrderSendRequest met TMT5_ORDER_TYPE_BUY_LIMIT en SL/TP
5. Verstuurt de order via Service → Account → gRPC
6. Geeft het orderticket terug, de order blijft pending

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wanneer te gebruiken

**Gebruik `buy_limit_with_sltp()` wanneer:**

- je tegen een lagere prijs wilt kopen met automatisch risicobeheer
- je een instap met vooraf gedefinieerde SL/TP plant
- buy-the-dip-strategie met bescherming
- je orders instelt voordat de markt beweegt

**Gebruik het niet wanneer:**

- je directe instap nodig hebt (gebruik `buy_market_with_sltp()`)
- je SL/TP wilt wijzigen nadat de order is gevuld
- de prijs het limietniveau mogelijk nooit bereikt

---

## 🔗 Voorbeelden

### Voorbeeld 1: Buy dip met pips-bescherming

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

    # Huidige ASK: 1.0850
    # Plaats BUY LIMIT op 1.0840 met SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pips onder de instap 1.0840
        tp_pips=100,  # 100 pips boven de instap 1.0840
        comment="Buy dip protected"
    )

    print(f"BUY LIMIT-order: #{ticket} op 1.0840")
    print(f"Bij vulling: SL=1.0790, TP=1.0940")
```

### Voorbeeld 2: Instap op steunniveau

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

    # Steun op 1.0820
    support = 1.0820

    # Plaats BUY LIMIT op steun met absolute SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pips onder de steun
        tp=support + 0.0100,  # TP 100 pips erboven
        comment="Support bounce"
    )

    print(f"Order op steun {support}: #{ticket}")
```

### Voorbeeld 3: Grid trading met bescherming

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

    # Huidige ASK: 1.0850
    # Plaats een grid van BUY LIMIT-orders eronder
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
        print(f"Gridorder #{ticket} op {entry_price}")

    print(f"Totaal gridorders: {len(tickets)}")
```

---

## Veelvoorkomende valkuilen

**Valkuil 1: De huidige prijs gebruiken voor de SL/TP-berekening**
```python
# FOUT: SL/TP berekenen vanaf de huidige prijs
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# ERROR: SL/TP moet relatief zijn aan de instap (1.0840), niet de huidige (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # FOUT: gebaseerd op de huidige prijs
    tp=ask + 0.0100   # FOUT: gebaseerd op de huidige prijs
)
```

**Oplossing:** bereken SL/TP vanaf de instapprijs of gebruik pips
```python
entry_price = 1.0840

# Optie 1: Gebruik pips (automatische berekening vanaf de instap)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Optie 2: Bereken vanaf de instapprijs
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # Vanaf de instap
    tp=entry_price + 0.0100   # Vanaf de instap
)
```

**Valkuil 2: Instapprijs boven de huidige ASK**
```python
# ERROR: BUY LIMIT moet ONDER de huidige prijs liggen
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Boven de huidige ASK
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Oplossing:** zorg dat de limietprijs onder de huidige ASK ligt
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (eronder)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Valkuil 3: De SL/TP-richting vergeten**
```python
# ERROR: SL boven de instap, TP onder de instap (omgekeerd!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # FOUT: Boven de instap
    tp=1.0830   # FOUT: Onder de instap
)
```

**Oplossing:** BUY = SL onder, TP boven
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # Onder de instap
    tp=entry + 0.0100   # Boven de instap
)
```

---

## Pro-tips

**Tip 1: Gebruik pips voor schone orders**
```python
# Pips berekenen automatisch de juiste SL/TP vanaf de instap
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # Wordt 1.0790
    tp_pips=100,  # Wordt 1.0940
    comment="Clean setup"
)
```

**Tip 2: Plaats orders vooruit op bekende niveaus**
```python
# Economische kalender: steun op 1.0820
# Plaats de order voordat de markt het niveau bereikt
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# Order wacht tot de prijs naar 1.0820 daalt
```

**Tip 3: Controleer de orderstatus later**
```python
# Plaats de order
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Later: controleer of gevuld
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Order #{ticket} gevuld en nu een positie")
        break

if not filled:
    print(f"Order #{ticket} nog pending")
```

---

## 📚 Zie ook

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT met SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) - BUY op de markt met SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - BUY LIMIT zonder SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - wijzig SL/TP na vulling
