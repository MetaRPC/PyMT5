# Åpne SELL-posisjon til markedspris (`sell_market`)

> **Sugar-metode:** åpner SELL-posisjon til gjeldende markedspris i ett kall.

**API-informasjon:**

* **Metode:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Returverdi:** posisjonens ticket-nummer (`int`)
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def sell_market(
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

- Henter gjeldende BID-pris fra terminalen
- Lager en SELL-markedsordreforespørsel
- Utfører ordren med 10 punkters slippage-toleranse
- Returnerer ticket-nummer ved suksess

**Viktig oppførsel:**

- SELL = gevinst når prisen FALLER
- Bruker BID-pris (lavere pris)
- Standard slippage: 10 punkter
- Kaster unntak hvis ordren feiler
- Posisjonen åpnes umiddelbart til markedspris

---

## ⚡ Under panseret

```
MT5Sugar.sell_market()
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
2. Sugar bygger OrderSendRequest med TMT5_ORDER_TYPE_SELL
3. Sugar kaller Service.place_order() med forespørselen
4. Service sender videre til Account.order_send()
5. Account sender en gRPC-forespørsel til terminalen
6. Sugar validerer returned_code == 10009 (TRADE_RETCODE_DONE)
7. Returnerer ticket-nummer fra result.order

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Når du bruker den

**Bruk `sell_market()` når:**

- du forventer at prisen går NED
- du trenger umiddelbar posisjonsutførelse
- du ikke trenger Stop Loss eller Take Profit (enkel inngang)
- du bygger grunnleggende handelsstrategier

**Ikke bruk den når:**

- du trenger SL/TP ved inngang (bruk `sell_market_with_sltp()`)
- du vil gå inn til en bestemt pris (bruk `sell_limit()` eller `sell_stop()`)
- markedet er stengt eller illikvid
- prisen beveger seg for fort (vurder ventende ordre)

---

## 🔗 Eksempler

### Eksempel 1: enkel SELL-posisjon

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Åpne SELL-posisjon med standardvolum (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"Posisjon åpnet: #{ticket}")

# Utdata:
# Posisjon åpnet: #123456790
```

### Eksempel 2: SELL med egne parametere

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Åpne 0.1 lot SELL-posisjon på GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### Eksempel 3: hedgingstrategi (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Åpne motsatte posisjoner for å hedge
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Hedge åpnet: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Overvåk og lukk den lønnsomme siden senere
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    except RuntimeError as e:
        print(f"Hedging feilet: {e}")
```

---

## Vanlige feil

**Feil 1: BUY og SELL forveksles**
```python
# FEIL: Tror at SELL betyr «selg for å lukke» en posisjon
# SELL åpner NY posisjon som tjener på at prisen faller
ticket = await sugar.sell_market()  # Åpner ny SELL-posisjon

# For å lukke posisjon, bruk close_position() i stedet
await sugar.close_position(ticket)
```

**Løsning:** husk at SELL = åpne short-posisjon
```python
# Åpne short (SELL)-posisjon
sell_ticket = await sugar.sell_market()  # Gevinst hvis prisen faller

# Lukk den posisjonen
await sugar.close_position(sell_ticket)
```

**Feil 2: ASK brukes mentalt i stedet for BID**
```python
# SELL bruker BID-pris (lavere)
# Hvis gjeldende priser: BID=1.08430, ASK=1.08445
# SELL åpnes på 1.08430 (BID)
# Gevinst hvis prisen faller under 1.08430
```

**Løsning:** husk: SELL bruker BID, BUY bruker ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL åpnes til BID
sell_ticket = await sugar.sell_market()  # Åpnes på 1.08430
```

**Feil 3: feil forventning om gevinstretning**
```python
# FEIL: Forventer gevinst når prisen stiger
ticket = await sugar.sell_market()
# Prisen går fra 1.0843 → 1.0850
# Resultat: TAP (ikke gevinst)

# RIKTIG: Gevinst når prisen faller
ticket = await sugar.sell_market()
# Prisen går fra 1.0843 → 1.0835
# Resultat: GEVINST
```

---

## Tips

**Tips 1: sjekk trenden før SELL**
```python
# Enkel glidende gjennomsnittskryssing for trend
current_price = await sugar.get_bid()

# SELL når prisen er under glidende gjennomsnitt (nedtrend)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**Tips 2: kombiner med posisjonsovervåking**
```python
import asyncio

# Åpne SELL og overvåk gevinst
ticket = await sugar.sell_market(volume=0.1)

# Poll posisjonens gevinst til målet er nådd
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # posisjonen er ikke lenger åpen
    print(f"Gjeldende gevinst: ${pos.profit:.2f}")

    # Lukk hvis gevinstmålet er nådd
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**Tips 3: sjekk spread før SELL**
```python
# Sørg for stram spread før du selger
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pip for EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spreaden er for bred for SELL: {spread}")
```

---

## 📚 Se også

- [buy_market](buy_market.md) — åpne BUY-posisjon til markedspris
- [sell_limit](sell_limit.md) — legg inn ventende SELL LIMIT-ordre
- [sell_stop](sell_stop.md) — legg inn ventende SELL STOP-ordre
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) — åpne SELL med SL/TP
- [close_position](../6.%20Position_Management/close_position.md) — lukk posisjon etter ticket
