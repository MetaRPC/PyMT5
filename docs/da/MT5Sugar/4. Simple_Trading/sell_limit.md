# Placer SELL LIMIT-ordre (`sell_limit`)

> **Sugar-metode:** Placerer en SELL LIMIT afventende ordre for at sælge over den aktuelle pris.

**API-information:**

* **Metode:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Returnerer:** Ordre-ticket-nummer (`int`)
* **Lag:** HIGH (MT5Sugar)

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

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Handelssymbol (bruger standard, hvis ikke angivet) |
| `volume` | `float` | Nej | `0.01` | Ordrevolumen i lots |
| `price` | `float` | Ja | `0.0` | Limit-pris (skal være OVER aktuel BID) |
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

- Opretter en afventende SELL LIMIT-ordre
- Ordren udløses, når BID-prisen stiger til det angivne niveau
- Konverteres automatisk til en SELL-position, når den udløses
- Ordren forbliver afventende, indtil den udløses eller annulleres

**Nøgleadfærd:**

- SELL LIMIT-prisen skal være OVER aktuel BID
- Ordren udføres kun til den angivne pris eller bedre
- Bruges til at sælge til en højere pris (sell the rally)
- Bruger ikke slippage (limit-ordren fyldes til den præcise pris)

---

## ⚡ Under motorhjelmen

```
MT5Sugar.sell_limit()
    ↓ bygger OrderSendRequest
MT5Service.place_order()
    ↓ kalder
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kaldekæde:**

1. Sugar bygger OrderSendRequest med TMT5_ORDER_TYPE_SELL_LIMIT
2. Sugar kalder Service.place_order() med anmodningen
3. Service videresender til Account.order_send()
4. Account sender gRPC-anmodningen til terminalen
5. Sugar validerer returned_code == 10009 (TRADE_RETCODE_DONE)
6. Returnerer ordre-ticket fra result.order
7. Ordren forbliver afventende i terminalen, indtil prisen nås

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Hvornår skal den bruges

**Brug `sell_limit()`, når:**

- Du vil sælge til en højere pris (vent på en rally)
- Du planlægger din entry, før prisen når niveauet
- Du forventer, at prisen stiger og derefter falder (sell the top)
- Du implementerer en sell the rally-strategi

**Brug den ikke, når:**

- Du har brug for en øjeblikkelig position (brug `sell_market()`)
- Du vil sælge under den aktuelle pris (brug `sell_stop()`)
- Prisen måske aldrig når limit-niveauet (overvej en markedsordre)

---

## 🔗 Eksempler

### Eksempel 1: Grundlæggende sell limit-ordre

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

    # Aktuel BID: 1.0850
    # Placer SELL LIMIT ved 1.0860 (over den aktuelle pris)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"SELL LIMIT-ordre placeret: #{ticket}")

# Output:
# SELL LIMIT-ordre placeret: #123456792
```

### Eksempel 2: Take profit-mål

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

    # Åbn BUY-position først
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"BUY-position: #{buy_ticket}")

    # Sæt SELL LIMIT-ordrer som profitmål
    # Aktuel pris: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Take profit 30 pips: 0.1 lot
        (0.1, bid + 0.0050),  # Take profit 50 pips: 0.1 lot
        (0.1, bid + 0.0100)   # Take profit 100 pips: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"Profitmål #{ticket} ved {price}")
```

### Eksempel 3: Salg ved modstandsniveau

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

    # Kendt modstandsniveau
    resistance = 1.0900

    # Aktuel pris
    bid = await sugar.get_bid()

    # Placer kun ordre, hvis under modstand
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT ved modstand {resistance}: #{ticket}")

        # Afstand til modstand
        pips_away = (resistance - bid) / 0.0001
        print(f"Modstand er {pips_away:.1f} pips væk")
    else:
        print("Allerede over modstandsniveauet")
```

---

## Almindelige faldgruber

**Faldgrube 1: Pris under aktuel BID**
```python
# FEJL: SELL LIMIT skal være OVER den aktuelle pris
# Aktuel BID: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Under den aktuelle pris
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**Løsning:** Sikr at limit-prisen er over aktuel BID
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (over den aktuelle)
ticket = await sugar.sell_limit(price=limit_price)
```

**Faldgrube 2: Forveksling med BUY-lukning**
```python
# FORKERT: At tro SELL LIMIT vil lukke en BUY-position
buy_ticket = await sugar.buy_market()

# Dette lukker IKKE BUY-positionen
# Det opretter en NY afventende SELL LIMIT-ordre
sell_ticket = await sugar.sell_limit(price=1.0870)

# For at lukke BUY-positionen, brug:
await sugar.close_position(buy_ticket)
```

**Faldgrube 3: For langt fra den aktuelle pris**
```python
# Ordren fyldes måske aldrig, hvis prisen er for langt væk
bid = await sugar.get_bid()  # 1.0850

# Placerer 500 pips over (nås måske aldrig)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# Ordren forbliver afventende på ubestemt tid
```

**Løsning:** Brug realistiske prismål
```python
bid = await sugar.get_bid()

# Fornuftigt mål: 20-50 pips over
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Pro-tips

**Tip 1: Grid-salgsstrategi**
```python
# Placer flere SELL LIMIT-ordrer over den aktuelle pris
bid = await sugar.get_bid()

# Opret et grid for hver 10 pips
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Grid-niveau {i}: {price}")
```

**Tip 2: Kombiner med support/modstand**
```python
# Teknisk analyse: placer ordre ved modstand
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# Placer SELL LIMIT ved nærmeste modstand ovenover
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"Ordre placeret ved modstand: {level}")
        break
```

---

## 📚 Se også

- [buy_limit](buy_limit.md) - Placer BUY LIMIT afventende ordre
- [sell_stop](sell_stop.md) - Placer SELL STOP afventende ordre
- [sell_market](sell_market.md) - Åbn SELL-position øjeblikkeligt
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SELL LIMIT med SL/TP
