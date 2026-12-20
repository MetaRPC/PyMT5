# Placer BUY LIMIT-ordre (`buy_limit`)

> **Sugar-metode:** Placerer en BUY LIMIT afventende ordre for at købe under den aktuelle pris.

**API-information:**

* **Metode:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Returnerer:** Ordre-ticket-nummer (`int`)
* **Lag:** HIGH (MT5Sugar)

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

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Handelssymbol (bruger standard, hvis ikke angivet) |
| `volume` | `float` | Nej | `0.01` | Ordrevolumen i lots |
| `price` | `float` | Ja | `0.0` | Limit-pris (skal være UNDER aktuel ASK) |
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

- Opretter en afventende BUY LIMIT-ordre
- Ordren udløses, når ASK-prisen falder til det angivne niveau
- Konverteres automatisk til en BUY-position, når den udløses
- Ordren forbliver afventende, indtil den udløses eller annulleres

**Nøgleadfærd:**

- BUY LIMIT-prisen skal være UNDER aktuel ASK
- Ordren udføres kun til den angivne pris eller bedre
- Bruges til at købe til en lavere pris (buy the dip)
- Bruger ikke slippage (limit-ordren fyldes til den præcise pris)

---

## ⚡ Under motorhjelmen

```
MT5Sugar.buy_limit()
    ↓ bygger OrderSendRequest
MT5Service.place_order()
    ↓ kalder
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kaldekæde:**

1. Sugar bygger OrderSendRequest med TMT5_ORDER_TYPE_BUY_LIMIT
2. Sugar kalder Service.place_order() med anmodningen
3. Service videresender til Account.order_send()
4. Account sender gRPC-anmodningen til terminalen
5. Sugar validerer returned_code == 10009 (TRADE_RETCODE_DONE)
6. Returnerer ordre-ticket fra result.order
7. Ordren forbliver afventende i terminalen, indtil prisen nås

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Hvornår skal den bruges

**Brug `buy_limit()`, når:**

- Du vil købe til en lavere pris (vent på en pullback)
- Du planlægger din entry, før prisen når niveauet
- Du vil undgå at betale spread ved øjeblikkelig udførelse
- Du implementerer en buy the dip-strategi

**Brug den ikke, når:**

- Du har brug for en øjeblikkelig position (brug `buy_market()`)
- Du vil købe over den aktuelle pris (brug `buy_stop()`)
- Prisen måske aldrig når limit-niveauet (overvej en markedsordre)

---

## 🔗 Eksempler

### Eksempel 1: Grundlæggende buy limit-ordre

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

    # Aktuel ASK: 1.0850
    # Placer BUY LIMIT ved 1.0840 (under den aktuelle pris)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"BUY LIMIT-ordre placeret: #{ticket}")

# Output:
# BUY LIMIT-ordre placeret: #123456791
```

### Eksempel 2: Flere limit-ordrer (grid-trading)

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

    # Aktuel pris: 1.0850
    # Placer BUY LIMIT-ordrer på flere niveauer
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"Ordre #{ticket} ved {price}")

    print(f"Antal placerede ordrer i alt: {len(tickets)}")
```

### Eksempel 3: Betinget limit-ordre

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

    # Hent den aktuelle pris
    ask = await sugar.get_ask()

    # Placer limit 20 pips under den aktuelle pris
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips under

    # Sikr at prisen er fornuftig
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"BUY LIMIT sat ved {limit_price}")
    else:
        print("Ugyldig limit-pris beregnet")
```

---

## Almindelige faldgruber

**Faldgrube 1: Pris over aktuel ASK**
```python
# FEJL: BUY LIMIT skal være UNDER den aktuelle pris
# Aktuel ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Over den aktuelle pris
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**Løsning:** Sikr at limit-prisen er under aktuel ASK
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (under den aktuelle)
ticket = await sugar.buy_limit(price=limit_price)
```

**Faldgrube 2: Forkert prisformat**
```python
# FEJL: Brug af pips i stedet for pris
ticket = await sugar.buy_limit(price=20)  # FORKERT: 20 er ikke en pris
```

**Løsning:** Brug den faktiske pris, ikke pips
```python
# Hent den aktuelle pris først
ask = await sugar.get_ask()  # 1.0850

# Beregn målprisen
target = ask - 0.0020  # 20 pips under for EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## Pro-tips

**Tip 1: Brug symbolets digits til prispræcision**
```python
# Sikr at prisen har det korrekte antal decimaler
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# Afrund limit-prisen til symbolets digits
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**Tip 2: Overvåg afventende ordrer**
```python
# Placer limit-ordre
ticket = await sugar.buy_limit(price=1.0840)

# Tjek om ordren stadig er afventende eller fyldt
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Ordre {ticket} stadig afventende")
        break
else:
    print(f"Ordre {ticket} fyldt (blev en position)")
```

**Tip 3: Kombiner med Stop Loss**
```python
# Placer limit-ordre, og modificer derefter med SL, når den er fyldt
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Vent på at ordren fyldes (bliver en position)
# Tilføj derefter stop loss
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 pips SL
    )
except ValueError:
    print("Ordren er endnu ikke fyldt")
```

---

## 📚 Se også

- [sell_limit](sell_limit.md) - Placer SELL LIMIT afventende ordre
- [buy_stop](buy_stop.md) - Placer BUY STOP afventende ordre
- [buy_market](buy_market.md) - Åbn BUY-position øjeblikkeligt
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - BUY LIMIT med SL/TP
