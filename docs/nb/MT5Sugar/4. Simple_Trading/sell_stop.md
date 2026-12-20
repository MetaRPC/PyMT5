# Legg inn SELL STOP-ordre (`sell_stop`)

> **Sugar-metode:** legger inn ventende SELL STOP-ordre for å selge under gjeldende pris (inngang ved brudd nedover).

**API-informasjon:**

* **Metode:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Returverdi:** ordrens ticket-nummer (`int`)
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def sell_stop(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `symbol` | `Optional[str]` | Nei | `None` | Handelssymbol (bruker standard hvis ikke angitt) |
| `volume` | `float` | Nei | `0.01` | Ordrevolum i lot |
| `price` | `float` | Ja | `0.0` | Stop-pris (må være UNDER gjeldende BID) |
| `comment` | `str` | Nei | `""` | Ordrekommentar (synlig i terminalen) |
| `magic` | `int` | Nei | `0` | Magic-nummer for å identifisere ordren |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `int` | Ordrens ticket-nummer (unik identifikator) |

**Kaster:**

- `ValueError` hvis symbol ikke er angitt og ingen standard er satt
- `RuntimeError` hvis innlegging av ordre feiler (returned_code != 10009)

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Lager en ventende SELL STOP-ordre
- Ordren utløses når BID-prisen faller til det angitte nivået
- Konverteres automatisk til SELL-posisjon når den utløses
- Ordren forblir ventende til den utløses eller kanselleres

**Viktig oppførsel:**

- SELL STOP-prisen må være UNDER gjeldende BID
- Brukes til handel ved brudd nedover (selg når prisen bryter støtte)
- Utføres til markedspris når stop-prisen er nådd (ikke til nøyaktig pris)
- Nyttig for trendfølging og strategier ved støttebrudd

---

## ⚡ Under panseret

```
MT5Sugar.sell_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar bygger OrderSendRequest med TMT5_ORDER_TYPE_SELL_STOP
2. Sugar kaller Service.place_order() med forespørselen
3. Service sender videre til Account.order_send()
4. Account sender en gRPC-forespørsel til terminalen
5. Sugar validerer returned_code == 10009 (TRADE_RETCODE_DONE)
6. Returnerer ordre-ticket fra result.order
7. Ordren forblir ventende til prisen når stop-nivået

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Når du bruker den

**Bruk `sell_stop()` når:**

- du handler brudd under støtte
- du følger en nedadgående trend (selg momentum)
- du vil gå inn bare hvis prisen bekrefter retningen
- du implementerer strategier ved brudd nedover

**Ikke bruk den når:**

- du trenger umiddelbar posisjon (bruk `sell_market()`)
- du vil selge til høyere pris (bruk `sell_limit()`)
- prisen kan snu før den når stop
- markedet går sidelengs (falske brudd nedover)

---

## 🔗 Eksempler

### Eksempel 1: enkel inngang ved brudd nedover

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Gjeldende BID: 1.0850
    # Støtte på 1.0830
    # Legg inn SELL STOP under støtten
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"SELL STOP-ordre lagt inn: #{ticket}")

# Utdata:
# SELL STOP-ordre lagt inn: #123456794
```

### Eksempel 2: flere støttenivåer

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Gjeldende pris: 1.0850
    # Viktige støttenivåer
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Legg inn SELL STOP litt under hver støtte
        stop_price = support - 0.0005  # 5 pip under

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP på {stop_price}: #{ticket}")

    print(f"Totalt antall ordre ved brudd nedover: {len(tickets)}")
```

### Eksempel 3: trendfølging med SELL STOP

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Hent gjeldende lav
    bid = await sugar.get_bid()

    # Legg inn SELL STOP 20 pip under gjeldende pris
    # (går bare inn hvis nedtrenden fortsetter)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pip under

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP på {stop_price} (bekrefter nedtrend)")
    print(f"Ordre: #{ticket}")
```

---

## Vanlige feil

**Feil 1: pris over gjeldende BID**
```python
# FEIL: SELL STOP må være UNDER gjeldende pris
# Gjeldende BID: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Over gjeldende pris
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**Løsning:** sørg for at stop-prisen er under gjeldende BID
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (under gjeldende)
ticket = await sugar.sell_stop(price=stop_price)
```

**Feil 2: SELL STOP forveksles med SELL LIMIT**
```python
# SELL LIMIT: Selg OVER gjeldende pris (bedre pris)
# SELL STOP: Selg UNDER gjeldende pris (brudd nedover)

# Gjeldende pris: 1.0850

# LIMIT: Selg hvis prisen stiger til 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: Selg hvis prisen faller til 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**Feil 3: falske brudd nedover**
```python
# Prisen berører stop-nivået og snur deretter
# Ordren utløses på 1.0830, deretter stiger prisen til 1.0850
# Resultat: umiddelbart tap

# Stop-ordre lagt inn på 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# Prisen hopper til 1.0829 (utløser ordren)
# Prisen stiger tilbake til 1.0850 (tap)
```

**Løsning:** legg stop forbi et viktig nivå med buffer
```python
# Legg til buffer forbi støtten
support = 1.0830
buffer = 0.0005  # 5 pip buffer

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Tips

**Tips 1: bruk med dags-lav**
```python
# Strategi ved brudd nedover: selg under gårsdagens lav
yesterday_low = 1.0835

# Legg inn SELL STOP 5 pip under
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**Tips 2: kombiner med flere tidsrammer**
```python
# Legg inn SELL STOP under støtte på flere tidsrammer
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# Bruk den sterkeste (laveste) støtten
main_support = min(h4_support, h1_support, m15_support)

# Legg inn under den sterkeste støtten
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 Se også

- [buy_stop](buy_stop.md) — legg inn ventende BUY STOP-ordre
- [sell_limit](sell_limit.md) — legg inn ventende SELL LIMIT-ordre
- [sell_market](sell_market.md) — åpne SELL-posisjon umiddelbart
