# Åbn SELL-position med SL/TP (`sell_market_with_sltp`)

> **Sugar-metode:** Åbner en SELL-position til markedspris med Stop Loss og Take Profit i ét kald.

**API-information:**

* **Metode:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Returnerer:** Positions-ticketnummer (`int`)
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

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

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Handelssymbol (bruger standard, hvis ikke angivet) |
| `volume` | `float` | Nej | `0.01` | Positionsvolumen i lots |
| `sl` | `Optional[float]` | Nej | `None` | Stop Loss-pris (absolut pris) |
| `tp` | `Optional[float]` | Nej | `None` | Take Profit-pris (absolut pris) |
| `sl_pips` | `Optional[float]` | Nej | `None` | Stop Loss i pips (alternativ til sl) |
| `tp_pips` | `Optional[float]` | Nej | `None` | Take Profit i pips (alternativ til tp) |
| `comment` | `str` | Nej | `""` | Ordrekommentar (synlig i terminalen) |
| `magic` | `int` | Nej | `0` | Magic number til ordreidentifikation |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `int` | Positions-ticketnummer (unik identifikator) |

**Kaster:**

- `ValueError` hvis symbol ikke er angivet, og ingen standard er sat
- `RuntimeError` hvis ordreudførelsen mislykkes (returned_code != 10009)

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Åbner en SELL-position til den aktuelle BID-pris
- Sætter Stop Loss og Take Profit automatisk
- Understøtter både absolutte priser og pips-notation
- Beregner SL/TP ud fra pips med symbolets point-værdi

**Vigtige adfærdstræk:**

- SELL: SL over indgang, TP under indgang
- Kan bruge absolutte priser (sl, tp) ELLER pips (sl_pips, tp_pips)
- Pips-beregning: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- Henter symbolinfo, hvis pips bruges
- Standard-slippage: 10 points

---

## ⚡ Under motorhjelmen

```
MT5Sugar.sell_market_with_sltp()
    ↓ henter pris
MT5Service.get_symbol_tick()
    ↓ hvis pips angivet, henter
MT5Sugar.get_symbol_info()
    ↓ beregner SL/TP-priser
    ↓ bygger OrderSendRequest med SL/TP
MT5Service.place_order()
    ↓ kalder
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5-terminal
```

**Kaldekæde:**

1. Sugar henter den aktuelle tick (BID-pris)
2. Hvis sl_pips eller tp_pips er angivet, hentes symbolinfo for point-værdien
3. Beregner SL/TP-priser: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. Bygger OrderSendRequest med felterne stop_loss og take_profit
5. Sender ordren gennem Service → Account → gRPC
6. Returnerer ticketnummer ved succes

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Hvornår skal den bruges

**Brug `sell_market_with_sltp()`, når:**

- Du har brug for risikostyring fra indgangen (SL/TP påkrævet)
- Du vil sætte SL/TP i pips (lettere end at beregne priser)
- Du implementerer automatiserede strategier med fast risk/reward
- Du forventer, at prisen falder med defineret risiko

**Brug den ikke, når:**

- Du vil tilføje SL/TP senere (brug `sell_market()` og derefter `modify_position_sltp()`)
- Du har brug for kompleks logik til ordreændring
- SL/TP ikke er påkrævet i starten

---

## 🔗 Eksempler

### Eksempel 1: Brug af pips (anbefales)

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

    # Åbn SELL med 50 pips SL og 100 pips TP
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips over indgang
        tp_pips=100,  # Take Profit 100 pips under indgang
        comment="1:2 risk/reward"
    )

    print(f"SELL-position åbnet: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Output:
# SELL-position åbnet: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Eksempel 2: Brug af absolutte priser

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

    # Hent den aktuelle pris
    bid = await sugar.get_bid()  # 1.0850

    # Åbn SELL med specifikke SL/TP-priser
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss ved 1.0900 (over indgang)
        tp=1.0750,  # Take Profit ved 1.0750 (under indgang)
        comment="Resistance/Support levels"
    )

    print(f"SELL ved {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### Eksempel 3: Nedtrends-strategi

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

    # Tjek, om vi er i en nedtrend (forenklet)
    bid = await sugar.get_bid()

    # Åbn SELL med forventning om fortsættelse
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Tæt stop
        tp_pips=120,  # 3x reward
        comment="Downtrend continuation"
    )

    print(f"SELL-position: #{ticket}")
    print(f"Risk/Reward: 1:3")

    # Overvåg positionen
    floating_profit = await sugar.get_floating_profit()
    print(f"Aktuel P&L: ${floating_profit:.2f}")
```

---

## Almindelige faldgruber

**Faldgrube 1: Forkert SL/TP-retning for SELL**
```python
# FEJL: SL under indgang, TP over indgang (omvendt!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # FORKERT: SL under indgang
    tp=1.0900   # FORKERT: TP over indgang
)
# Ordren vil sandsynligvis mislykkes eller udløses med det samme
```

**Løsning:** Husk SELL: SL over, TP under
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # RIGTIGT: SL over indgang (50 pips)
    tp=1.0750   # RIGTIGT: TP under indgang (100 pips)
)
```

**Faldgrube 2: At forveksle SL/TP-logik for BUY og SELL**
```python
# BUY: SL under, TP over
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 pips UNDER indgang
    tp_pips=100  # 100 pips OVER indgang
)

# SELL: SL over, TP under (omvendt!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 pips OVER indgang
    tp_pips=100  # 100 pips UNDER indgang
)
```

**Faldgrube 3: At bruge de samme absolutte priser til flere handler**
```python
# FEJL: Markedet har bevæget sig, gamle SL/TP-priser er ugyldige
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 time senere, pris ved 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Stadig gyldig, men meget langt væk (100 pips!)
    tp=1.0750   # Allerede ramt! Ordren mislykkes
)
```

**Løsning:** Brug pips for konsistent adfærd
```python
# Virker uanset den aktuelle pris
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Senere virker det stadig korrekt
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Pro Tips

**Tip 1: Trailing SELL med forbedret indgang**
```python
# Hvis prisen bevæger sig nedad, vent på en bedre indgang
initial_bid = await sugar.get_bid()  # 1.0850

# Vent 60 sekunder
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# Bedre indgang (prisen faldt)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**Tip 2: Kombiner med resistance-niveauer**
```python
# Sælg ved resistance med SL over resistance
resistance = 1.0900
bid = await sugar.get_bid()

# Handl kun, hvis tæt på resistance
if abs(bid - resistance) < 0.0010:  # Inden for 10 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 10 pips over resistance
        tp=resistance - 0.0100,  # TP 100 pips under
        comment="Sell at resistance"
    )
```

**Tip 3: Skaler ind med flere positioner**
```python
# Åbn flere SELL-positioner med forskellige TP-niveauer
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

print(f"Åbnede {len(tickets)} skalerede positioner")
```

---

## 📚 Se også

- [buy_market_with_sltp](buy_market_with_sltp.md) - Åbn BUY med SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT med SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Åbn SELL uden SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Ændr SL/TP efter åbning
