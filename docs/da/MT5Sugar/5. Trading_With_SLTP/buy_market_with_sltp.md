# Åbn BUY-position med SL/TP (`buy_market_with_sltp`)

> **Sugar-metode:** Åbner en BUY-position til markedspris med Stop Loss og Take Profit i ét kald.

**API-information:**

* **Metode:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Returnerer:** Positions-ticketnummer (`int`)
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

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

- Åbner en BUY-position til den aktuelle ASK-pris
- Sætter Stop Loss og Take Profit automatisk
- Understøtter både absolutte priser og pips-notation
- Beregner SL/TP ud fra pips med symbolets point-værdi

**Vigtige adfærdstræk:**

- BUY: SL under indgang, TP over indgang
- Kan bruge absolutte priser (sl, tp) ELLER pips (sl_pips, tp_pips)
- Pips-beregning: `price ± (pips × point × 10)`
- Henter symbolinfo, hvis pips bruges
- Standard-slippage: 10 points

---

## ⚡ Under motorhjelmen

```
MT5Sugar.buy_market_with_sltp()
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

1. Sugar henter den aktuelle tick (ASK-pris)
2. Hvis sl_pips eller tp_pips er angivet, hentes symbolinfo for point-værdien
3. Beregner SL/TP-priser: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. Bygger OrderSendRequest med felterne stop_loss og take_profit
5. Sender ordren gennem Service → Account → gRPC
6. Returnerer ticketnummer ved succes

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Hvornår skal den bruges

**Brug `buy_market_with_sltp()`, når:**

- Du har brug for risikostyring fra indgangen (SL/TP påkrævet)
- Du vil sætte SL/TP i pips (lettere end at beregne priser)
- Du implementerer automatiserede strategier med fast risk/reward
- Du har brug for, at positionen åbnes med beskyttelse med det samme

**Brug den ikke, når:**

- Du vil tilføje SL/TP senere (brug `buy_market()` og derefter `modify_position_sltp()`)
- Du har brug for kompleks logik til ordreændring
- SL/TP ikke er påkrævet i starten

---

## 🔗 Eksempler

### Eksempel 1: Brug af pips (anbefales)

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

    # Åbn BUY med 50 pips SL og 100 pips TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips under indgang
        tp_pips=100,  # Take Profit 100 pips over indgang
        comment="1:2 risk/reward"
    )

    print(f"BUY-position åbnet: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Output:
# BUY-position åbnet: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Eksempel 2: Brug af absolutte priser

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

    # Hent den aktuelle pris
    ask = await sugar.get_ask()  # 1.0850

    # Åbn BUY med specifikke SL/TP-priser
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss ved 1.0800
        tp=1.0950,  # Take Profit ved 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY ved {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### Eksempel 3: Risikostyringsstrategi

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

    # Fast risiko: 1% af kontosaldoen
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 1% risiko

    # Beregn volumen ud fra 50 pip SL
    # For EURUSD: 1 pip = $1 pr. 0.1 lot
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Forenklet

    # Åbn med 1:2 risk/reward
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2x reward
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Position: #{ticket}")
    print(f"Risiko: ${risk_amount:.2f} (1% af ${balance})")
    print(f"Volumen: {volume:.2f} lots")
```

---

## Almindelige faldgruber

**Faldgrube 1: At blande pips og priser**
```python
# FEJL: Bland ikke sl/tp med sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Absolut pris
    tp_pips=100     # Pips
)
# Begge vil blive brugt, tp_pips overskriver tp
```

**Løsning:** Brug enten absolutte priser ELLER pips, ikke begge
```python
# Mulighed 1: Alle pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Mulighed 2: Alle absolutte
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**Faldgrube 2: Forkert SL/TP-retning for BUY**
```python
# FEJL: SL over indgang, TP under indgang (omvendt!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # FORKERT: SL over indgang
    tp=1.0800   # FORKERT: TP under indgang
)
# Ordren vil sandsynligvis mislykkes eller udløses med det samme
```

**Løsning:** Husk BUY: SL under, TP over
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # RIGTIGT: SL under indgang (50 pips)
    tp=1.0950   # RIGTIGT: TP over indgang (100 pips)
)
```

**Faldgrube 3: SL/TP for tæt på indgang**
```python
# FEJL: Brokerens minimum stop-niveau overholdes ikke
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # For tæt på (brokerens minimum er 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**Løsning:** Tjek brokerens minimum stop-niveau
```python
# Brug rimelige SL/TP-afstande
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Over brokerens minimum
    tp_pips=40
)
```

---

## Pro Tips

**Tip 1: Hurtigt 1:2 risk/reward-forhold**
```python
# Sæt TP til 2x SL for 1:2 R/R
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**Tip 2: Brug pips for konsistent risiko på tværs af symboler**
```python
# De samme pip-værdier virker på tværs af forskellige symboler
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol} position: #{ticket}")
```

**Tip 3: Beregn det faktiske risikobeløb**
```python
# Tjek den faktiske dollar-risiko før handel
sl_pips = 50
volume = 0.1

# For EURUSD: 1 pip ≈ $1 pr. 0.1 lot
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"Risiko: ${risk_dollars} for {volume} lots med {sl_pips} pip SL")

if risk_dollars <= 100:  # Tjek for maksimal risiko
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 Se også

- [sell_market_with_sltp](sell_market_with_sltp.md) - Åbn SELL med SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT med SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Åbn BUY uden SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Ændr SL/TP efter åbning
