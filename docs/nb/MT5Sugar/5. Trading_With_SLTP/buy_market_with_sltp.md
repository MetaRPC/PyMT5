# Åpne BUY-posisjon med SL/TP (`buy_market_with_sltp`)

> **Sugar-metode:** åpner BUY-posisjon til markedspris med Stop Loss og Take Profit i ett kall.

**API-informasjon:**

* **Metode:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Returverdi:** posisjonens ticket-nummer (`int`)
* **Lag:** høyt (MT5Sugar)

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

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `symbol` | `Optional[str]` | Nei | `None` | Handelssymbol (bruker standard hvis ikke angitt) |
| `volume` | `float` | Nei | `0.01` | Posisjonsvolum i lot |
| `sl` | `Optional[float]` | Nei | `None` | Stop Loss-pris (absolutt pris) |
| `tp` | `Optional[float]` | Nei | `None` | Take Profit-pris (absolutt pris) |
| `sl_pips` | `Optional[float]` | Nei | `None` | Stop Loss i pip (alternativ til sl) |
| `tp_pips` | `Optional[float]` | Nei | `None` | Take Profit i pip (alternativ til tp) |
| `comment` | `str` | Nei | `""` | Ordrekommentar (synlig i terminalen) |
| `magic` | `int` | Nei | `0` | Magic-nummer for å identifisere ordren |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `int` | Posisjonens ticket-nummer (unik identifikator) |

**Kaster:**

- `ValueError` hvis symbol ikke er angitt og ingen standard er satt
- `RuntimeError` hvis ordreutførelsen feiler (returned_code != 10009)

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Åpner BUY-posisjon til gjeldende ASK-pris
- Setter Stop Loss og Take Profit automatisk
- Støtter både absolutte priser og pip-notasjon
- Beregner SL/TP fra pip med symbolets punktverdi

**Viktig oppførsel:**

- BUY: SL under inngang, TP over inngang
- Kan bruke absolutte priser (sl, tp) ELLER pip (sl_pips, tp_pips)
- Pip-beregning: `price ± (pips × point × 10)`
- Henter symbolinfo hvis pip brukes
- Standard slippage: 10 punkter

---

## ⚡ Under panseret

```
MT5Sugar.buy_market_with_sltp()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP prices
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar henter gjeldende tick (ASK-pris)
2. Hvis sl_pips eller tp_pips er angitt, hentes symbolinfo for punktverdi
3. Beregner SL/TP-priser: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. Bygger OrderSendRequest med feltene stop_loss og take_profit
5. Sender ordren gjennom Service → Account → gRPC
6. Returnerer ticket-nummer ved suksess

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Når du bruker den

**Bruk `buy_market_with_sltp()` når:**

- du trenger risikostyring fra inngang (SL/TP påkrevd)
- du vil sette SL/TP i pip (enklere enn å beregne priser)
- du implementerer automatiserte strategier med fast risiko/gevinst
- du trenger posisjon åpnet med beskyttelse umiddelbart

**Ikke bruk den når:**

- du vil legge til SL/TP senere (bruk `buy_market()` og deretter `modify_position_sltp()`)
- du trenger kompleks logikk for ordreendring
- SL/TP ikke er påkrevd i starten

---

## 🔗 Eksempler

### Eksempel 1: bruk av pip (anbefalt)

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

    # Åpne BUY med 50 pip SL og 100 pip TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pip under inngang
        tp_pips=100,  # Take Profit 100 pip over inngang
        comment="1:2 risk/reward"
    )

    print(f"BUY-posisjon åpnet: #{ticket}")
    print(f"SL: 50 pip, TP: 100 pip (1:2 R/R)")

# Utdata:
# BUY-posisjon åpnet: #123456795
# SL: 50 pip, TP: 100 pip (1:2 R/R)
```

### Eksempel 2: bruk av absolutte priser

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

    # Hent gjeldende pris
    ask = await sugar.get_ask()  # 1.0850

    # Åpne BUY med bestemte SL/TP-priser
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss på 1.0800
        tp=1.0950,  # Take Profit på 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY på {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### Eksempel 3: strategi for risikostyring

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

    # Fast risiko: 1 % av kontosaldo
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 1 % risiko

    # Beregn volum ut fra 50 pip SL
    # For EURUSD: 1 pip = $1 per 0.1 lot
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Forenklet

    # Åpne med 1:2 risiko/gevinst
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2x gevinst
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Posisjon: #{ticket}")
    print(f"Risiko: ${risk_amount:.2f} (1 % av ${balance})")
    print(f"Volum: {volume:.2f} lot")
```

---

## Vanlige feil

**Feil 1: pip og priser blandes**
```python
# FEIL: Ikke bland sl/tp med sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Absolutt pris
    tp_pips=100     # Pip
)
# Begge brukes, tp_pips overskriver tp
```

**Løsning:** bruk enten absolutte verdier ELLER pip, ikke begge
```python
# Alternativ 1: alt i pip
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Alternativ 2: alt absolutt
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**Feil 2: feil SL/TP-retning for BUY**
```python
# FEIL: SL over inngang, TP under inngang (baklengs!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # FEIL: SL over inngang
    tp=1.0800   # FEIL: TP under inngang
)
# Ordren vil sannsynligvis feile eller utløses umiddelbart
```

**Løsning:** husk BUY: SL under, TP over
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Riktig: SL under inngang (50 pip)
    tp=1.0950   # Riktig: TP over inngang (100 pip)
)
```

**Feil 3: SL/TP for nær inngang**
```python
# FEIL: Brokerens minste stop-nivå er ikke respektert
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # For nær (brokerens minimum er 10 pip)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**Løsning:** sjekk brokerens minste stop-nivå
```python
# Bruk rimelige SL/TP-avstander
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Over brokerens minimum
    tp_pips=40
)
```

---

## Tips

**Tips 1: rask 1:2 risiko/gevinst-forhold**
```python
# Sett TP til 2x SL for 1:2 R/R
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pip

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**Tips 2: bruk pip for jevn risiko på tvers av symboler**
```python
# Samme pip-verdier virker på tvers av ulike symboler
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol}-posisjon: #{ticket}")
```

**Tips 3: beregn faktisk risikobeløp**
```python
# Sjekk faktisk dollar-risiko før handel
sl_pips = 50
volume = 0.1

# For EURUSD: 1 pip ≈ $1 per 0.1 lot
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"Risiko: ${risk_dollars} for {volume} lot med {sl_pips} pip SL")

if risk_dollars <= 100:  # Sjekk maks risiko
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 Se også

- [sell_market_with_sltp](sell_market_with_sltp.md) — åpne SELL med SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) — BUY LIMIT med SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) — åpne BUY uten SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — endre SL/TP etter åpning
