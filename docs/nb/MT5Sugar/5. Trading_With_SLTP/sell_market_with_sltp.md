# Åpne SELL-posisjon med SL/TP (`sell_market_with_sltp`)

> **Sugar-metode:** åpner SELL-posisjon til markedspris med Stop Loss og Take Profit i ett kall.

**API-informasjon:**

* **Metode:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Returverdi:** posisjonens ticket-nummer (`int`)
* **Lag:** høyt (MT5Sugar)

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

- Åpner SELL-posisjon til gjeldende BID-pris
- Setter Stop Loss og Take Profit automatisk
- Støtter både absolutte priser og pip-notasjon
- Beregner SL/TP fra pip med symbolets punktverdi

**Viktig oppførsel:**

- SELL: SL over inngang, TP under inngang
- Kan bruke absolutte priser (sl, tp) ELLER pip (sl_pips, tp_pips)
- Pip-beregning: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- Henter symbolinfo hvis pip brukes
- Standard slippage: 10 punkter

---

## ⚡ Under panseret

```
MT5Sugar.sell_market_with_sltp()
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

1. Sugar henter gjeldende tick (BID-pris)
2. Hvis sl_pips eller tp_pips er angitt, hentes symbolinfo for punktverdi
3. Beregner SL/TP-priser: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. Bygger OrderSendRequest med feltene stop_loss og take_profit
5. Sender ordren gjennom Service → Account → gRPC
6. Returnerer ticket-nummer ved suksess

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Når du bruker den

**Bruk `sell_market_with_sltp()` når:**

- du trenger risikostyring fra inngang (SL/TP påkrevd)
- du vil sette SL/TP i pip (enklere enn å beregne priser)
- du implementerer automatiserte strategier med fast risiko/gevinst
- du forventer at prisen faller med definert risiko

**Ikke bruk den når:**

- du vil legge til SL/TP senere (bruk `sell_market()` og deretter `modify_position_sltp()`)
- du trenger kompleks logikk for ordreendring
- SL/TP ikke er påkrevd i starten

---

## 🔗 Eksempler

### Eksempel 1: bruk av pip (anbefalt)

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

    # Åpne SELL med 50 pip SL og 100 pip TP
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pip over inngang
        tp_pips=100,  # Take Profit 100 pip under inngang
        comment="1:2 risk/reward"
    )

    print(f"SELL-posisjon åpnet: #{ticket}")
    print(f"SL: 50 pip, TP: 100 pip (1:2 R/R)")

# Utdata:
# SELL-posisjon åpnet: #123456796
# SL: 50 pip, TP: 100 pip (1:2 R/R)
```

### Eksempel 2: bruk av absolutte priser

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

    # Hent gjeldende pris
    bid = await sugar.get_bid()  # 1.0850

    # Åpne SELL med bestemte SL/TP-priser
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss på 1.0900 (over inngang)
        tp=1.0750,  # Take Profit på 1.0750 (under inngang)
        comment="Resistance/Support levels"
    )

    print(f"SELL på {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### Eksempel 3: nedtrendstrategi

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

    # Sjekk om det er nedtrend (forenklet)
    bid = await sugar.get_bid()

    # Åpne SELL og forvent fortsettelse
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Stram stop
        tp_pips=120,  # 3x gevinst
        comment="Downtrend continuation"
    )

    print(f"SELL-posisjon: #{ticket}")
    print(f"Risiko/gevinst: 1:3")

    # Overvåk posisjon
    floating_profit = await sugar.get_floating_profit()
    print(f"Gjeldende P&L: ${floating_profit:.2f}")
```

---

## Vanlige feil

**Feil 1: feil SL/TP-retning for SELL**
```python
# FEIL: SL under inngang, TP over inngang (baklengs!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # FEIL: SL under inngang
    tp=1.0900   # FEIL: TP over inngang
)
# Ordren vil sannsynligvis feile eller utløses umiddelbart
```

**Løsning:** husk SELL: SL over, TP under
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Riktig: SL over inngang (50 pip)
    tp=1.0750   # Riktig: TP under inngang (100 pip)
)
```

**Feil 2: BUY- og SELL-logikk for SL/TP forveksles**
```python
# BUY: SL under, TP over
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 pip UNDER inngang
    tp_pips=100  # 100 pip OVER inngang
)

# SELL: SL over, TP under (motsatt!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 pip OVER inngang
    tp_pips=100  # 100 pip UNDER inngang
)
```

**Feil 3: samme absolutte priser brukes for flere handler**
```python
# FEIL: Markedet har flyttet seg, gamle SL/TP-priser er ugyldige
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 time senere, pris på 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Fortsatt gyldig, men veldig langt unna (100 pip!)
    tp=1.0750   # Allerede nådd! Ordren feiler
)
```

**Løsning:** bruk pip for jevn oppførsel
```python
# Virker uavhengig av gjeldende pris
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Senere virker det fortsatt riktig
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Tips

**Tips 1: trailing SELL med bedre inngang**
```python
# Hvis prisen beveger seg ned, vent på bedre inngang
initial_bid = await sugar.get_bid()  # 1.0850

# Vent 60 sekunder
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# Bedre inngang (prisen falt)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**Tips 2: kombiner med motstandsnivåer**
```python
# Selg ved motstand med SL over motstanden
resistance = 1.0900
bid = await sugar.get_bid()

# Handle bare hvis nær motstand
if abs(bid - resistance) < 0.0010:  # Innen 10 pip
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 10 pip over motstand
        tp=resistance - 0.0100,  # TP 100 pip under
        comment="Sell at resistance"
    )
```

**Tips 3: skaler inn med flere posisjoner**
```python
# Åpne flere SELL-posisjoner med ulike TP-nivåer
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # 50, 75, 100 pip TP

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"Åpnet {len(tickets)} skalerte posisjoner")
```

---

## 📚 Se også

- [buy_market_with_sltp](buy_market_with_sltp.md) — åpne BUY med SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) — SELL LIMIT med SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) — åpne SELL uten SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — endre SL/TP etter åpning
