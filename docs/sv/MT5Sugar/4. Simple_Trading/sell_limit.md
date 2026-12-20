# Lägg SELL LIMIT-order (`sell_limit`)

> **Sugar-metod:** Lägger en SELL LIMIT pending-order för att sälja över aktuellt pris.

**API-information:**

* **Metod:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Returnerar:** Orderns ticketnummer (`int`)
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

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

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Handelssymbol (använder standard om inget anges) |
| `volume` | `float` | Nej | `0.01` | Ordervolym i lots |
| `price` | `float` | Ja | `0.0` | Limit-pris (måste vara ÖVER aktuellt BID) |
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

- Skapar en pending SELL LIMIT-order
- Ordern utlöses när BID-priset stiger till angiven nivå
- Konverteras automatiskt till en SELL-position när den utlöses
- Ordern förblir pending tills den utlöses eller avbryts

**Viktiga beteenden:**

- SELL LIMIT-priset måste vara ÖVER aktuellt BID
- Ordern exekveras endast till angivet pris eller bättre
- Används för att sälja till högre pris (sell the rally)
- Använder inte slippage (limit-order fylls till exakt pris)

---

## ⚡ Under huven

```
MT5Sugar.sell_limit()
    ↓ bygger OrderSendRequest
MT5Service.place_order()
    ↓ anropar
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Anropskedja:**

1. Sugar bygger OrderSendRequest med TMT5_ORDER_TYPE_SELL_LIMIT
2. Sugar anropar Service.place_order() med begäran
3. Service vidarebefordrar till Account.order_send()
4. Account skickar en gRPC-begäran till terminalen
5. Sugar validerar returned_code == 10009 (TRADE_RETCODE_DONE)
6. Returnerar order-ticket från result.order
7. Ordern förblir pending i terminalen tills priset nås

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## När du ska använda den

**Använd `sell_limit()` när:**

- Du vill sälja till högre pris (vänta på rally)
- Du planerar ingång innan priset når nivån
- Du förväntar dig att priset stiger och sedan faller (sälja toppen)
- Du implementerar en sell the rally-strategi

**Använd den inte när:**

- Du behöver en omedelbar position (använd `sell_market()`)
- Du vill sälja under aktuellt pris (använd `sell_stop()`)
- Priset kanske aldrig når limit-nivån (överväg marknadsorder)

---

## 🔗 Exempel

### Exempel 1: Grundläggande Sell Limit-order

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

    # Aktuellt BID: 1.0850
    # Lägg SELL LIMIT vid 1.0860 (över aktuellt pris)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"SELL LIMIT-order lagd: #{ticket}")

# Utdata:
# SELL LIMIT-order lagd: #123456792
```

### Exempel 2: Take Profit-mål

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

    # Öppna BUY-position först
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"BUY-position: #{buy_ticket}")

    # Lägg SELL LIMIT-order som vinstmål
    # Aktuellt pris: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Take profit 30 pips: 0.1 lot
        (0.1, bid + 0.0050),  # Take profit 50 pips: 0.1 lot
        (0.1, bid + 0.0100)   # Take profit 100 pips: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"Vinstmål #{ticket} vid {price}")
```

### Exempel 3: Sälja vid motståndsnivå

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

    # Känd motståndsnivå
    resistance = 1.0900

    # Aktuellt pris
    bid = await sugar.get_bid()

    # Lägg endast order om priset är under motståndet
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT vid motstånd {resistance}: #{ticket}")

        # Avstånd till motståndet
        pips_away = (resistance - bid) / 0.0001
        print(f"Motståndet är {pips_away:.1f} pips bort")
    else:
        print("Redan över motståndsnivån")
```

---

## Vanliga fallgropar

**Fallgrop 1: Pris under aktuellt BID**
```python
# FEL: SELL LIMIT måste vara ÖVER aktuellt pris
# Aktuellt BID: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Under aktuellt pris
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**Lösning:** Säkerställ att limit-priset är över aktuellt BID
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (över aktuellt)
ticket = await sugar.sell_limit(price=limit_price)
```

**Fallgrop 2: Att förväxla med stängning av BUY**
```python
# FEL: Att tro att SELL LIMIT stänger en BUY-position
buy_ticket = await sugar.buy_market()

# Detta stänger INTE BUY-positionen
# Det skapar en NY pending SELL LIMIT-order
sell_ticket = await sugar.sell_limit(price=1.0870)

# För att stänga BUY-positionen, använd:
await sugar.close_position(buy_ticket)
```

**Fallgrop 3: För långt från aktuellt pris**
```python
# Ordern fylls kanske aldrig om priset är för långt bort
bid = await sugar.get_bid()  # 1.0850

# Lägger 500 pips över (kan aldrig nås)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# Ordern ligger pending på obestämd tid
```

**Lösning:** Använd realistiska prismål
```python
bid = await sugar.get_bid()

# Rimligt mål: 20-50 pips över
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Proffstips

**Tips 1: Grid-säljstrategi**
```python
# Lägg flera SELL LIMIT-order över aktuellt pris
bid = await sugar.get_bid()

# Skapa grid var 10:e pip
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Grid-nivå {i}: {price}")
```

**Tips 2: Kombinera med stöd/motstånd**
```python
# Teknisk analys: lägg order vid motstånd
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# Lägg SELL LIMIT vid närmaste motstånd ovanför
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"Order lagd vid motstånd: {level}")
        break
```

---

## 📚 Se även

- [buy_limit](buy_limit.md) - Lägg BUY LIMIT pending-order
- [sell_stop](sell_stop.md) - Lägg SELL STOP pending-order
- [sell_market](sell_market.md) - Öppna SELL-position omedelbart
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SELL LIMIT med SL/TP
