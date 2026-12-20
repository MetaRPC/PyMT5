# Placer SELL STOP-ordre (`sell_stop`)

> **Sugar-metode:** Placerer en SELL STOP afventende ordre for at sælge under den aktuelle pris (breakdown-entry).

**API-information:**

* **Metode:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Returnerer:** Ordre-ticket-nummer (`int`)
* **Lag:** HIGH (MT5Sugar)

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

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Handelssymbol (bruger standard, hvis ikke angivet) |
| `volume` | `float` | Nej | `0.01` | Ordrevolumen i lots |
| `price` | `float` | Ja | `0.0` | Stop-pris (skal være UNDER aktuel BID) |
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

- Opretter en afventende SELL STOP-ordre
- Ordren udløses, når BID-prisen falder til det angivne niveau
- Konverteres automatisk til en SELL-position, når den udløses
- Ordren forbliver afventende, indtil den udløses eller annulleres

**Nøgleadfærd:**

- SELL STOP-prisen skal være UNDER aktuel BID
- Bruges til breakdown-handel (sælg når prisen bryder support)
- Udføres til markedspris, når stop-prisen er nået (ikke til den præcise pris)
- Nyttig til trendfølgende strategier og support-breakdown-strategier

---

## ⚡ Under motorhjelmen

```
MT5Sugar.sell_stop()
    ↓ bygger OrderSendRequest
MT5Service.place_order()
    ↓ kalder
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kaldekæde:**

1. Sugar bygger OrderSendRequest med TMT5_ORDER_TYPE_SELL_STOP
2. Sugar kalder Service.place_order() med anmodningen
3. Service videresender til Account.order_send()
4. Account sender gRPC-anmodningen til terminalen
5. Sugar validerer returned_code == 10009 (TRADE_RETCODE_DONE)
6. Returnerer ordre-ticket fra result.order
7. Ordren forbliver afventende, indtil prisen når stop-niveauet

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Hvornår skal den bruges

**Brug `sell_stop()`, når:**

- Du handler breakdowns under support
- Du følger en nedadgående trend (sælg momentum)
- Du kun vil gå ind, hvis prisen bekræfter retningen
- Du implementerer breakdown-strategier

**Brug den ikke, når:**

- Du har brug for en øjeblikkelig position (brug `sell_market()`)
- Du vil sælge til en højere pris (brug `sell_limit()`)
- Prisen kan vende, før den når stoppet
- I et sidelæns marked (falske breakdowns)

---

## 🔗 Eksempler

### Eksempel 1: Grundlæggende breakdown-entry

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

    # Aktuel BID: 1.0850
    # Support ved 1.0830
    # Placer SELL STOP under support
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"SELL STOP-ordre placeret: #{ticket}")

# Output:
# SELL STOP-ordre placeret: #123456794
```

### Eksempel 2: Flere supportniveauer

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

    # Aktuel pris: 1.0850
    # Vigtige supportniveauer
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Placer SELL STOP lidt under hver support
        stop_price = support - 0.0005  # 5 pips under

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP ved {stop_price}: #{ticket}")

    print(f"Antal breakdown-ordrer i alt: {len(tickets)}")
```

### Eksempel 3: Trendfølgning med SELL STOP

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

    # Hent den aktuelle low
    bid = await sugar.get_bid()

    # Placer SELL STOP 20 pips under den aktuelle pris
    # (går kun ind, hvis den nedadgående trend fortsætter)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips under

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP ved {stop_price} (bekræfter nedadgående trend)")
    print(f"Ordre: #{ticket}")
```

---

## Almindelige faldgruber

**Faldgrube 1: Pris over aktuel BID**
```python
# FEJL: SELL STOP skal være UNDER den aktuelle pris
# Aktuel BID: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Over den aktuelle pris
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**Løsning:** Sikr at stop-prisen er under aktuel BID
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (under den aktuelle)
ticket = await sugar.sell_stop(price=stop_price)
```

**Faldgrube 2: Forveksling af SELL STOP med SELL LIMIT**
```python
# SELL LIMIT: Sælg OVER den aktuelle pris (bedre pris)
# SELL STOP: Sælg UNDER den aktuelle pris (breakdown)

# Aktuel pris: 1.0850

# LIMIT: Sælg hvis prisen stiger til 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: Sælg hvis prisen falder til 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**Faldgrube 3: Falske breakdowns**
```python
# Prisen rører stop-niveauet og vender derefter
# Ordren udløses ved 1.0830, derefter stiger prisen til 1.0850
# Resultat: Øjeblikkeligt tab

# Stop-ordre placeret ved 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# Prisen spiker til 1.0829 (udløser ordren)
# Prisen stiger tilbage til 1.0850 (tab)
```

**Løsning:** Placer stop ud over et betydeligt niveau med en buffer
```python
# Tilføj buffer ud over support
support = 1.0830
buffer = 0.0005  # 5 pips buffer

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Pro-tips

**Tip 1: Brug sammen med dagens low**
```python
# Breakdown-strategi: sælg under gårsdagens low
yesterday_low = 1.0835

# Placer SELL STOP 5 pips under
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**Tip 2: Kombiner med flere tidsrammer**
```python
# Placer SELL STOP under support på flere tidsrammer
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# Brug den stærkeste (laveste) support
main_support = min(h4_support, h1_support, m15_support)

# Placer under den stærkeste support
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 Se også

- [buy_stop](buy_stop.md) - Placer BUY STOP afventende ordre
- [sell_limit](sell_limit.md) - Placer SELL LIMIT afventende ordre
- [sell_market](sell_market.md) - Åbn SELL-position øjeblikkeligt
