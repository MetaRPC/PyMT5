# Legg inn BUY STOP-ordre (`buy_stop`)

> **Sugar-metode:** legger inn ventende BUY STOP-ordre for å kjøpe over gjeldende pris (inngang ved utbrudd).

**API-informasjon:**

* **Metode:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Returverdi:** ordrens ticket-nummer (`int`)
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def buy_stop(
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
| `price` | `float` | Ja | `0.0` | Stop-pris (må være OVER gjeldende ASK) |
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

- Lager en ventende BUY STOP-ordre
- Ordren utløses når ASK-prisen stiger til det angitte nivået
- Konverteres automatisk til BUY-posisjon når den utløses
- Ordren forblir ventende til den utløses eller kanselleres

**Viktig oppførsel:**

- BUY STOP-prisen må være OVER gjeldende ASK
- Brukes til utbruddshandel (kjøp når prisen bryter motstand)
- Utføres til markedspris når stop-prisen er nådd (ikke til nøyaktig pris)
- Nyttig for trendfølgingsstrategier

---

## ⚡ Under panseret

```
MT5Sugar.buy_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar bygger OrderSendRequest med TMT5_ORDER_TYPE_BUY_STOP
2. Sugar kaller Service.place_order() med forespørselen
3. Service sender videre til Account.order_send()
4. Account sender en gRPC-forespørsel til terminalen
5. Sugar validerer returned_code == 10009 (TRADE_RETCODE_DONE)
6. Returnerer ordre-ticket fra result.order
7. Ordren forblir ventende til prisen når stop-nivået

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Når du bruker den

**Bruk `buy_stop()` når:**

- du handler utbrudd over motstand
- du følger en oppadgående trend (kjøp momentum)
- du vil gå inn bare hvis prisen bekrefter retningen
- du implementerer utbruddsstrategier

**Ikke bruk den når:**

- du trenger umiddelbar posisjon (bruk `buy_market()`)
- du vil kjøpe til lavere pris (bruk `buy_limit()`)
- prisen kan snu før den når stop
- markedet går sidelengs (falske utbrudd)

---

## 🔗 Eksempler

### Eksempel 1: enkel utbruddsinngang

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Gjeldende ASK: 1.0850
    # Motstand på 1.0870
    # Legg inn BUY STOP over motstanden
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"BUY STOP-ordre lagt inn: #{ticket}")

# Utdata:
# BUY STOP-ordre lagt inn: #123456793
```

### Eksempel 2: flere utbruddsnivåer

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Gjeldende pris: 1.0850
    # Viktige motstandsnivåer
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Legg inn BUY STOP litt over hver motstand
        stop_price = resistance + 0.0005  # 5 pip over

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP på {stop_price}: #{ticket}")

    print(f"Totalt antall utbruddsordre: {len(tickets)}")
```

### Eksempel 3: trendfølging med BUY STOP

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Hent gjeldende høy
    ask = await sugar.get_ask()

    # Legg inn BUY STOP 20 pip over gjeldende pris
    # (går bare inn hvis opptrenden fortsetter)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pip over

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP på {stop_price} (bekrefter opptrend)")
    print(f"Ordre: #{ticket}")
```

---

## Vanlige feil

**Feil 1: pris under gjeldende ASK**
```python
# FEIL: BUY STOP må være OVER gjeldende pris
# Gjeldende ASK: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Under gjeldende pris
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**Løsning:** sørg for at stop-prisen er over gjeldende ASK
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (over gjeldende)
ticket = await sugar.buy_stop(price=stop_price)
```

**Feil 2: BUY STOP forveksles med BUY LIMIT**
```python
# BUY LIMIT: Kjøp UNDER gjeldende pris (bedre pris)
# BUY STOP: Kjøp OVER gjeldende pris (utbrudd)

# Gjeldende pris: 1.0850

# LIMIT: Kjøp hvis prisen faller til 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: Kjøp hvis prisen stiger til 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**Feil 3: falske utbrudd**
```python
# Prisen berører stop-nivået og snur deretter
# Ordren utløses på 1.0870, deretter faller prisen til 1.0850
# Resultat: umiddelbart tap

# Stop-ordre lagt inn på 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# Prisen hopper til 1.0871 (utløser ordren)
# Prisen faller tilbake til 1.0850 (tap)
```

**Løsning:** legg stop forbi et viktig nivå med buffer
```python
# Legg til buffer forbi motstanden
resistance = 1.0870
buffer = 0.0005  # 5 pip buffer

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Tips

**Tips 1: kombiner med Stop Loss**
```python
# Legg inn BUY STOP med umiddelbar SL-plan
stop_price = 1.0870
stop_loss = 1.0850  # 20 pip under inngang

# Legg inn ordre
ticket = await sugar.buy_stop(price=stop_price)

# Når ordren fylles (blir posisjon), legg til SL
# Overvåk og endre når posisjonen åpnes
```

**Tips 2: bruk med dags-høy**
```python
# Utbruddsstrategi: kjøp over gårsdagens høy
yesterday_high = 1.0865

# Legg inn BUY STOP 5 pip over
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 Se også

- [sell_stop](sell_stop.md) — legg inn ventende SELL STOP-ordre
- [buy_limit](buy_limit.md) — legg inn ventende BUY LIMIT-ordre
- [buy_market](buy_market.md) — åpne BUY-posisjon umiddelbart
