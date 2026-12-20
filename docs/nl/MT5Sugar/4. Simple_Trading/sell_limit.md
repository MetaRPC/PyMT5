# SELL LIMIT-order plaatsen (`sell_limit`)

> **Sugar-methode:** plaatst een SELL LIMIT pending order om boven de huidige prijs te verkopen.

**API-informatie:**

* **Methode:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Geeft terug:** ticketnummer van de order (`int`)
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

```python
async def sell_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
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

- Maakt een pending SELL LIMIT-order aan
- De order wordt geactiveerd wanneer de BID-prijs tot het opgegeven niveau stijgt
- Wordt bij activering automatisch omgezet in een SELL-positie
- De order blijft pending tot deze wordt geactiveerd of geannuleerd

**Belangrijkste gedrag:**

- De SELL LIMIT-prijs moet BOVEN de huidige BID liggen
- De order voert alleen uit tegen de opgegeven prijs of beter
- Gebruikt om tegen een hogere prijs te verkopen (sell the rally)
- Gebruikt geen slippage (limietorder wordt tegen de exacte prijs gevuld)

---

## ⚡ Onder de motorkap

```
MT5Sugar.sell_limit()
    ↓ bouwt OrderSendRequest
MT5Service.place_order()
    ↓ roept aan
MT5Account.order_send()
    ↓ gRPC-protobuf
TradingHelperService.OrderSend()
    ↓ MT5-terminal
```

**Aanroepketen:**

1. Sugar bouwt OrderSendRequest met TMT5_ORDER_TYPE_SELL_LIMIT
2. Sugar roept Service.place_order() aan met het verzoek
3. Service stuurt door naar Account.order_send()
4. Account stuurt een gRPC-verzoek naar de terminal
5. Sugar valideert returned_code == 10009 (TRADE_RETCODE_DONE)
6. Geeft het orderticket terug uit result.order
7. De order blijft pending in de terminal tot de prijs is bereikt

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wanneer te gebruiken

**Gebruik `sell_limit()` wanneer:**

- je tegen een hogere prijs wilt verkopen (wachten op een rally)
- je de instap wilt voorbereiden voordat de prijs het niveau bereikt
- je verwacht dat de prijs stijgt en daarna daalt (sell the top)
- je een sell-the-rally-strategie implementeert

**Gebruik het niet wanneer:**

- je direct een positie nodig hebt (gebruik `sell_market()`)
- je onder de huidige prijs wilt verkopen (gebruik `sell_stop()`)
- de prijs het limietniveau mogelijk nooit bereikt (overweeg een marktorder)

---

## 🔗 Voorbeelden

### Voorbeeld 1: Basis-sell-limit-order

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Huidige BID: 1.0850
    # Plaats SELL LIMIT op 1.0860 (boven de huidige prijs)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"SELL LIMIT-order geplaatst: #{ticket}")

# Uitvoer:
# SELL LIMIT-order geplaatst: #123456792
```

### Voorbeeld 2: Take profit-doelen

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open eerst een BUY-positie
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"BUY-positie: #{buy_ticket}")

    # Stel SELL LIMIT-orders in als winstdoelen
    # Huidige prijs: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Take profit 30 pips: 0,1 lot
        (0.1, bid + 0.0050),  # Take profit 50 pips: 0,1 lot
        (0.1, bid + 0.0100)   # Take profit 100 pips: 0,1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"Winstdoel #{ticket} op {price}")
```

### Voorbeeld 3: Verkopen op weerstandsniveau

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

    # Bekend weerstandsniveau
    resistance = 1.0900

    # Huidige prijs
    bid = await sugar.get_bid()

    # Plaats de order alleen als onder de weerstand
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT op weerstand {resistance}: #{ticket}")

        # Afstand tot de weerstand
        pips_away = (resistance - bid) / 0.0001
        print(f"Weerstand is {pips_away:.1f} pips verwijderd")
    else:
        print("Al boven het weerstandsniveau")
```

---

## Veelvoorkomende valkuilen

**Valkuil 1: Prijs onder de huidige BID**
```python
# ERROR: SELL LIMIT moet BOVEN de huidige prijs liggen
# Huidige BID: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Onder de huidige prijs
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**Oplossing:** zorg dat de limietprijs boven de huidige BID ligt
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (boven huidige)
ticket = await sugar.sell_limit(price=limit_price)
```

**Valkuil 2: Verwarren met het sluiten van een BUY**
```python
# FOUT: denken dat SELL LIMIT een BUY-positie sluit
buy_ticket = await sugar.buy_market()

# Dit sluit de BUY-positie NIET
# Het maakt een NIEUWE pending SELL LIMIT-order aan
sell_ticket = await sugar.sell_limit(price=1.0870)

# Om de BUY-positie te sluiten, gebruik:
await sugar.close_position(buy_ticket)
```

**Valkuil 3: Te ver van de huidige prijs**
```python
# Order wordt mogelijk nooit gevuld als de prijs te ver weg is
bid = await sugar.get_bid()  # 1.0850

# 500 pips erboven plaatsen (bereikt het mogelijk nooit)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# Order blijft onbeperkt pending
```

**Oplossing:** gebruik realistische prijsdoelen
```python
bid = await sugar.get_bid()

# Redelijk doel: 20-50 pips erboven
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Pro-tips

**Tip 1: Grid-verkoopstrategie**
```python
# Plaats meerdere SELL LIMIT-orders boven de huidige prijs
bid = await sugar.get_bid()

# Maak een grid om de 10 pips
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Gridniveau {i}: {price}")
```

**Tip 2: Combineer met steun/weerstand**
```python
# Technische analyse: plaats de order op de weerstand
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# Plaats SELL LIMIT op de dichtstbijzijnde weerstand erboven
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"Order geplaatst op weerstand: {level}")
        break
```

---

## 📚 Zie ook

- [buy_limit](buy_limit.md) - plaats een BUY LIMIT pending order
- [sell_stop](sell_stop.md) - plaats een SELL STOP pending order
- [sell_market](sell_market.md) - open direct een SELL-positie
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SELL LIMIT met SL/TP
