# Öppna BUY-position med SL/TP (`buy_market_with_sltp`)

> **Sugar-metod:** Öppnar BUY-position till marknadspris med Stop Loss och Take Profit i ett anrop.

**API-information:**

* **Metod:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Returnerar:** Positionens ticketnummer (`int`)
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

```python
async def buy_market_with_sltp(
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

- Öppnar BUY-position till aktuellt ASK-pris
- Ställer in Stop Loss och Take Profit automatiskt
- Stöder både absoluta priser och pips-notation
- Beräknar SL/TP från pips med symbolens point-värde

**Viktiga beteenden:**

- BUY: SL under ingång, TP över ingång
- Kan använda absoluta priser (sl, tp) ELLER pips (sl_pips, tp_pips)
- Pips-beräkning: `price ± (pips × point × 10)`
- Hämtar symbolinformation om pips används
- Standard-slippage: 10 points

---

## ⚡ Under huven

```
MT5Sugar.buy_market_with_sltp()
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

1. Sugar hämtar aktuell tick (ASK-pris)
2. Om sl_pips eller tp_pips anges, hämtas symbolinformation för point-värdet
3. Beräknar SL/TP-priser: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. Bygger OrderSendRequest med fälten stop_loss och take_profit
5. Skickar ordern genom Service → Account → gRPC
6. Returnerar ticketnummer vid lyckat resultat

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## När du ska använda den

**Använd `buy_market_with_sltp()` när:**

- Du behöver riskhantering från ingången (SL/TP krävs)
- Du vill ange SL/TP i pips (enklare än att beräkna priser)
- Du implementerar automatiserade strategier med fast risk/reward
- Du behöver en position öppnad med skydd omedelbart

**Använd den inte när:**

- Du vill lägga till SL/TP senare (använd `buy_market()` och sedan `modify_position_sltp()`)
- Du behöver komplex logik för ordermodifiering
- SL/TP inte krävs inledningsvis

---

## 🔗 Exempel

### Exempel 1: Att använda pips (rekommenderas)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Öppna BUY med 50 pips SL och 100 pips TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips under ingång
        tp_pips=100,  # Take Profit 100 pips över ingång
        comment="1:2 risk/reward"
    )

    print(f"BUY-position öppnad: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Utdata:
# BUY-position öppnad: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Exempel 2: Att använda absoluta priser

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Hämta aktuellt pris
    ask = await sugar.get_ask()  # 1.0850

    # Öppna BUY med specifika SL/TP-priser
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss vid 1.0800
        tp=1.0950,  # Take Profit vid 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY vid {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### Exempel 3: Riskhanteringsstrategi

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Fast risk: 1 % av kontosaldot
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 1 % risk

    # Beräkna volym baserat på 50 pip SL
    # För EURUSD: 1 pip = $1 per 0.1 lot
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Förenklat

    # Öppna med 1:2 risk/reward
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2x reward
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Position: #{ticket}")
    print(f"Risk: ${risk_amount:.2f} (1 % av ${balance})")
    print(f"Volym: {volume:.2f} lots")
```

---

## Vanliga fallgropar

**Fallgrop 1: Att blanda pips och priser**
```python
# FEL: Blanda inte sl/tp med sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Absolut pris
    tp_pips=100     # Pips
)
# Båda används, tp_pips skriver över tp
```

**Lösning:** Använd antingen absoluta priser ELLER pips, inte båda
```python
# Alternativ 1: Allt i pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Alternativ 2: Allt absolut
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**Fallgrop 2: Fel SL/TP-riktning för BUY**
```python
# FEL: SL över ingång, TP under ingång (bakvänt!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # FEL: SL över ingång
    tp=1.0800   # FEL: TP under ingång
)
# Ordern misslyckas troligen eller utlöses omedelbart
```

**Lösning:** Kom ihåg BUY: SL under, TP över
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Rätt: SL under ingång (50 pips)
    tp=1.0950   # Rätt: TP över ingång (100 pips)
)
```

**Fallgrop 3: SL/TP för nära ingången**
```python
# FEL: Mäklarens minsta stop-nivå respekteras inte
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # För nära (mäklarens minimum är 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**Lösning:** Kontrollera mäklarens minsta stop-nivå
```python
# Använd rimliga SL/TP-avstånd
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Över mäklarens minimum
    tp_pips=40
)
```

---

## Proffstips

**Tips 1: Snabbt 1:2 risk/reward-förhållande**
```python
# Sätt TP till 2x SL för 1:2 R/R
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**Tips 2: Använd pips för konsekvent risk över symboler**
```python
# Samma pip-värden fungerar över olika symboler
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol} position: #{ticket}")
```

**Tips 3: Beräkna faktiskt riskbelopp**
```python
# Kontrollera faktisk dollarrisk innan du handlar
sl_pips = 50
volume = 0.1

# För EURUSD: 1 pip ≈ $1 per 0.1 lot
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"Risk: ${risk_dollars} för {volume} lots med {sl_pips} pip SL")

if risk_dollars <= 100:  # Maxrisk-kontroll
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 Se även

- [sell_market_with_sltp](sell_market_with_sltp.md) - Öppna SELL med SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT med SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Öppna BUY utan SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modifiera SL/TP efter öppning
