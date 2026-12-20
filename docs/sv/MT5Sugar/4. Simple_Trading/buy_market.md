# Öppna BUY-position till marknadspris (`buy_market`)

> **Sugar-metod:** Öppnar BUY-position till aktuellt marknadspris i ett anrop.

**API-information:**

* **Metod:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Returnerar:** Positionens ticketnummer (`int`)
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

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

- Hämtar aktuellt ASK-pris från terminalen
- Skapar en BUY-marknadsorderbegäran
- Exekverar ordern med 10 points slippage-tolerans
- Returnerar ticketnummer vid lyckat resultat

**Viktiga beteenden:**

- BUY = vinst när priset STIGER
- Använder ASK-pris (högre pris)
- Standard-slippage: 10 points
- Utlöser undantag om ordern misslyckas
- Positionen öppnas omedelbart till marknadspris

---

## ⚡ Under huven

```
MT5Sugar.buy_market()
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
2. Sugar bygger OrderSendRequest med TMT5_ORDER_TYPE_BUY
3. Sugar anropar Service.place_order() med begäran
4. Service vidarebefordrar till Account.order_send()
5. Account skickar en gRPC-begäran till terminalen
6. Sugar validerar returned_code == 10009 (TRADE_RETCODE_DONE)
7. Returnerar ticketnummer från result.order

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## När du ska använda den

**Använd `buy_market()` när:**

- Du förväntar dig att priset går UPP
- Du behöver omedelbar positionsexekvering
- Du inte behöver Stop Loss eller Take Profit (enkel ingång)
- Du bygger grundläggande handelsstrategier

**Använd den inte när:**

- Du behöver SL/TP vid ingång (använd `buy_market_with_sltp()`)
- Du vill gå in till ett specifikt pris (använd `buy_limit()` eller `buy_stop()`)
- Marknaden är stängd eller illikvid
- Priset rör sig för snabbt (överväg pending-order)

---

## 🔗 Exempel

### Exempel 1: Grundläggande BUY-position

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

    # Öppna BUY-position med standardvolym (0.01 lot)
    ticket = await sugar.buy_market()
    print(f"Position öppnad: #{ticket}")

# Utdata:
# Position öppnad: #123456789
```

### Exempel 2: BUY med anpassade parametrar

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

    # Öppna 0.1 lot BUY-position på GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### Exempel 3: Felhantering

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
        print(f"Lyckades! Ticket: {ticket}")

        # Hämta aktuellt saldo efter affären
        balance = await sugar.get_balance()
        print(f"Nytt saldo: ${balance}")

    except RuntimeError as e:
        print(f"Ordern misslyckades: {e}")
        # Hantera felet (t.ex. otillräcklig marginal, marknad stängd)
```

---

## Vanliga fallgropar

**Fallgrop 1: Ingen symbol angiven**
```python
# FEL: Ingen standardsymbol inställd
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Utlöser ValueError
```

**Lösning:** Ställ alltid in en standard eller ange symbol explicit
```python
# Alternativ 1: Ställ in standard
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Alternativ 2: Ange explicit
ticket = await sugar.buy_market(symbol="EURUSD")
```

**Fallgrop 2: Otillräcklig marginal**
```python
# FEL: Försöker öppna en position större än kontots marginal tillåter
try:
    ticket = await sugar.buy_market(volume=10.0)  # För stor
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**Lösning:** Kontrollera fri marginal innan du handlar
```python
free_margin = await sugar.get_free_margin()
# Beräkna säker volym baserat på fri marginal
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**Fallgrop 3: Marknad stängd**
```python
# FEL: Försöker handla under helg eller helgdagar
try:
    ticket = await sugar.buy_market()  # Marknad stängd
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**Lösning:** Kontrollera marknadens öppettider eller hantera på ett robust sätt
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Marknad stängd, försöker igen senare")
    else:
        raise
```

---

## Proffstips

**Tips 1: Spara ticketen för senare operationer**
```python
# Öppna position och spara ticketen
ticket = await sugar.buy_market(volume=0.1)

# Senare: stäng just denna position
await sugar.close_position(ticket)
```

**Tips 2: Använd magic numbers för att gruppera affärer**
```python
# Strategi 1:s affärer använder magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# Strategi 2:s affärer använder magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# Stäng endast strategi 1:s affärer genom att filtrera på magic number
```

**Tips 3: Kontrollera priset innan du öppnar**
```python
# Validera att ingångspriset är rimligt
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Handla endast om spreaden är rimlig
if spread < 0.0005:  # 5 pips för EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread för bred: {spread}")
```

---

## 📚 Se även

- [sell_market](sell_market.md) - Öppna SELL-position till marknadspris
- [buy_limit](buy_limit.md) - Lägg BUY LIMIT pending-order
- [buy_stop](buy_stop.md) - Lägg BUY STOP pending-order
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Öppna BUY med SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Stäng position via ticket
