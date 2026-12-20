# SELL LIMIT met SL/TP plaatsen (`sell_limit_with_sltp`)

> **Sugar-methode:** plaatst een SELL LIMIT pending order met Stop Loss en Take Profit.

**API-informatie:**

* **Methode:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Geeft terug:** ticketnummer van de order (`int`)
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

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

## 🔽 Invoerparameters

| Parameter | Type | Verplicht | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nee | `None` | Handelssymbool (gebruikt standaard als niet opgegeven) |
| `volume` | `float` | Nee | `0.01` | Ordervolume in lots |
| `price` | `float` | Ja | `0.0` | Limietprijs (moet BOVEN de huidige BID liggen) |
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

- Plaatst een SELL LIMIT-order boven de huidige prijs
- Stelt SL/TP in op de pending order
- Als de order wordt gevuld, is SL/TP automatisch actief
- Ondersteunt zowel absolute prijzen als pips vanaf de instap

**Belangrijkste gedrag:**

- De SELL LIMIT-prijs moet BOVEN de huidige BID liggen
- SL/TP berekend vanaf de instapprijs (niet de huidige prijs)
- SELL: SL boven de instap, TP onder de instap
- Pipsberekening gebruikt de instapprijs als referentie
- De order blijft pending tot de prijs is bereikt

---

## ⚡ Onder de motorkap

```
MT5Sugar.sell_limit_with_sltp()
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
3. Berekent SL/TP vanaf de instapprijs: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. Bouwt OrderSendRequest met TMT5_ORDER_TYPE_SELL_LIMIT en SL/TP
5. Verstuurt de order via Service → Account → gRPC
6. Geeft het orderticket terug, de order blijft pending

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wanneer te gebruiken

**Gebruik `sell_limit_with_sltp()` wanneer:**

- je tegen een hogere prijs wilt verkopen met automatisch risicobeheer
- je een instap met vooraf gedefinieerde SL/TP plant
- sell-the-rally-strategie met bescherming
- je orders instelt voordat de markt beweegt

**Gebruik het niet wanneer:**

- je directe instap nodig hebt (gebruik `sell_market_with_sltp()`)
- je SL/TP wilt wijzigen nadat de order is gevuld
- de prijs het limietniveau mogelijk nooit bereikt

---

## 🔗 Voorbeelden

### Voorbeeld 1: Sell rally met pips-bescherming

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

    # Huidige BID: 1.0850
    # Plaats SELL LIMIT op 1.0870 met SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pips boven de instap 1.0870
        tp_pips=100,  # 100 pips onder de instap 1.0870
        comment="Sell rally protected"
    )

    print(f"SELL LIMIT-order: #{ticket} op 1.0870")
    print(f"Bij vulling: SL=1.0920, TP=1.0770")
```

### Voorbeeld 2: Instap op weerstandsniveau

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

    # Weerstand op 1.0900
    resistance = 1.0900

    # Plaats SELL LIMIT op weerstand met absolute SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pips boven de weerstand
        tp=resistance - 0.0100,  # TP 100 pips eronder
        comment="Resistance rejection"
    )

    print(f"Order op weerstand {resistance}: #{ticket}")
```

### Voorbeeld 3: Winstdoelenladder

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

    # Open eerst een SELL-positie
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Plaats daarna SELL LIMIT-orders als winstdoelen
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: sluit 0,1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: sluit 0,1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: sluit 0,1, SL 20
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
        print(f"Winstdoel #{ticket} op {entry}")
```

---

## Veelvoorkomende valkuilen

**Valkuil 1: Instapprijs onder de huidige BID**
```python
# ERROR: SELL LIMIT moet BOVEN de huidige prijs liggen
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Onder de huidige BID
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Oplossing:** zorg dat de limietprijs boven de huidige BID ligt
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (erboven)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Valkuil 2: Verkeerde SL/TP-richting voor SELL**
```python
# ERROR: SL onder de instap, TP boven de instap (omgekeerd!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # FOUT: Onder de instap
    tp=1.0900   # FOUT: Boven de instap
)
```

**Oplossing:** SELL = SL boven, TP onder
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Boven de instap (1.0920)
    tp=entry - 0.0100   # Onder de instap (1.0770)
)
```

**Valkuil 3: Vanaf de huidige prijs berekenen in plaats van de instap**
```python
# FOUT: SL/TP relatief aan de huidige prijs, niet de instap
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # FOUT: Vanaf de huidige (1.0900)
    tp=bid - 0.0100   # FOUT: Vanaf de huidige (1.0750)
)
# Als de order vult op 1.0870, is de SL maar 30 pips verwijderd!
```

**Oplossing:** gebruik pips of bereken vanaf de instapprijs
```python
entry = 1.0870

# Optie 1: Gebruik pips (automatisch)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pips vanaf de instap
    tp_pips=100   # 100 pips vanaf de instap
)

# Optie 2: Bereken vanaf de instap
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Vanaf de instap
    tp=entry - 0.0100   # Vanaf de instap
)
```

---

## Pro-tips

**Tip 1: Plaats orders vooraf op belangrijke niveaus**
```python
# Plaats orders voordat de markt de weerstand bereikt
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

print(f"{len(tickets)} weerstandsorders geplaatst")
```

**Tip 2: Dynamische SL op basis van instapafstand**
```python
# Krappere SL voor dichterbij gelegen doelen
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Dichtbij doel = krappe SL
    (1.0880, 40),  # Gemiddeld doel = gemiddelde SL
    (1.0900, 50)   # Ver doel = bredere SL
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

**Tip 3: Combineer met positieopschaling**
```python
# Open een kleine positie, voeg meer toe met limietorders
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Voeg meer toe als de prijs naar de weerstand stijgt
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips erboven
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"Initieel: #{initial}, Add-on: #{add_on}")
```

---

## 📚 Zie ook

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT met SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) - SELL op de markt met SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SELL LIMIT zonder SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - wijzig SL/TP na vulling
