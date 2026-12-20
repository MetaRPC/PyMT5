# Maglagay ng Order na BUY LIMIT (`buy_limit`)

> **Metodong Sugar:** Naglalagay ng pending order na BUY LIMIT para bumili sa ibaba ng kasalukuyang presyo.

**Impormasyon ng API:**

* **Metode:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Ibinabalik:** Numero ng ticket ng order (`int`)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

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

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Hindi | `None` | Simbolo ng trading (gagamitin ang default kung hindi ibinigay) |
| `volume` | `float` | Hindi | `0.01` | Dami ng order sa lot |
| `price` | `float` | Oo | `0.0` | Limit price (dapat nasa IBABA ng kasalukuyang ASK) |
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

- Gumagawa ng pending order na BUY LIMIT
- Na-trigger ang order kapag bumaba ang ASK sa itinakdang level
- Awtomatikong nagiging BUY position kapag na-trigger
- Nananatiling pending ang order hanggang ma-trigger o ma-cancel

**Mahahalagang asal:**

- Ang presyo ng BUY LIMIT ay dapat nasa IBABA ng kasalukuyang ASK
- Ie-execute lang ang order sa itinakdang presyo o mas mabuti pa
- Ginagamit para bumili sa mas mababang presyo (buy the dip)
- Walang slippage (ang limit order ay napupuno sa eksaktong presyo)

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.buy_limit()
    ↓ gumagawa ng OrderSendRequest
MT5Service.place_order()
    ↓ tumatawag sa
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal ng MT5
```

**Kadena ng tawag:**

1. Binubuo ng Sugar ang OrderSendRequest na may TMT5_ORDER_TYPE_BUY_LIMIT
2. Tinatawag ng Sugar ang Service.place_order() kasama ang request
3. Ipinapasa ng Service sa Account.order_send()
4. Ipinapadala ng Account ang gRPC request papunta sa terminal
5. Vine-validate ng Sugar na returned_code == 10009 (TRADE_RETCODE_DONE)
6. Ibinabalik ang ticket ng order mula sa result.order
7. Nananatiling pending ang order sa terminal hanggang maabot ang presyo

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kailan Gamitin

**Gamitin ang `buy_limit()` kapag:**

- Gusto mong bumili sa mas mababang presyo (maghintay ng pullback)
- Nagpaplano ng entry bago maabot ng presyo ang level
- Ayaw mong magbayad ng spread sa agarang execution
- Gumagamit ng buy the dip strategy

**Huwag gamitin kapag:**

- Kailangan mo ng agarang posisyon (gamitin ang `buy_market()`)
- Gusto mong bumili sa itaas ng kasalukuyang presyo (gamitin ang `buy_stop()`)
- Maaaring hindi kailanman maabot ng presyo ang limit level (isipin ang market order)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Basic na Buy Limit Order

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

    # Kasalukuyang ASK: 1.0850
    # Maglagay ng BUY LIMIT sa 1.0840 (ibaba ng kasalukuyang presyo)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"Nailagay ang order na BUY LIMIT: #{ticket}")

# Output:
# Nailagay ang order na BUY LIMIT: #123456791
```

### Halimbawa 2: Maraming Limit Order (Grid Trading)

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

    # Kasalukuyang presyo: 1.0850
    # Maglagay ng BUY LIMIT sa ilang level
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"Order #{ticket} sa {price}")

    print(f"Kabuuang nailagay na order: {len(tickets)}")
```

### Halimbawa 3: Kondisyonal na Limit Order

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

    # Kunin ang kasalukuyang presyo
    ask = await sugar.get_ask()

    # Maglagay ng limit na 20 pips sa ibaba ng kasalukuyang presyo
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips sa ibaba

    # Siguraduhing wasto ang presyo
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"Naka-set ang BUY LIMIT sa {limit_price}")
    else:
        print("Invalid ang nakalkulang limit price")
```

---

## Mga Karaniwang Mali

**Mali 1: Presyo sa itaas ng kasalukuyang ASK**
```python
# ERROR: Ang BUY LIMIT ay dapat nasa IBABA ng kasalukuyang presyo
# Kasalukuyang ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Sa itaas ng kasalukuyang presyo
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**Solusyon:** Siguraduhing ang limit price ay nasa ibaba ng kasalukuyang ASK
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (ibaba ng kasalukuyan)
ticket = await sugar.buy_limit(price=limit_price)
```

**Mali 2: Mali ang format ng presyo**
```python
# ERROR: Gumagamit ng pips imbes na presyo
ticket = await sugar.buy_limit(price=20)  # MALI: ang 20 ay hindi presyo
```

**Solusyon:** Gumamit ng aktwal na presyo, hindi pips
```python
# Kunin muna ang kasalukuyang presyo
ask = await sugar.get_ask()  # 1.0850

# Kalkulahin ang target na presyo
target = ask - 0.0020  # 20 pips sa ibaba para sa EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## Mga Tip

**Tip 1: Gamitin ang digits ng simbolo para sa presisyon ng presyo**
```python
# Siguraduhing tama ang bilang ng decimal
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# I-round ang limit price sa digits ng simbolo
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**Tip 2: Subaybayan ang mga pending order**
```python
# Maglagay ng limit order
ticket = await sugar.buy_limit(price=1.0840)

# Suriin kung pending pa o napuno na
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Pending pa ang order {ticket}")
        break
else:
    print(f"Napuno na ang order {ticket} (naging posisyon na)")
```

**Tip 3: Pagsamahin sa Stop Loss**
```python
# Maglagay ng limit order, pagkatapos ay i-modify gamit ang SL kapag napuno
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Hintayin na mapuno ang order (magiging posisyon)
# Pagkatapos ay magdagdag ng stop loss
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # SL na 20 pips
    )
except ValueError:
    print("Hindi pa napupuno ang order")
```

---

## 📚 Tingnan Din

- [sell_limit](sell_limit.md) - Maglagay ng pending order na SELL LIMIT
- [buy_stop](buy_stop.md) - Maglagay ng pending order na BUY STOP
- [buy_market](buy_market.md) - Magbukas agad ng posisyong BUY
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - BUY LIMIT na may SL/TP