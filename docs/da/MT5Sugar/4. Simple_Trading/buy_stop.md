# Placer BUY STOP-ordre (`buy_stop`)

> **Sugar-metode:** Placerer en BUY STOP afventende ordre for at købe over den aktuelle pris (breakout-entry).

**API-information:**

* **Metode:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Returnerer:** Ordre-ticket-nummer (`int`)
* **Lag:** HIGH (MT5Sugar)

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

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Handelssymbol (bruger standard, hvis ikke angivet) |
| `volume` | `float` | Nej | `0.01` | Ordrevolumen i lots |
| `price` | `float` | Ja | `0.0` | Stop-pris (skal være OVER aktuel ASK) |
| `comment` | `str` | Nej | `""` | Ordrekommentar (vises i terminalen) |
| `magic` | `int` | Nej | `0` | Magic number til identifikation af ordren |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `int` | Ordre-ticket-nummer (unik identifikator) |

**Rejser:**

- `ValueError`, hvis symbol ikke er angivet, og ingen standard er sat
- `RuntimeError`, hvis ordreplaceringen mislykkes (returned_code != 10009)

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Opretter en afventende BUY STOP-ordre
- Ordren udløses, når ASK-prisen stiger til det angivne niveau
- Konverteres automatisk til en BUY-position, når den udløses
- Ordren forbliver afventende, indtil den udløses eller annulleres

**Nøgleadfærd:**

- BUY STOP-prisen skal være OVER aktuel ASK
- Bruges til breakout-handel (køb når prisen bryder modstand)
- Udføres til markedspris, når stop-prisen er nået (ikke til den præcise pris)
- Nyttig til trendfølgende strategier

---

## ⚡ Under motorhjelmen

```
MT5Sugar.buy_stop()
    ↓ bygger OrderSendRequest
MT5Service.place_order()
    ↓ kalder
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kaldekæde:**

1. Sugar bygger OrderSendRequest med TMT5_ORDER_TYPE_BUY_STOP
2. Sugar kalder Service.place_order() med anmodningen
3. Service videresender til Account.order_send()
4. Account sender gRPC-anmodningen til terminalen
5. Sugar validerer returned_code == 10009 (TRADE_RETCODE_DONE)
6. Returnerer ordre-ticket fra result.order
7. Ordren forbliver afventende, indtil prisen når stop-niveauet

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Hvornår skal den bruges

**Brug `buy_stop()`, når:**

- Du handler breakouts over modstand
- Du følger en opadgående trend (køb momentum)
- Du kun vil gå ind, hvis prisen bekræfter retningen
- Du implementerer breakout-strategier

**Brug den ikke, når:**

- Du har brug for en øjeblikkelig position (brug `buy_market()`)
- Du vil købe til en lavere pris (brug `buy_limit()`)
- Prisen kan vende, før den når stoppet
- I et sidelæns marked (falske breakouts)

---

## 🔗 Eksempler

### Eksempel 1: Grundlæggende breakout-entry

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

    # Aktuel ASK: 1.0850
    # Modstand ved 1.0870
    # Placer BUY STOP over modstand
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"BUY STOP-ordre placeret: #{ticket}")

# Output:
# BUY STOP-ordre placeret: #123456793
```

### Eksempel 2: Flere breakout-niveauer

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

    # Aktuel pris: 1.0850
    # Vigtige modstandsniveauer
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Placer BUY STOP lidt over hver modstand
        stop_price = resistance + 0.0005  # 5 pips over

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP ved {stop_price}: #{ticket}")

    print(f"Antal breakout-ordrer i alt: {len(tickets)}")
```

### Eksempel 3: Trendfølgning med BUY STOP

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

    # Hent den aktuelle high
    ask = await sugar.get_ask()

    # Placer BUY STOP 20 pips over den aktuelle pris
    # (går kun ind, hvis den opadgående trend fortsætter)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips over

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP ved {stop_price} (bekræfter opadgående trend)")
    print(f"Ordre: #{ticket}")
```

---

## Almindelige faldgruber

**Faldgrube 1: Pris under aktuel ASK**
```python
# FEJL: BUY STOP skal være OVER den aktuelle pris
# Aktuel ASK: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Under den aktuelle pris
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**Løsning:** Sikr at stop-prisen er over aktuel ASK
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (over den aktuelle)
ticket = await sugar.buy_stop(price=stop_price)
```

**Faldgrube 2: Forveksling af BUY STOP med BUY LIMIT**
```python
# BUY LIMIT: Køb UNDER den aktuelle pris (bedre pris)
# BUY STOP: Køb OVER den aktuelle pris (breakout)

# Aktuel pris: 1.0850

# LIMIT: Køb hvis prisen falder til 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: Køb hvis prisen stiger til 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**Faldgrube 3: Falske breakouts**
```python
# Prisen rører stop-niveauet og vender derefter
# Ordren udløses ved 1.0870, derefter falder prisen til 1.0850
# Resultat: Øjeblikkeligt tab

# Stop-ordre placeret ved 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# Prisen spiker til 1.0871 (udløser ordren)
# Prisen falder tilbage til 1.0850 (tab)
```

**Løsning:** Placer stop ud over et betydeligt niveau med en buffer
```python
# Tilføj buffer ud over modstand
resistance = 1.0870
buffer = 0.0005  # 5 pips buffer

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Pro-tips

**Tip 1: Kombiner med Stop Loss**
```python
# Placer BUY STOP med en umiddelbar SL-plan
stop_price = 1.0870
stop_loss = 1.0850  # 20 pips under entry

# Placer ordre
ticket = await sugar.buy_stop(price=stop_price)

# Efter ordren fyldes (bliver en position), tilføj SL
# Overvåg og modificer, når positionen åbner
```

**Tip 2: Brug sammen med dagens high**
```python
# Breakout-strategi: køb over gårsdagens high
yesterday_high = 1.0865

# Placer BUY STOP 5 pips over
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 Se også

- [sell_stop](sell_stop.md) - Placer SELL STOP afventende ordre
- [buy_limit](buy_limit.md) - Placer BUY LIMIT afventende ordre
- [buy_market](buy_market.md) - Åbn BUY-position øjeblikkeligt
