# BUY-positie openen met SL/TP (`buy_market_with_sltp`)

> **Sugar-methode:** opent een BUY-positie op de markt met Stop Loss en Take Profit in één aanroep.

**API-informatie:**

* **Methode:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Geeft terug:** ticketnummer van de positie (`int`)
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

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

- Opent een BUY-positie tegen de huidige ASK-prijs
- Stelt Stop Loss en Take Profit automatisch in
- Ondersteunt zowel absolute prijzen als pips-notatie
- Berekent SL/TP vanuit pips met de point-waarde van het symbool

**Belangrijkste gedrag:**

- BUY: SL onder de instap, TP boven de instap
- Kan absolute prijzen (sl, tp) OF pips (sl_pips, tp_pips) gebruiken
- Pipsberekening: `prijs ± (pips × point × 10)`
- Haalt symboolinfo op als pips worden gebruikt
- Standaard slippage: 10 points

---

## ⚡ Onder de motorkap

```
MT5Sugar.buy_market_with_sltp()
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

1. Sugar haalt de huidige tick op (ASK-prijs)
2. Als sl_pips of tp_pips is opgegeven, haalt het symboolinfo op voor de point-waarde
3. Berekent SL/TP-prijzen: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. Bouwt OrderSendRequest met de velden stop_loss en take_profit
5. Verstuurt de order via Service → Account → gRPC
6. Geeft het ticketnummer terug bij succes

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wanneer te gebruiken

**Gebruik `buy_market_with_sltp()` wanneer:**

- je risicobeheer vanaf de instap nodig hebt (SL/TP vereist)
- je SL/TP in pips wilt instellen (eenvoudiger dan prijzen berekenen)
- je geautomatiseerde strategieën met vaste risk/reward implementeert
- je een positie direct met bescherming geopend wilt hebben

**Gebruik het niet wanneer:**

- je SL/TP later wilt toevoegen (gebruik `buy_market()` en daarna `modify_position_sltp()`)
- je complexe logica voor orderwijziging nodig hebt
- SL/TP in eerste instantie niet vereist is

---

## 🔗 Voorbeelden

### Voorbeeld 1: Pips gebruiken (aanbevolen)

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

    # Open BUY met 50 pips SL en 100 pips TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips onder de instap
        tp_pips=100,  # Take Profit 100 pips boven de instap
        comment="1:2 risk/reward"
    )

    print(f"BUY-positie geopend: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Uitvoer:
# BUY-positie geopend: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Voorbeeld 2: Absolute prijzen gebruiken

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

    # Haal de huidige prijs op
    ask = await sugar.get_ask()  # 1.0850

    # Open BUY met specifieke SL/TP-prijzen
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss op 1.0800
        tp=1.0950,  # Take Profit op 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY op {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### Voorbeeld 3: Risicobeheerstrategie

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

    # Vast risico: 1% van het accountsaldo
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 1% risico

    # Bereken het volume op basis van 50 pips SL
    # Voor EURUSD: 1 pip = $1 per 0,1 lot
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Vereenvoudigd

    # Open met 1:2 risk/reward
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2x reward
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Positie: #{ticket}")
    print(f"Risico: ${risk_amount:.2f} (1% van ${balance})")
    print(f"Volume: {volume:.2f} lots")
```

---

## Veelvoorkomende valkuilen

**Valkuil 1: Pips en prijzen mengen**
```python
# ERROR: Meng sl/tp niet met sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Absolute prijs
    tp_pips=100     # Pips
)
# Beide worden gebruikt, tp_pips overschrijft tp
```

**Oplossing:** gebruik ofwel absoluut OF pips, niet beide
```python
# Optie 1: Alles in pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Optie 2: Alles absoluut
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**Valkuil 2: Verkeerde SL/TP-richting voor BUY**
```python
# ERROR: SL boven de instap, TP onder de instap (omgekeerd!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # FOUT: SL boven de instap
    tp=1.0800   # FOUT: TP onder de instap
)
# Order mislukt waarschijnlijk of wordt direct geactiveerd
```

**Oplossing:** onthoud BUY: SL onder, TP boven
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Correct: SL onder de instap (50 pips)
    tp=1.0950   # Correct: TP boven de instap (100 pips)
)
```

**Valkuil 3: SL/TP te dicht bij de instap**
```python
# ERROR: Minimale stopafstand van de broker niet gerespecteerd
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # Te dichtbij (brokerminimum is 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**Oplossing:** controleer de minimale stopafstand van de broker
```python
# Gebruik redelijke SL/TP-afstanden
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Boven het brokerminimum
    tp_pips=40
)
```

---

## Pro-tips

**Tip 1: Snelle 1:2 risk/reward-ratio**
```python
# Stel TP in op 2x SL voor 1:2 R/R
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**Tip 2: Gebruik pips voor consistent risico over symbolen heen**
```python
# Dezelfde pips-waarden werken over verschillende symbolen
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol}-positie: #{ticket}")
```

**Tip 3: Bereken het werkelijke risicobedrag**
```python
# Controleer het werkelijke dollarrisico vóór het handelen
sl_pips = 50
volume = 0.1

# Voor EURUSD: 1 pip ≈ $1 per 0,1 lot
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"Risico: ${risk_dollars} voor {volume} lots met {sl_pips} pips SL")

if risk_dollars <= 100:  # Maximale-risicocontrole
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 Zie ook

- [sell_market_with_sltp](sell_market_with_sltp.md) - open SELL met SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT met SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - open BUY zonder SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - wijzig SL/TP na openen
