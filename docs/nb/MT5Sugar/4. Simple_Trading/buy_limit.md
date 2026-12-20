# Legg inn BUY LIMIT-ordre (`buy_limit`)

> **Sugar-metode:** legger inn ventende BUY LIMIT-ordre for å kjøpe under gjeldende pris.

**API-informasjon:**

* **Metode:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Returverdi:** ordrens ticket-nummer (`int`)
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def buy_limit(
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
| `price` | `float` | Ja | `0.0` | Limit-pris (må være UNDER gjeldende ASK) |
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

- Lager en ventende BUY LIMIT-ordre
- Ordren utløses når ASK-prisen faller til det angitte nivået
- Konverteres automatisk til BUY-posisjon når den utløses
- Ordren forblir ventende til den utløses eller kanselleres

**Viktig oppførsel:**

- BUY LIMIT-prisen må være UNDER gjeldende ASK
- Ordren utføres bare til angitt pris eller bedre
- Brukes for å kjøpe til lavere pris (kjøp på dip)
- Bruker ikke slippage (limit-ordre fylles til nøyaktig pris)

---

## ⚡ Under panseret

```
MT5Sugar.buy_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar bygger OrderSendRequest med TMT5_ORDER_TYPE_BUY_LIMIT
2. Sugar kaller Service.place_order() med forespørselen
3. Service sender videre til Account.order_send()
4. Account sender en gRPC-forespørsel til terminalen
5. Sugar validerer returned_code == 10009 (TRADE_RETCODE_DONE)
6. Returnerer ordre-ticket fra result.order
7. Ordren forblir ventende i terminalen til prisen er nådd

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Når du bruker den

**Bruk `buy_limit()` når:**

- du vil kjøpe til lavere pris (vent på tilbaketrekk)
- du planlegger inngang før prisen når nivået
- du vil unngå å betale spread ved umiddelbar utførelse
- du implementerer en «kjøp på dip»-strategi

**Ikke bruk den når:**

- du trenger umiddelbar posisjon (bruk `buy_market()`)
- du vil kjøpe over gjeldende pris (bruk `buy_stop()`)
- prisen kanskje aldri når limit-nivået (vurder markedsordre)

---

## 🔗 Eksempler

### Eksempel 1: enkel Buy Limit-ordre

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Gjeldende ASK: 1.0850
    # Legg inn BUY LIMIT på 1.0840 (under gjeldende pris)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"BUY LIMIT-ordre lagt inn: #{ticket}")

# Utdata:
# BUY LIMIT-ordre lagt inn: #123456791
```

### Eksempel 2: flere limit-ordre (grid-handel)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Gjeldende pris: 1.0850
    # Legg inn BUY LIMIT-ordre på flere nivåer
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"Ordre #{ticket} på {price}")

    print(f"Totalt antall ordre lagt inn: {len(tickets)}")
```

### Eksempel 3: betinget limit-ordre

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Hent gjeldende pris
    ask = await sugar.get_ask()

    # Legg inn limit 20 pip under gjeldende pris
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pip under

    # Sørg for at prisen er rimelig
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"BUY LIMIT satt på {limit_price}")
    else:
        print("Ugyldig limit-pris beregnet")
```

---

## Vanlige feil

**Feil 1: pris over gjeldende ASK**
```python
# FEIL: BUY LIMIT må være UNDER gjeldende pris
# Gjeldende ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Over gjeldende pris
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**Løsning:** sørg for at limit-prisen er under gjeldende ASK
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (under gjeldende)
ticket = await sugar.buy_limit(price=limit_price)
```

**Feil 2: feil prisformat**
```python
# FEIL: Bruker pip i stedet for pris
ticket = await sugar.buy_limit(price=20)  # FEIL: 20 er ikke en pris
```

**Løsning:** bruk faktisk pris, ikke pip
```python
# Hent gjeldende pris først
ask = await sugar.get_ask()  # 1.0850

# Beregn målpris
target = ask - 0.0020  # 20 pip under for EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## Tips

**Tips 1: bruk symbol-digits for prispresisjon**
```python
# Sørg for at prisen har riktig antall desimaler
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# Avrund limit-prisen til symbol-digits
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**Tips 2: overvåk ventende ordre**
```python
# Legg inn limit-ordre
ticket = await sugar.buy_limit(price=1.0840)

# Sjekk om ordren fortsatt er ventende eller fylt
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Ordre {ticket} er fortsatt ventende")
        break
else:
    print(f"Ordre {ticket} er fylt (ble posisjon)")
```

**Tips 3: kombiner med Stop Loss**
```python
# Legg inn limit-ordre, og endre med SL når den er fylt
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Vent til ordren fylles (blir posisjon)
# Legg deretter til stop loss
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 pip SL
    )
except ValueError:
    print("Ordren er ikke fylt ennå")
```

---

## 📚 Se også

- [sell_limit](sell_limit.md) — legg inn ventende SELL LIMIT-ordre
- [buy_stop](buy_stop.md) — legg inn ventende BUY STOP-ordre
- [buy_market](buy_market.md) — åpne BUY-posisjon umiddelbart
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) — BUY LIMIT med SL/TP
