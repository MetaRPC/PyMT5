# Öppna SELL-position till marknadspris (`sell_market`)

> **Sugar-metod:** Öppnar SELL-position till aktuellt marknadspris i ett anrop.

**API-information:**

* **Metod:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Returnerar:** Positionens ticketnummer (`int`)
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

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

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Handelssymbol (använder standard om inget anges) |
| `volume` | `float` | Nej | `0.01` | Positionsvolym i lots |
| `comment` | `str` | Nej | `""` | Orderkommentar (synlig i terminalen) |
| `magic` | `int` | Nej | `0` | Magic number för orderidentifiering |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `int` | Positionens ticketnummer (unik identifierare) |

**Utlöser:**

- `ValueError` om symbol inte anges och ingen standard är inställd
- `RuntimeError` om orderexekveringen misslyckas (returned_code != 10009)

---

## 🏛️ Grunderna

**Vad den gör:**

- Hämtar aktuellt BID-pris från terminalen
- Skapar en SELL-marknadsorderbegäran
- Exekverar ordern med 10 points slippage-tolerans
- Returnerar ticketnummer vid lyckat resultat

**Viktiga beteenden:**

- SELL = vinst när priset FALLER
- Använder BID-pris (lägre pris)
- Standard-slippage: 10 points
- Utlöser undantag om ordern misslyckas
- Positionen öppnas omedelbart till marknadspris

---

## ⚡ Under huven

```
MT5Sugar.sell_market()
    ↓ hämtar pris
MT5Service.get_symbol_tick()
    ↓ bygger OrderSendRequest
MT5Service.place_order()
    ↓ anropar
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Anropskedja:**

1. Sugar hämtar aktuell tick via Service-lagret
2. Sugar bygger OrderSendRequest med TMT5_ORDER_TYPE_SELL
3. Sugar anropar Service.place_order() med begäran
4. Service vidarebefordrar till Account.order_send()
5. Account skickar en gRPC-begäran till terminalen
6. Sugar validerar returned_code == 10009 (TRADE_RETCODE_DONE)
7. Returnerar ticketnummer från result.order

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## När du ska använda den

**Använd `sell_market()` när:**

- Du förväntar dig att priset går NER
- Du behöver omedelbar positionsexekvering
- Du inte behöver Stop Loss eller Take Profit (enkel ingång)
- Du bygger grundläggande handelsstrategier

**Använd den inte när:**

- Du behöver SL/TP vid ingång (använd `sell_market_with_sltp()`)
- Du vill gå in till ett specifikt pris (använd `sell_limit()` eller `sell_stop()`)
- Marknaden är stängd eller illikvid
- Priset rör sig för snabbt (överväg pending-order)

---

## 🔗 Exempel

### Exempel 1: Grundläggande SELL-position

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

    # Öppna SELL-position med standardvolym (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"Position öppnad: #{ticket}")

# Utdata:
# Position öppnad: #123456790
```

### Exempel 2: SELL med anpassade parametrar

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

    # Öppna 0.1 lot SELL-position på GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### Exempel 3: Hedgningsstrategi (BUY + SELL)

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
        # Öppna motsatta positioner för att hedga
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Hedge öppnad: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Övervaka och stäng den lönsamma sidan senare
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    except RuntimeError as e:
        print(f"Hedgning misslyckades: {e}")
```

---

## Vanliga fallgropar

**Fallgrop 1: Att förväxla BUY och SELL**
```python
# FEL: Att tro att SELL betyder "sälja för att stänga" en position
# SELL öppnar en NY position som går med vinst när priset faller
ticket = await sugar.sell_market()  # Öppnar ny SELL-position

# För att stänga en position, använd close_position() istället
await sugar.close_position(ticket)
```

**Lösning:** Kom ihåg att SELL = öppna short-position
```python
# Öppna short-position (SELL)
sell_ticket = await sugar.sell_market()  # Vinst om priset faller

# Stäng den positionen
await sugar.close_position(sell_ticket)
```

**Fallgrop 2: Att tänka ASK istället för BID**
```python
# SELL använder BID-pris (lägre)
# Om aktuella priser: BID=1.08430, ASK=1.08445
# SELL öppnar vid 1.08430 (BID)
# Vinst om priset faller under 1.08430
```

**Lösning:** Kom ihåg: SELL använder BID, BUY använder ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL öppnar vid BID
sell_ticket = await sugar.sell_market()  # Öppnar vid 1.08430
```

**Fallgrop 3: Felaktiga förväntningar om vinstriktning**
```python
# FEL: Att förvänta sig vinst när priset stiger
ticket = await sugar.sell_market()
# Priset går från 1.0843 → 1.0850
# Resultat: FÖRLUST (inte vinst)

# KORREKT: Vinst när priset faller
ticket = await sugar.sell_market()
# Priset går från 1.0843 → 1.0835
# Resultat: VINST
```

---

## Proffstips

**Tips 1: Kontrollera trenden före SELL**
```python
# Enkel glidande medelvärde-korsning för trend
current_price = await sugar.get_bid()

# SELL när priset är under det glidande medelvärdet (nedtrend)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**Tips 2: Kombinera med positionsövervakning**
```python
import asyncio

# Öppna SELL och övervaka vinsten
ticket = await sugar.sell_market(volume=0.1)

# Hämta positionens vinst tills målet uppnås
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # positionen inte längre öppen
    print(f"Aktuell vinst: ${pos.profit:.2f}")

    # Stäng om vinstmålet uppnåtts
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**Tips 3: Använd spread-kontroll före SELL**
```python
# Säkerställ smal spread innan du säljer
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips för EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread för bred för SELL: {spread}")
```

---

## 📚 Se även

- [buy_market](buy_market.md) - Öppna BUY-position till marknadspris
- [sell_limit](sell_limit.md) - Lägg SELL LIMIT pending-order
- [sell_stop](sell_stop.md) - Lägg SELL STOP pending-order
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - Öppna SELL med SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Stäng position via ticket
