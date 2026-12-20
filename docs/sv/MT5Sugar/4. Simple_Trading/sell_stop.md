# Lägg SELL STOP-order (`sell_stop`)

> **Sugar-metod:** Lägger en SELL STOP pending-order för att sälja under aktuellt pris (breakdown-ingång).

**API-information:**

* **Metod:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Returnerar:** Orderns ticketnummer (`int`)
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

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

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Handelssymbol (använder standard om inget anges) |
| `volume` | `float` | Nej | `0.01` | Ordervolym i lots |
| `price` | `float` | Ja | `0.0` | Stop-pris (måste vara UNDER aktuellt BID) |
| `comment` | `str` | Nej | `""` | Orderkommentar (synlig i terminalen) |
| `magic` | `int` | Nej | `0` | Magic number för orderidentifiering |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `int` | Orderns ticketnummer (unik identifierare) |

**Utlöser:**

- `ValueError` om symbol inte anges och ingen standard är inställd
- `RuntimeError` om orderläggningen misslyckas (returned_code != 10009)

---

## 🏛️ Grunderna

**Vad den gör:**

- Skapar en pending SELL STOP-order
- Ordern utlöses när BID-priset faller till angiven nivå
- Konverteras automatiskt till en SELL-position när den utlöses
- Ordern förblir pending tills den utlöses eller avbryts

**Viktiga beteenden:**

- SELL STOP-priset måste vara UNDER aktuellt BID
- Används för breakdown-handel (sälj när priset bryter stöd)
- Exekveras till marknadspris när stop-priset nås (inte till exakt pris)
- Användbar för trendföljande strategier och strategier för stödbrott

---

## ⚡ Under huven

```
MT5Sugar.sell_stop()
    ↓ bygger OrderSendRequest
MT5Service.place_order()
    ↓ anropar
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Anropskedja:**

1. Sugar bygger OrderSendRequest med TMT5_ORDER_TYPE_SELL_STOP
2. Sugar anropar Service.place_order() med begäran
3. Service vidarebefordrar till Account.order_send()
4. Account skickar en gRPC-begäran till terminalen
5. Sugar validerar returned_code == 10009 (TRADE_RETCODE_DONE)
6. Returnerar order-ticket från result.order
7. Ordern förblir pending tills priset når stop-nivån

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## När du ska använda den

**Använd `sell_stop()` när:**

- Du handlar breakdowns under stöd
- Du följer en nedåttrend (sälj momentum)
- Du vill gå in endast om priset bekräftar riktningen
- Du implementerar breakdown-strategier

**Använd den inte när:**

- Du behöver en omedelbar position (använd `sell_market()`)
- Du vill sälja till högre pris (använd `sell_limit()`)
- Priset kan vända innan det når stoppen
- I en range-marknad (falska breakdowns)

---

## 🔗 Exempel

### Exempel 1: Grundläggande breakdown-ingång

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

    # Aktuellt BID: 1.0850
    # Stöd vid 1.0830
    # Lägg SELL STOP under stödet
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"SELL STOP-order lagd: #{ticket}")

# Utdata:
# SELL STOP-order lagd: #123456794
```

### Exempel 2: Flera stödnivåer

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

    # Aktuellt pris: 1.0850
    # Viktiga stödnivåer
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Lägg SELL STOP något under varje stöd
        stop_price = support - 0.0005  # 5 pips under

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP vid {stop_price}: #{ticket}")

    print(f"Totalt antal breakdown-order: {len(tickets)}")
```

### Exempel 3: Trendföljning med SELL STOP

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

    # Hämta aktuell botten
    bid = await sugar.get_bid()

    # Lägg SELL STOP 20 pips under aktuellt pris
    # (går in endast om nedåttrenden fortsätter)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips under

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP vid {stop_price} (bekräftar nedåttrend)")
    print(f"Order: #{ticket}")
```

---

## Vanliga fallgropar

**Fallgrop 1: Pris över aktuellt BID**
```python
# FEL: SELL STOP måste vara UNDER aktuellt pris
# Aktuellt BID: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Över aktuellt pris
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**Lösning:** Säkerställ att stop-priset är under aktuellt BID
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (under aktuellt)
ticket = await sugar.sell_stop(price=stop_price)
```

**Fallgrop 2: Att förväxla SELL STOP med SELL LIMIT**
```python
# SELL LIMIT: Sälj ÖVER aktuellt pris (bättre pris)
# SELL STOP: Sälj UNDER aktuellt pris (breakdown)

# Aktuellt pris: 1.0850

# LIMIT: Sälj om priset stiger till 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: Sälj om priset faller till 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**Fallgrop 3: Falska breakdowns**
```python
# Priset nuddar stop-nivån och vänder sedan
# Ordern utlöses vid 1.0830, sedan stiger priset till 1.0850
# Resultat: Omedelbar förlust

# Stop-order lagd vid 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# Priset spikar till 1.0829 (utlöser ordern)
# Priset stiger tillbaka till 1.0850 (förlust)
```

**Lösning:** Lägg stoppen bortom en betydande nivå med buffert
```python
# Lägg till buffert bortom stödet
support = 1.0830
buffer = 0.0005  # 5 pips buffert

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Proffstips

**Tips 1: Använd med dagslägsta**
```python
# Breakdown-strategi: sälj under gårdagens lägsta
yesterday_low = 1.0835

# Lägg SELL STOP 5 pips under
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**Tips 2: Kombinera med flera tidsramar**
```python
# Lägg SELL STOP under stöd på flera tidsramar
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# Använd det starkaste (lägsta) stödet
main_support = min(h4_support, h1_support, m15_support)

# Lägg under det starkaste stödet
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 Se även

- [buy_stop](buy_stop.md) - Lägg BUY STOP pending-order
- [sell_limit](sell_limit.md) - Lägg SELL LIMIT pending-order
- [sell_market](sell_market.md) - Öppna SELL-position omedelbart

