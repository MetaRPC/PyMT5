# Öppna SELL-position med SL/TP (`sell_market_with_sltp`)

> **Sugar-metod:** Öppnar SELL-position till marknadspris med Stop Loss och Take Profit i ett anrop.

**API-information:**

* **Metod:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Returnerar:** Positionens ticketnummer (`int`)
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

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

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Handelssymbol (använder standard om inget anges) |
| `volume` | `float` | Nej | `0.01` | Positionsvolym i lots |
| `sl` | `Optional[float]` | Nej | `None` | Stop Loss-pris (absolut pris) |
| `tp` | `Optional[float]` | Nej | `None` | Take Profit-pris (absolut pris) |
| `sl_pips` | `Optional[float]` | Nej | `None` | Stop Loss i pips (alternativ till sl) |
| `tp_pips` | `Optional[float]` | Nej | `None` | Take Profit i pips (alternativ till tp) |
| `comment` | `str` | Nej | `""` | Orderkommentar (synlig i terminalen) |
| `magic` | `int` | Nej | `0` | Magic number för orderidentifiering |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `int` | Positionens ticketnummer (unik identifierare) |

**Utlöser:**

- `ValueError` om symbol inte anges och ingen standard är inställd
- `RuntimeError` om orderexekveringen misslyckas (returned_code != 10009)

---

## 🏛️ Grunderna

**Vad den gör:**

- Öppnar SELL-position till aktuellt BID-pris
- Ställer in Stop Loss och Take Profit automatiskt
- Stöder både absoluta priser och pips-notation
- Beräknar SL/TP från pips med symbolens point-värde

**Viktiga beteenden:**

- SELL: SL över ingång, TP under ingång
- Kan använda absoluta priser (sl, tp) ELLER pips (sl_pips, tp_pips)
- Pips-beräkning: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- Hämtar symbolinformation om pips används
- Standard-slippage: 10 points

---

## ⚡ Under huven

```
MT5Sugar.sell_market_with_sltp()
    ↓ hämtar pris
MT5Service.get_symbol_tick()
    ↓ om pips anges, hämtar
MT5Sugar.get_symbol_info()
    ↓ beräknar SL/TP-priser
    ↓ bygger OrderSendRequest med SL/TP
MT5Service.place_order()
    ↓ anropar
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Anropskedja:**

1. Sugar hämtar aktuell tick (BID-pris)
2. Om sl_pips eller tp_pips anges, hämtas symbolinformation för point-värdet
3. Beräknar SL/TP-priser: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. Bygger OrderSendRequest med fälten stop_loss och take_profit
5. Skickar ordern genom Service → Account → gRPC
6. Returnerar ticketnummer vid lyckat resultat

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## När du ska använda den

**Använd `sell_market_with_sltp()` när:**

- Du behöver riskhantering från ingången (SL/TP krävs)
- Du vill ange SL/TP i pips (enklare än att beräkna priser)
- Du implementerar automatiserade strategier med fast risk/reward
- Du förväntar dig att priset faller med definierad risk

**Använd den inte när:**

- Du vill lägga till SL/TP senare (använd `sell_market()` och sedan `modify_position_sltp()`)
- Du behöver komplex logik för ordermodifiering
- SL/TP inte krävs inledningsvis

---

## 🔗 Exempel

### Exempel 1: Att använda pips (rekommenderas)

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

    # Öppna SELL med 50 pips SL och 100 pips TP
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips över ingång
        tp_pips=100,  # Take Profit 100 pips under ingång
        comment="1:2 risk/reward"
    )

    print(f"SELL-position öppnad: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Utdata:
# SELL-position öppnad: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Exempel 2: Att använda absoluta priser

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

    # Hämta aktuellt pris
    bid = await sugar.get_bid()  # 1.0850

    # Öppna SELL med specifika SL/TP-priser
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss vid 1.0900 (över ingång)
        tp=1.0750,  # Take Profit vid 1.0750 (under ingång)
        comment="Resistance/Support levels"
    )

    print(f"SELL vid {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### Exempel 3: Nedåttrendsstrategi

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

    # Kontrollera om i nedåttrend (förenklat)
    bid = await sugar.get_bid()

    # Öppna SELL i förväntan om fortsättning
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Snäv stopp
        tp_pips=120,  # 3x reward
        comment="Downtrend continuation"
    )

    print(f"SELL-position: #{ticket}")
    print(f"Risk/Reward: 1:3")

    # Övervaka positionen
    floating_profit = await sugar.get_floating_profit()
    print(f"Aktuell P&L: ${floating_profit:.2f}")
```

---

## Vanliga fallgropar

**Fallgrop 1: Fel SL/TP-riktning för SELL**
```python
# FEL: SL under ingång, TP över ingång (bakvänt!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # FEL: SL under ingång
    tp=1.0900   # FEL: TP över ingång
)
# Ordern misslyckas troligen eller utlöses omedelbart
```

**Lösning:** Kom ihåg SELL: SL över, TP under
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Rätt: SL över ingång (50 pips)
    tp=1.0750   # Rätt: TP under ingång (100 pips)
)
```

**Fallgrop 2: Att förväxla SL/TP-logik för BUY och SELL**
```python
# BUY: SL under, TP över
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 pips UNDER ingång
    tp_pips=100  # 100 pips ÖVER ingång
)

# SELL: SL över, TP under (motsatt!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 pips ÖVER ingång
    tp_pips=100  # 100 pips UNDER ingång
)
```

**Fallgrop 3: Att använda samma absoluta priser för flera affärer**
```python
# FEL: Marknaden rörde sig, gamla SL/TP-priser ogiltiga
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 timme senare, pris vid 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Fortfarande giltigt men mycket långt (100 pips!)
    tp=1.0750   # Redan nått! Ordern misslyckas
)
```

**Lösning:** Använd pips för konsekvent beteende
```python
# Fungerar oavsett aktuellt pris
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Senare, fungerar fortfarande korrekt
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Proffstips

**Tips 1: Trailing SELL med förbättrad ingång**
```python
# Om priset rör sig nedåt, vänta på bättre ingång
initial_bid = await sugar.get_bid()  # 1.0850

# Vänta 60 sekunder
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# Bättre ingång (priset föll)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**Tips 2: Kombinera med motståndsnivåer**
```python
# Sälj vid motstånd med SL över motståndet
resistance = 1.0900
bid = await sugar.get_bid()

# Handla endast nära motstånd
if abs(bid - resistance) < 0.0010:  # Inom 10 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 10 pips över motståndet
        tp=resistance - 0.0100,  # TP 100 pips under
        comment="Sell at resistance"
    )
```

**Tips 3: Skala in med flera positioner**
```python
# Öppna flera SELL-positioner med olika TP-nivåer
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

print(f"Öppnade {len(tickets)} inskalade positioner")
```

---

## 📚 Se även

- [buy_market_with_sltp](buy_market_with_sltp.md) - Öppna BUY med SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT med SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Öppna SELL utan SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modifiera SL/TP efter öppning
