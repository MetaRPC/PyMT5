# Åbn SELL-position til markedspris (`sell_market`)

> **Sugar-metode:** Åbner en SELL-position til den aktuelle markedspris i ét kald.

**API-information:**

* **Metode:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Returnerer:** Position-ticket-nummer (`int`)
* **Lag:** HIGH (MT5Sugar)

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

- Henter den aktuelle BID-pris fra terminalen
- Opretter en SELL-markedsordreanmodning
- Udfører ordren med 10 points slippage-tolerance
- Returnerer ticket-nummeret ved succes

**Nøgleadfærd:**

- SELL = profit, når prisen FALDER
- Bruger BID-pris (den lavere pris)
- Standard-slippage: 10 points
- Rejser en exception, hvis ordren mislykkes
- Positionen åbnes øjeblikkeligt til markedspris

---

## ⚡ Under motorhjelmen

```
MT5Sugar.sell_market()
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
2. Sugar bygger OrderSendRequest med TMT5_ORDER_TYPE_SELL
3. Sugar kalder Service.place_order() med anmodningen
4. Service videresender til Account.order_send()
5. Account sender gRPC-anmodningen til terminalen
6. Sugar validerer returned_code == 10009 (TRADE_RETCODE_DONE)
7. Returnerer ticket-nummeret fra result.order

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Hvornår skal den bruges

**Brug `sell_market()`, når:**

- Du forventer, at prisen går NED
- Du har brug for øjeblikkelig positionsudførelse
- Du ikke behøver Stop Loss eller Take Profit (simpel entry)
- Du bygger grundlæggende handelsstrategier

**Brug den ikke, når:**

- Du har brug for SL/TP ved entry (brug `sell_market_with_sltp()`)
- Du vil gå ind til en bestemt pris (brug `sell_limit()` eller `sell_stop()`)
- Markedet er lukket eller illikvidt
- Prisen bevæger sig for hurtigt (overvej afventende ordrer)

---

## 🔗 Eksempler

### Eksempel 1: Grundlæggende SELL-position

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

    # Åbn SELL-position med standardvolumen (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"Position åbnet: #{ticket}")

# Output:
# Position åbnet: #123456790
```

### Eksempel 2: SELL med tilpassede parametre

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

    # Åbn 0.1 lot SELL-position på GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### Eksempel 3: Hedging-strategi (BUY + SELL)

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
        # Åbn modsatte positioner for at hedge
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Hedge åbnet: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Overvåg og luk den profitable side senere
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    except RuntimeError as e:
        print(f"Hedging mislykkedes: {e}")
```

---

## Almindelige faldgruber

**Faldgrube 1: Forveksling af BUY og SELL**
```python
# FORKERT: At tro SELL betyder "sælg for at lukke" en position
# SELL åbner en NY position, der profiterer af at prisen falder
ticket = await sugar.sell_market()  # Åbner ny SELL-position

# For at lukke en position skal du bruge close_position() i stedet
await sugar.close_position(ticket)
```

**Løsning:** Husk SELL = åbn kort position
```python
# Åbn kort (SELL) position
sell_ticket = await sugar.sell_market()  # Profit hvis prisen falder

# Luk den position
await sugar.close_position(sell_ticket)
```

**Faldgrube 2: At tænke i ASK i stedet for BID**
```python
# SELL bruger BID-pris (den lavere)
# Hvis aktuelle priser: BID=1.08430, ASK=1.08445
# SELL åbner ved 1.08430 (BID)
# Profit hvis prisen falder under 1.08430
```

**Løsning:** Husk: SELL bruger BID, BUY bruger ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL åbner ved BID
sell_ticket = await sugar.sell_market()  # Åbner ved 1.08430
```

**Faldgrube 3: Forkerte forventninger om profitretning**
```python
# FORKERT: Forventer profit når prisen stiger
ticket = await sugar.sell_market()
# Prisen går fra 1.0843 → 1.0850
# Resultat: TAB (ikke profit)

# KORREKT: Profit når prisen falder
ticket = await sugar.sell_market()
# Prisen går fra 1.0843 → 1.0835
# Resultat: PROFIT
```

---

## Pro-tips

**Tip 1: Tjek trenden før SELL**
```python
# Simpel glidende gennemsnit-krydsning for trend
current_price = await sugar.get_bid()

# SELL når prisen er under det glidende gennemsnit (nedadgående trend)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**Tip 2: Kombiner med positionsovervågning**
```python
import asyncio

# Åbn SELL og overvåg profit
ticket = await sugar.sell_market(volume=0.1)

# Poll positionens profit, indtil målet er nået
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # positionen er ikke længere åben
    print(f"Aktuel profit: ${pos.profit:.2f}")

    # Luk hvis profitmålet er nået
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**Tip 3: Brug spread-tjek før SELL**
```python
# Sikr en snæver spread før salg
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips for EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread for bred til SELL: {spread}")
```

---

## 📚 Se også

- [buy_market](buy_market.md) - Åbn BUY-position til markedspris
- [sell_limit](sell_limit.md) - Placer SELL LIMIT afventende ordre
- [sell_stop](sell_stop.md) - Placer SELL STOP afventende ordre
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - Åbn SELL med SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Luk position efter ticket
