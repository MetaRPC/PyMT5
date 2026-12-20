# Maglagay ng Order na BUY STOP (`buy_stop`)

> **Metodong Sugar:** Naglalagay ng pending order na BUY STOP para bumili sa itaas ng kasalukuyang presyo (breakout entry).

**Impormasyon ng API:**

* **Metode:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Ibinabalik:** Numero ng ticket ng order (`int`)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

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

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Hindi | `None` | Simbolo ng trading (gagamitin ang default kung hindi ibinigay) |
| `volume` | `float` | Hindi | `0.01` | Dami ng order sa lot |
| `price` | `float` | Oo | `0.0` | Stop price (dapat nasa ITAAS ng kasalukuyang ASK) |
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

- Gumagawa ng pending order na BUY STOP
- Na-trigger ang order kapag tumaas ang ASK sa itinakdang level
- Awtomatikong nagiging BUY position kapag na-trigger
- Nananatiling pending ang order hanggang ma-trigger o ma-cancel

**Mahahalagang asal:**

- Ang presyo ng BUY STOP ay dapat nasa ITAAS ng kasalukuyang ASK
- Ginagamit sa breakout trading (bumili kapag tumagos ang presyo sa resistance)
- Ie-execute sa market kapag naabot ang stop price (hindi sa eksaktong presyo)
- Kapaki-pakinabang sa trend following strategy

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.buy_stop()
    ↓ gumagawa ng OrderSendRequest
MT5Service.place_order()
    ↓ tumatawag sa
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal ng MT5
```

**Kadena ng tawag:**

1. Binubuo ng Sugar ang OrderSendRequest na may TMT5_ORDER_TYPE_BUY_STOP
2. Tinatawag ng Sugar ang Service.place_order() kasama ang request
3. Ipinapasa ng Service sa Account.order_send()
4. Ipinapadala ng Account ang gRPC request papunta sa terminal
5. Vine-validate ng Sugar na returned_code == 10009 (TRADE_RETCODE_DONE)
6. Ibinabalik ang ticket ng order mula sa result.order
7. Nananatiling pending ang order hanggang maabot ang stop level

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kailan Gamitin

**Gamitin ang `buy_stop()` kapag:**

- Nagta-trade ng breakout sa itaas ng resistance
- Sinusundan ang uptrend (bumili ng momentum)
- Gusto mong pumasok lang kung kinukumpirma ng presyo ang direksyon
- Gumagamit ng breakout strategy

**Huwag gamitin kapag:**

- Kailangan mo ng agarang posisyon (gamitin ang `buy_market()`)
- Gusto mong bumili sa mas mababang presyo (gamitin ang `buy_limit()`)
- Maaaring bumalik ang presyo bago maabot ang stop
- Nasa ranging market (false breakout)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Basic na Breakout Entry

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

    # Kasalukuyang ASK: 1.0850
    # Resistance sa 1.0870
    # Maglagay ng BUY STOP sa itaas ng resistance
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"Nailagay ang order na BUY STOP: #{ticket}")

# Output:
# Nailagay ang order na BUY STOP: #123456793
```

### Halimbawa 2: Maraming Breakout Level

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

    # Kasalukuyang presyo: 1.0850
    # Mga pangunahing resistance level
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Maglagay ng BUY STOP nang bahagya sa itaas ng bawat resistance
        stop_price = resistance + 0.0005  # 5 pips sa itaas

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP sa {stop_price}: #{ticket}")

    print(f"Kabuuang breakout order: {len(tickets)}")
```

### Halimbawa 3: Trend Following gamit ang BUY STOP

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

    # Kunin ang kasalukuyang high
    ask = await sugar.get_ask()

    # Maglagay ng BUY STOP na 20 pips sa itaas ng kasalukuyang presyo
    # (papasok lang kung nagpatuloy ang uptrend)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips sa itaas

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP sa {stop_price} (kinukumpirma ang uptrend)")
    print(f"Order: #{ticket}")
```

---

## Mga Karaniwang Mali

**Mali 1: Presyo sa ibaba ng kasalukuyang ASK**
```python
# ERROR: Ang BUY STOP ay dapat nasa ITAAS ng kasalukuyang presyo
# Kasalukuyang ASK: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Sa ibaba ng kasalukuyang presyo
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**Solusyon:** Siguraduhing ang stop price ay nasa itaas ng kasalukuyang ASK
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (sa itaas ng kasalukuyan)
ticket = await sugar.buy_stop(price=stop_price)
```

**Mali 2: Pagkalito sa BUY STOP at BUY LIMIT**
```python
# BUY LIMIT: Bumili sa IBABA ng kasalukuyang presyo (mas magandang presyo)
# BUY STOP: Bumili sa ITAAS ng kasalukuyang presyo (breakout)

# Kasalukuyang presyo: 1.0850

# LIMIT: Bumili kapag bumaba sa 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: Bumili kapag tumaas sa 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**Mali 3: False breakout**
```python
# Tumama ang presyo sa stop level tapos bumalik
# Na-trigger ang order sa 1.0870, pagkatapos bumaba sa 1.0850
# Resulta: Agarang lugi

# Stop order na nailagay sa 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# Tumalon ang presyo sa 1.0871 (na-trigger ang order)
# Bumalik sa 1.0850 (lugi)
```

**Solusyon:** Ilagay ang stop lampas sa mahalagang level na may buffer
```python
# Magdagdag ng buffer lampas sa resistance
resistance = 1.0870
buffer = 0.0005  # buffer na 5 pips

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Mga Tip

**Tip 1: Pagsamahin sa Stop Loss**
```python
# Maglagay ng BUY STOP na may planong SL pagkatapos
stop_price = 1.0870
stop_loss = 1.0850  # 20 pips sa ibaba ng entry

# Ilagay ang order
ticket = await sugar.buy_stop(price=stop_price)

# Pagkatapos mapuno ang order (magiging posisyon), magdagdag ng SL
# Subaybayan at i-modify kapag nabukas na ang posisyon
```

**Tip 2: Gamitin kasama ang daily high**
```python
# Breakout strategy: bumili sa itaas ng high kahapon
yesterday_high = 1.0865

# Maglagay ng BUY STOP na 5 pips sa itaas
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 Tingnan Din

- [sell_stop](sell_stop.md) - Maglagay ng pending order na SELL STOP
- [buy_limit](buy_limit.md) - Maglagay ng pending order na BUY LIMIT
- [buy_market](buy_market.md) - Magbukas agad ng posisyong BUY