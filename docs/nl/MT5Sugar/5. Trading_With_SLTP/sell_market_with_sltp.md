# SELL-positie openen met SL/TP (`sell_market_with_sltp`)

> **Sugar-methode:** opent een SELL-positie op de markt met Stop Loss en Take Profit in één aanroep.

**API-informatie:**

* **Methode:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Geeft terug:** ticketnummer van de positie (`int`)
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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
| `volume` | `float` | Nee | `0.01` | Positievolume in lots |
| `sl` | `Optional[float]` | Nee | `None` | Stop Loss-prijs (absolute prijs) |
| `tp` | `Optional[float]` | Nee | `None` | Take Profit-prijs (absolute prijs) |
| `sl_pips` | `Optional[float]` | Nee | `None` | Stop Loss in pips (alternatief voor sl) |
| `tp_pips` | `Optional[float]` | Nee | `None` | Take Profit in pips (alternatief voor tp) |
| `comment` | `str` | Nee | `""` | Ordercommentaar (zichtbaar in terminal) |
| `magic` | `int` | Nee | `0` | Magic number voor orderidentificatie |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `int` | Ticketnummer van de positie (unieke identificatie) |

**Gooit:**

- `ValueError` als er geen symbool is opgegeven en geen standaard is ingesteld
- `RuntimeError` als de orderuitvoering mislukt (returned_code != 10009)

---

## 🏛️ Essentie

**Wat het doet:**

- Opent een SELL-positie tegen de huidige BID-prijs
- Stelt Stop Loss en Take Profit automatisch in
- Ondersteunt zowel absolute prijzen als pips-notatie
- Berekent SL/TP vanuit pips met de point-waarde van het symbool

**Belangrijkste gedrag:**

- SELL: SL boven de instap, TP onder de instap
- Kan absolute prijzen (sl, tp) OF pips (sl_pips, tp_pips) gebruiken
- Pipsberekening: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- Haalt symboolinfo op als pips worden gebruikt
- Standaard slippage: 10 points

---

## ⚡ Onder de motorkap

```
MT5Sugar.sell_market_with_sltp()
    ↓ haalt de prijs op
MT5Service.get_symbol_tick()
    ↓ als pips opgegeven, haalt op
MT5Sugar.get_symbol_info()
    ↓ berekent SL/TP-prijzen
    ↓ bouwt OrderSendRequest met SL/TP
MT5Service.place_order()
    ↓ roept aan
MT5Account.order_send()
    ↓ gRPC-protobuf
TradingHelperService.OrderSend()
    ↓ MT5-terminal
```

**Aanroepketen:**

1. Sugar haalt de huidige tick op (BID-prijs)
2. Als sl_pips of tp_pips is opgegeven, haalt het symboolinfo op voor de point-waarde
3. Berekent SL/TP-prijzen: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. Bouwt OrderSendRequest met de velden stop_loss en take_profit
5. Verstuurt de order via Service → Account → gRPC
6. Geeft het ticketnummer terug bij succes

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wanneer te gebruiken

**Gebruik `sell_market_with_sltp()` wanneer:**

- je risicobeheer vanaf de instap nodig hebt (SL/TP vereist)
- je SL/TP in pips wilt instellen (eenvoudiger dan prijzen berekenen)
- je geautomatiseerde strategieën met vaste risk/reward implementeert
- je verwacht dat de prijs daalt met gedefinieerd risico

**Gebruik het niet wanneer:**

- je SL/TP later wilt toevoegen (gebruik `sell_market()` en daarna `modify_position_sltp()`)
- je complexe logica voor orderwijziging nodig hebt
- SL/TP in eerste instantie niet vereist is

---

## 🔗 Voorbeelden

### Voorbeeld 1: Pips gebruiken (aanbevolen)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open SELL met 50 pips SL en 100 pips TP
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips boven de instap
        tp_pips=100,  # Take Profit 100 pips onder de instap
        comment="1:2 risk/reward"
    )

    print(f"SELL-positie geopend: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Uitvoer:
# SELL-positie geopend: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Voorbeeld 2: Absolute prijzen gebruiken

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Haal de huidige prijs op
    bid = await sugar.get_bid()  # 1.0850

    # Open SELL met specifieke SL/TP-prijzen
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss op 1.0900 (boven de instap)
        tp=1.0750,  # Take Profit op 1.0750 (onder de instap)
        comment="Resistance/Support levels"
    )

    print(f"SELL op {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### Voorbeeld 3: Neerwaartse-trendstrategie

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Controleer of er een neerwaartse trend is (vereenvoudigd)
    bid = await sugar.get_bid()

    # Open SELL in afwachting van voortzetting
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Krappe stop
        tp_pips=120,  # 3x reward
        comment="Downtrend continuation"
    )

    print(f"SELL-positie: #{ticket}")
    print(f"Risk/Reward: 1:3")

    # Bewaak de positie
    floating_profit = await sugar.get_floating_profit()
    print(f"Huidige P&L: ${floating_profit:.2f}")
```

---

## Veelvoorkomende valkuilen

**Valkuil 1: Verkeerde SL/TP-richting voor SELL**
```python
# ERROR: SL onder de instap, TP boven de instap (omgekeerd!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # FOUT: SL onder de instap
    tp=1.0900   # FOUT: TP boven de instap
)
# Order mislukt waarschijnlijk of wordt direct geactiveerd
```

**Oplossing:** onthoud SELL: SL boven, TP onder
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Correct: SL boven de instap (50 pips)
    tp=1.0750   # Correct: TP onder de instap (100 pips)
)
```

**Valkuil 2: BUY- en SELL-SL/TP-logica verwarren**
```python
# BUY: SL onder, TP boven
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 pips ONDER de instap
    tp_pips=100  # 100 pips BOVEN de instap
)

# SELL: SL boven, TP onder (omgekeerd!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 pips BOVEN de instap
    tp_pips=100  # 100 pips ONDER de instap
)
```

**Valkuil 3: Dezelfde absolute prijzen gebruiken voor meerdere transacties**
```python
# ERROR: Markt verplaatst, oude SL/TP-prijzen ongeldig
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 uur later, prijs op 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Nog geldig maar heel ver (100 pips!)
    tp=1.0750   # Al geraakt! Order mislukt
)
```

**Oplossing:** gebruik pips voor consistent gedrag
```python
# Werkt ongeacht de huidige prijs
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Later, werkt nog steeds correct
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Pro-tips

**Tip 1: Trailing SELL met een betere instap**
```python
# Als de prijs daalt, wacht op een betere instap
initial_bid = await sugar.get_bid()  # 1.0850

# Wacht 60 seconden
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# Betere instap (prijs gedaald)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**Tip 2: Combineer met weerstandsniveaus**
```python
# Verkoop op weerstand met SL boven de weerstand
resistance = 1.0900
bid = await sugar.get_bid()

# Handel alleen als dicht bij de weerstand
if abs(bid - resistance) < 0.0010:  # Binnen 10 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 10 pips boven de weerstand
        tp=resistance - 0.0100,  # TP 100 pips eronder
        comment="Sell at resistance"
    )
```

**Tip 3: Opschalen met meerdere posities**
```python
# Open meerdere SELL-posities met verschillende TP-niveaus
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # 50, 75, 100 pips TP

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"{len(tickets)} geschaalde posities geopend")
```

---

## 📚 Zie ook

- [buy_market_with_sltp](buy_market_with_sltp.md) - open BUY met SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT met SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) - open SELL zonder SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - wijzig SL/TP na openen
