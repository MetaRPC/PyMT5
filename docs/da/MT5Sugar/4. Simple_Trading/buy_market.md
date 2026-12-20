# Åbn BUY-position til markedspris (`buy_market`)

> **Sugar-metode:** Åbner en BUY-position til den aktuelle markedspris i ét kald.

**API-information:**

* **Metode:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Returnerer:** Position-ticket-nummer (`int`)
* **Lag:** HIGH (MT5Sugar)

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

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Handelssymbol (bruger standard, hvis ikke angivet) |
| `volume` | `float` | Nej | `0.01` | Positionsvolumen i lots |
| `comment` | `str` | Nej | `""` | Ordrekommentar (vises i terminalen) |
| `magic` | `int` | Nej | `0` | Magic number til identifikation af ordren |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `int` | Position-ticket-nummer (unik identifikator) |

**Rejser:**

- `ValueError`, hvis symbol ikke er angivet, og ingen standard er sat
- `RuntimeError`, hvis ordreudførelsen mislykkes (returned_code != 10009)

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Henter den aktuelle ASK-pris fra terminalen
- Opretter en BUY-markedsordreanmodning
- Udfører ordren med 10 points slippage-tolerance
- Returnerer ticket-nummeret ved succes

**Nøgleadfærd:**

- BUY = profit, når prisen STIGER
- Bruger ASK-pris (den højere pris)
- Standard-slippage: 10 points
- Rejser en exception, hvis ordren mislykkes
- Positionen åbnes øjeblikkeligt til markedspris

---

## ⚡ Under motorhjelmen

```
MT5Sugar.buy_market()
    ↓ henter pris
MT5Service.get_symbol_tick()
    ↓ bygger OrderSendRequest
MT5Service.place_order()
    ↓ kalder
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kaldekæde:**

1. Sugar henter den aktuelle tick via Service-laget
2. Sugar bygger OrderSendRequest med TMT5_ORDER_TYPE_BUY
3. Sugar kalder Service.place_order() med anmodningen
4. Service videresender til Account.order_send()
5. Account sender gRPC-anmodningen til terminalen
6. Sugar validerer returned_code == 10009 (TRADE_RETCODE_DONE)
7. Returnerer ticket-nummeret fra result.order

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Hvornår skal den bruges

**Brug `buy_market()`, når:**

- Du forventer, at prisen går OP
- Du har brug for øjeblikkelig positionsudførelse
- Du ikke behøver Stop Loss eller Take Profit (simpel entry)
- Du bygger grundlæggende handelsstrategier

**Brug den ikke, når:**

- Du har brug for SL/TP ved entry (brug `buy_market_with_sltp()`)
- Du vil gå ind til en bestemt pris (brug `buy_limit()` eller `buy_stop()`)
- Markedet er lukket eller illikvidt
- Prisen bevæger sig for hurtigt (overvej afventende ordrer)

---

## 🔗 Eksempler

### Eksempel 1: Grundlæggende BUY-position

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

    # Åbn BUY-position med standardvolumen (0.01 lot)
    ticket = await sugar.buy_market()
    print(f"Position åbnet: #{ticket}")

# Output:
# Position åbnet: #123456789
```

### Eksempel 2: BUY med tilpassede parametre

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

    # Åbn 0.1 lot BUY-position på GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### Eksempel 3: Fejlhåndtering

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
        print(f"Succes! Ticket: {ticket}")

        # Hent aktuel saldo efter handlen
        balance = await sugar.get_balance()
        print(f"Ny saldo: ${balance}")

    except RuntimeError as e:
        print(f"Ordren mislykkedes: {e}")
        # Håndter fejl (f.eks. utilstrækkelig margin, lukket marked)
```

---

## Almindelige faldgruber

**Faldgrube 1: Intet symbol angivet**
```python
# FEJL: Ingen standardsymbol sat
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Rejser ValueError
```

**Løsning:** Sæt altid en standard, eller angiv symbol eksplicit
```python
# Mulighed 1: Sæt en standard
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Mulighed 2: Angiv eksplicit
ticket = await sugar.buy_market(symbol="EURUSD")
```

**Faldgrube 2: Utilstrækkelig margin**
```python
# FEJL: Forsøg på at åbne en position større, end kontoens margin tillader
try:
    ticket = await sugar.buy_market(volume=10.0)  # For stor
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**Løsning:** Tjek fri margin før handel
```python
free_margin = await sugar.get_free_margin()
# Beregn sikker volumen baseret på fri margin
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**Faldgrube 3: Lukket marked**
```python
# FEJL: Forsøg på at handle i weekenden eller på helligdage
try:
    ticket = await sugar.buy_market()  # Marked lukket
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**Løsning:** Tjek åbningstider, eller håndter det elegant
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Marked lukket, prøver igen senere")
    else:
        raise
```

---

## Pro-tips

**Tip 1: Gem ticket til senere operationer**
```python
# Åbn position og gem ticket
ticket = await sugar.buy_market(volume=0.1)

# Senere: luk netop denne position
await sugar.close_position(ticket)
```

**Tip 2: Brug magic numbers til at gruppere handler**
```python
# Strategi 1-handler bruger magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# Strategi 2-handler bruger magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# Luk kun strategi 1-handler ved at filtrere på magic number
```

**Tip 3: Tjek prisen før åbning**
```python
# Valider at entry-prisen er fornuftig
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Handl kun hvis spread er fornuftig
if spread < 0.0005:  # 5 pips for EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread for bred: {spread}")
```

---

## 📚 Se også

- [sell_market](sell_market.md) - Åbn SELL-position til markedspris
- [buy_limit](buy_limit.md) - Placer BUY LIMIT afventende ordre
- [buy_stop](buy_stop.md) - Placer BUY STOP afventende ordre
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Åbn BUY med SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Luk position efter ticket
