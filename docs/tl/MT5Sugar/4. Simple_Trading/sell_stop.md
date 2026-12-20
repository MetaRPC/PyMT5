# Maglagay ng Order na SELL STOP (`sell_stop`)

> **Metodong Sugar:** Naglalagay ng pending order na SELL STOP para magbenta sa ibaba ng kasalukuyang presyo (breakdown entry).

**Impormasyon ng API:**

* **Metode:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Ibinabalik:** Numero ng ticket ng order (`int`)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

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

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Hindi | `None` | Simbolo ng trading (gagamitin ang default kung hindi ibinigay) |
| `volume` | `float` | Hindi | `0.01` | Dami ng order sa lot |
| `price` | `float` | Oo | `0.0` | Stop price (dapat nasa IBABA ng kasalukuyang BID) |
| `comment` | `str` | Hindi | `""` | Komento sa order (makikita sa terminal) |
| `magic` | `int` | Hindi | `0` | Magic number para makilala ang order |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `int` | Numero ng ticket ng order (natatanging identifier) |

**Maaaring mag-throw ng:**

- `ValueError` kung walang simbolo at walang naka-set na default
- `RuntimeError` kung nabigo ang paglalagay ng order (returned_code != 10009)

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Gumagawa ng pending order na SELL STOP
- Na-trigger ang order kapag bumaba ang BID sa itinakdang level
- Awtomatikong nagiging SELL position kapag na-trigger
- Nananatiling pending ang order hanggang ma-trigger o ma-cancel

**Mahahalagang asal:**

- Ang presyo ng SELL STOP ay dapat nasa IBABA ng kasalukuyang BID
- Ginagamit sa breakdown trading (magbenta kapag tumagos ang presyo sa support)
- Ie-execute sa market kapag naabot ang stop price (hindi sa eksaktong presyo)
- Kapaki-pakinabang sa trend following at breakdown ng support

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.sell_stop()
    ↓ gumagawa ng OrderSendRequest
MT5Service.place_order()
    ↓ tumatawag sa
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal ng MT5
```

**Kadena ng tawag:**

1. Binubuo ng Sugar ang OrderSendRequest na may TMT5_ORDER_TYPE_SELL_STOP
2. Tinatawag ng Sugar ang Service.place_order() kasama ang request
3. Ipinapasa ng Service sa Account.order_send()
4. Ipinapadala ng Account ang gRPC request papunta sa terminal
5. Vine-validate ng Sugar na returned_code == 10009 (TRADE_RETCODE_DONE)
6. Ibinabalik ang ticket ng order mula sa result.order
7. Nananatiling pending ang order hanggang maabot ang stop level

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kailan Gamitin

**Gamitin ang `sell_stop()` kapag:**

- Nagta-trade ng breakdown sa ibaba ng support
- Sinusundan ang downtrend (magbenta ng momentum)
- Gusto mong pumasok lang kung kinukumpirma ng presyo ang direksyon
- Gumagamit ng breakdown strategy

**Huwag gamitin kapag:**

- Kailangan mo ng agarang posisyon (gamitin ang `sell_market()`)
- Gusto mong magbenta sa mas mataas na presyo (gamitin ang `sell_limit()`)
- Maaaring bumalik ang presyo bago maabot ang stop
- Nasa ranging market (false breakdown)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Basic na Breakdown Entry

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

    # Kasalukuyang BID: 1.0850
    # Support sa 1.0830
    # Maglagay ng SELL STOP sa ibaba ng support
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"Nailagay ang order na SELL STOP: #{ticket}")

# Output:
# Nailagay ang order na SELL STOP: #123456794
```

### Halimbawa 2: Maraming Support Level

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

    # Kasalukuyang presyo: 1.0850
    # Mga pangunahing support level
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Maglagay ng SELL STOP nang bahagya sa ibaba ng bawat support
        stop_price = support - 0.0005  # 5 pips sa ibaba

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP sa {stop_price}: #{ticket}")

    print(f"Kabuuang breakdown order: {len(tickets)}")
```

### Halimbawa 3: Trend Following gamit ang SELL STOP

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

    # Kunin ang kasalukuyang low
    bid = await sugar.get_bid()

    # Maglagay ng SELL STOP na 20 pips sa ibaba ng kasalukuyang presyo
    # (papasok lang kung nagpatuloy ang downtrend)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips sa ibaba

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP sa {stop_price} (kinukumpirma ang downtrend)")
    print(f"Order: #{ticket}")
```

---

## Mga Karaniwang Mali

**Mali 1: Presyo sa itaas ng kasalukuyang BID**
```python
# ERROR: Ang SELL STOP ay dapat nasa IBABA ng kasalukuyang presyo
# Kasalukuyang BID: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Sa itaas ng kasalukuyang presyo
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**Solusyon:** Siguraduhing ang stop price ay nasa ibaba ng kasalukuyang BID
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (sa ibaba ng kasalukuyan)
ticket = await sugar.sell_stop(price=stop_price)
```

**Mali 2: Pagkalito sa SELL STOP at SELL LIMIT**
```python
# SELL LIMIT: Magbenta sa ITAAS ng kasalukuyang presyo (mas magandang presyo)
# SELL STOP: Magbenta sa IBABA ng kasalukuyang presyo (breakdown)

# Kasalukuyang presyo: 1.0850

# LIMIT: Magbenta kapag tumaas sa 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: Magbenta kapag bumaba sa 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**Mali 3: False breakdown**
```python
# Tumama ang presyo sa stop level tapos bumalik
# Na-trigger ang order sa 1.0830, pagkatapos tumaas sa 1.0850
# Resulta: Agarang lugi

# Stop order na nailagay sa 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# Tumalon ang presyo sa 1.0829 (na-trigger ang order)
# Bumalik sa 1.0850 (lugi)
```

**Solusyon:** Ilagay ang stop lampas sa mahalagang level na may buffer
```python
# Magdagdag ng buffer lampas sa support
support = 1.0830
buffer = 0.0005  # buffer na 5 pips

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Mga Tip

**Tip 1: Gamitin kasama ang daily low**
```python
# Breakdown strategy: magbenta sa ibaba ng low kahapon
yesterday_low = 1.0835

# Maglagay ng SELL STOP na 5 pips sa ibaba
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**Tip 2: Pagsamahin sa maraming timeframe**
```python
# Maglagay ng SELL STOP sa ibaba ng support sa ilang timeframe
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# Gamitin ang pinakamalakas (pinakamababa) na support
main_support = min(h4_support, h1_support, m15_support)

# Ilagay sa ibaba ng pangunahing support
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 Tingnan Din

- [buy_stop](buy_stop.md) - Maglagay ng pending order na BUY STOP
- [sell_limit](sell_limit.md) - Maglagay ng pending order na SELL LIMIT
- [sell_market](sell_market.md) - Magbukas agad ng posisyong SELL