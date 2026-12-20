# Åpne BUY-posisjon til markedspris (`buy_market`)

> **Sugar-metode:** åpner BUY-posisjon til gjeldende markedspris i ett kall.

**API-informasjon:**

* **Metode:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Returverdi:** posisjonens ticket-nummer (`int`)
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def buy_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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

- Henter gjeldende ASK-pris fra terminalen
- Lager en BUY-markedsordreforespørsel
- Utfører ordren med 10 punkters slippage-toleranse
- Returnerer ticket-nummer ved suksess

**Viktig oppførsel:**

- BUY = gevinst når prisen STIGER
- Bruker ASK-pris (høyere pris)
- Standard slippage: 10 punkter
- Kaster unntak hvis ordren feiler
- Posisjonen åpnes umiddelbart til markedspris

---

## ⚡ Under panseret

```
MT5Sugar.buy_market()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar henter gjeldende tick via Service-laget
2. Sugar bygger OrderSendRequest med TMT5_ORDER_TYPE_BUY
3. Sugar kaller Service.place_order() med forespørselen
4. Service sender videre til Account.order_send()
5. Account sender en gRPC-forespørsel til terminalen
6. Sugar validerer returned_code == 10009 (TRADE_RETCODE_DONE)
7. Returnerer ticket-nummer fra result.order

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Når du bruker den

**Bruk `buy_market()` når:**

- du forventer at prisen går OPP
- du trenger umiddelbar posisjonsutførelse
- du ikke trenger Stop Loss eller Take Profit (enkel inngang)
- du bygger grunnleggende handelsstrategier

**Ikke bruk den når:**

- du trenger SL/TP ved inngang (bruk `buy_market_with_sltp()`)
- du vil gå inn til en bestemt pris (bruk `buy_limit()` eller `buy_stop()`)
- markedet er stengt eller illikvid
- prisen beveger seg for fort (vurder ventende ordre)

---

## 🔗 Eksempler

### Eksempel 1: enkel BUY-posisjon

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Åpne BUY-posisjon med standardvolum (0.01 lot)
    ticket = await sugar.buy_market()
    print(f"Posisjon åpnet: #{ticket}")

# Utdata:
# Posisjon åpnet: #123456789
```

### Eksempel 2: BUY med egne parametere

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Åpne 0.1 lot BUY-posisjon på GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### Eksempel 3: feilhåndtering

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Suksess! Ticket: {ticket}")

        # Hent gjeldende saldo etter handelen
        balance = await sugar.get_balance()
        print(f"Ny saldo: ${balance}")

    except RuntimeError as e:
        print(f"Ordren feilet: {e}")
        # Håndter feil (f.eks. utilstrekkelig margin, markedet er stengt)
```

---

## Vanlige feil

**Feil 1: symbol er ikke angitt**
```python
# FEIL: Ingen standardsymbol er satt
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Kaster ValueError
```

**Løsning:** sett alltid standard, eller send symbol eksplisitt
```python
# Alternativ 1: sett standard
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Alternativ 2: send eksplisitt
ticket = await sugar.buy_market(symbol="EURUSD")
```

**Feil 2: utilstrekkelig margin**
```python
# FEIL: Prøver å åpne en posisjon større enn kontoens margin tillater
try:
    ticket = await sugar.buy_market(volume=10.0)  # For stor
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**Løsning:** sjekk fri margin før handel
```python
free_margin = await sugar.get_free_margin()
# Beregn trygt volum ut fra fri margin
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**Feil 3: markedet er stengt**
```python
# FEIL: Prøver å handle i helgen eller på helligdager
try:
    ticket = await sugar.buy_market()  # Markedet er stengt
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**Løsning:** sjekk markedstidene, eller håndter feilen pent
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Markedet er stengt, prøver igjen senere")
    else:
        raise
```

---

## Tips

**Tips 1: lagre ticket for senere operasjoner**
```python
# Åpne posisjon og lagre ticket
ticket = await sugar.buy_market(volume=0.1)

# Senere: lukk denne bestemte posisjonen
await sugar.close_position(ticket)
```

**Tips 2: bruk magic-nummer for å gruppere handler**
```python
# Strategi 1-handler bruker magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# Strategi 2-handler bruker magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# Lukk bare strategi 1-handler ved å filtrere på magic-nummer
```

**Tips 3: sjekk prisen før du åpner**
```python
# Valider at inngangsprisen er rimelig
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Handle bare hvis spreaden er rimelig
if spread < 0.0005:  # 5 pip for EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spreaden er for bred: {spread}")
```

---

## 📚 Se også

- [sell_market](sell_market.md) — åpne SELL-posisjon til markedspris
- [buy_limit](buy_limit.md) — legg inn ventende BUY LIMIT-ordre
- [buy_stop](buy_stop.md) — legg inn ventende BUY STOP-ordre
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — åpne BUY med SL/TP
- [close_position](../6.%20Position_Management/close_position.md) — lukk posisjon etter ticket
