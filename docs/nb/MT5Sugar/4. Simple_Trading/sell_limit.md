# Legg inn SELL LIMIT-ordre (`sell_limit`)

> **Sugar-metode:** legger inn ventende SELL LIMIT-ordre for å selge over gjeldende pris.

**API-informasjon:**

* **Metode:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Returverdi:** ordrens ticket-nummer (`int`)
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def sell_limit(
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
| `price` | `float` | Ja | `0.0` | Limit-pris (må være OVER gjeldende BID) |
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

- Lager en ventende SELL LIMIT-ordre
- Ordren utløses når BID-prisen stiger til det angitte nivået
- Konverteres automatisk til SELL-posisjon når den utløses
- Ordren forblir ventende til den utløses eller kanselleres

**Viktig oppførsel:**

- SELL LIMIT-prisen må være OVER gjeldende BID
- Ordren utføres bare til angitt pris eller bedre
- Brukes for å selge til høyere pris (selg på rally)
- Bruker ikke slippage (limit-ordre fylles til nøyaktig pris)

---

## ⚡ Under panseret

```
MT5Sugar.sell_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar bygger OrderSendRequest med TMT5_ORDER_TYPE_SELL_LIMIT
2. Sugar kaller Service.place_order() med forespørselen
3. Service sender videre til Account.order_send()
4. Account sender en gRPC-forespørsel til terminalen
5. Sugar validerer returned_code == 10009 (TRADE_RETCODE_DONE)
6. Returnerer ordre-ticket fra result.order
7. Ordren forblir ventende i terminalen til prisen er nådd

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Når du bruker den

**Bruk `sell_limit()` når:**

- du vil selge til høyere pris (vent på rally)
- du planlegger inngang før prisen når nivået
- du forventer at prisen stiger og deretter faller (selg på toppen)
- du implementerer en «selg på rally»-strategi

**Ikke bruk den når:**

- du trenger umiddelbar posisjon (bruk `sell_market()`)
- du vil selge under gjeldende pris (bruk `sell_stop()`)
- prisen kanskje aldri når limit-nivået (vurder markedsordre)

---

## 🔗 Eksempler

### Eksempel 1: enkel Sell Limit-ordre

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Gjeldende BID: 1.0850
    # Legg inn SELL LIMIT på 1.0860 (over gjeldende pris)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"SELL LIMIT-ordre lagt inn: #{ticket}")

# Utdata:
# SELL LIMIT-ordre lagt inn: #123456792
```

### Eksempel 2: Take Profit-mål

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Åpne BUY-posisjon først
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"BUY-posisjon: #{buy_ticket}")

    # Sett SELL LIMIT-ordre som gevinstmål
    # Gjeldende pris: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Take profit 30 pip: 0.1 lot
        (0.1, bid + 0.0050),  # Take profit 50 pip: 0.1 lot
        (0.1, bid + 0.0100)   # Take profit 100 pip: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"Gevinstmål #{ticket} på {price}")
```

### Eksempel 3: salg ved motstandsnivå

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Kjent motstandsnivå
    resistance = 1.0900

    # Gjeldende pris
    bid = await sugar.get_bid()

    # Legg bare inn ordre hvis under motstand
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT ved motstand {resistance}: #{ticket}")

        # Avstand til motstand
        pips_away = (resistance - bid) / 0.0001
        print(f"Motstanden er {pips_away:.1f} pip unna")
    else:
        print("Allerede over motstandsnivået")
```

---

## Vanlige feil

**Feil 1: pris under gjeldende BID**
```python
# FEIL: SELL LIMIT må være OVER gjeldende pris
# Gjeldende BID: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Under gjeldende pris
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**Løsning:** sørg for at limit-prisen er over gjeldende BID
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (over gjeldende)
ticket = await sugar.sell_limit(price=limit_price)
```

**Feil 2: forveksles med lukking av BUY**
```python
# FEIL: Tror at SELL LIMIT lukker en BUY-posisjon
buy_ticket = await sugar.buy_market()

# Dette lukker IKKE BUY-posisjonen
# Det lager en NY ventende SELL LIMIT-ordre
sell_ticket = await sugar.sell_limit(price=1.0870)

# For å lukke BUY-posisjon, bruk:
await sugar.close_position(buy_ticket)
```

**Feil 3: for langt fra gjeldende pris**
```python
# Ordren fylles kanskje aldri hvis prisen er for langt unna
bid = await sugar.get_bid()  # 1.0850

# Legger inn 500 pip over (nås kanskje aldri)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# Ordren blir liggende ventende på ubestemt tid
```

**Løsning:** bruk realistiske prismål
```python
bid = await sugar.get_bid()

# Rimelig mål: 20–50 pip over
realistic_target = bid + 0.0030  # 30 pip
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Tips

**Tips 1: grid-salgsstrategi**
```python
# Legg inn flere SELL LIMIT-ordre over gjeldende pris
bid = await sugar.get_bid()

# Lag grid hver 10. pip
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pip
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Grid-nivå {i}: {price}")
```

**Tips 2: kombiner med støtte/motstand**
```python
# Teknisk analyse: legg inn ordre ved motstand
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# Legg inn SELL LIMIT ved nærmeste motstand over
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"Ordre lagt inn ved motstand: {level}")
        break
```

---

## 📚 Se også

- [buy_limit](buy_limit.md) — legg inn ventende BUY LIMIT-ordre
- [sell_stop](sell_stop.md) — legg inn ventende SELL STOP-ordre
- [sell_market](sell_market.md) — åpne SELL-posisjon umiddelbart
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) — SELL LIMIT med SL/TP
