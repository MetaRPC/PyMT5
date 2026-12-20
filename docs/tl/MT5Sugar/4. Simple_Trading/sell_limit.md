# Maglagay ng Order na SELL LIMIT (`sell_limit`)

> **Metodong Sugar:** Naglalagay ng pending order na SELL LIMIT para magbenta sa itaas ng kasalukuyang presyo.

**Impormasyon ng API:**

* **Metode:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Ibinabalik:** Numero ng ticket ng order (`int`)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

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

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Hindi | `None` | Simbolo ng trading (gagamitin ang default kung hindi ibinigay) |
| `volume` | `float` | Hindi | `0.01` | Dami ng order sa lot |
| `price` | `float` | Oo | `0.0` | Limit price (dapat nasa ITAAS ng kasalukuyang BID) |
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

- Gumagawa ng pending order na SELL LIMIT
- Na-trigger ang order kapag tumaas ang BID sa itinakdang level
- Awtomatikong nagiging SELL position kapag na-trigger
- Nananatiling pending ang order hanggang ma-trigger o ma-cancel

**Mahahalagang asal:**

- Ang presyo ng SELL LIMIT ay dapat nasa ITAAS ng kasalukuyang BID
- Ie-execute lang ang order sa itinakdang presyo o mas mabuti pa
- Ginagamit para magbenta sa mas mataas na presyo (sell the rally)
- Walang slippage (ang limit order ay napupuno sa eksaktong presyo)

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.sell_limit()
    ↓ gumagawa ng OrderSendRequest
MT5Service.place_order()
    ↓ tumatawag sa
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal ng MT5
```

**Kadena ng tawag:**

1. Binubuo ng Sugar ang OrderSendRequest na may TMT5_ORDER_TYPE_SELL_LIMIT
2. Tinatawag ng Sugar ang Service.place_order() kasama ang request
3. Ipinapasa ng Service sa Account.order_send()
4. Ipinapadala ng Account ang gRPC request papunta sa terminal
5. Vine-validate ng Sugar na returned_code == 10009 (TRADE_RETCODE_DONE)
6. Ibinabalik ang ticket ng order mula sa result.order
7. Nananatiling pending ang order sa terminal hanggang maabot ang presyo

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kailan Gamitin

**Gamitin ang `sell_limit()` kapag:**

- Gusto mong magbenta sa mas mataas na presyo (maghintay ng rally)
- Nagpaplano ng entry bago maabot ng presyo ang level
- Inaasahan mong tataas muna ang presyo tapos bababa (sell the top)
- Gumagamit ng sell the rally strategy

**Huwag gamitin kapag:**

- Kailangan mo ng agarang posisyon (gamitin ang `sell_market()`)
- Gusto mong magbenta sa ibaba ng kasalukuyang presyo (gamitin ang `sell_stop()`)
- Maaaring hindi kailanman maabot ng presyo ang limit level (isipin ang market order)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Basic na Sell Limit Order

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

    # Kasalukuyang BID: 1.0850
    # Maglagay ng SELL LIMIT sa 1.0860 (itaas ng kasalukuyang presyo)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"Nailagay ang order na SELL LIMIT: #{ticket}")

# Output:
# Nailagay ang order na SELL LIMIT: #123456792
```

### Halimbawa 2: Mga Target na Take Profit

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

    # Bukas muna ng posisyong BUY
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"Posisyong BUY: #{buy_ticket}")

    # Mag-set ng SELL LIMIT bilang profit target
    # Kasalukuyang presyo: 1.0850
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
        print(f"Profit target #{ticket} sa {price}")
```

### Halimbawa 3: Pagbebenta sa Resistance Level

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

    # Kilalang resistance level
    resistance = 1.0900

    # Kasalukuyang presyo
    bid = await sugar.get_bid()

    # Maglagay lang ng order kung nasa ibaba ng resistance
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT sa resistance {resistance}: #{ticket}")

        # Layo sa resistance
        pips_away = (resistance - bid) / 0.0001
        print(f"Ang resistance ay {pips_away:.1f} pips ang layo")
    else:
        print("Nasa itaas na ng resistance level")
```

---

## Mga Karaniwang Mali

**Mali 1: Presyo sa ibaba ng kasalukuyang BID**
```python
# ERROR: Ang SELL LIMIT ay dapat nasa ITAAS ng kasalukuyang presyo
# Kasalukuyang BID: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Sa ibaba ng kasalukuyang presyo
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**Solusyon:** Siguraduhing ang limit price ay nasa itaas ng kasalukuyang BID
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (sa itaas ng kasalukuyan)
ticket = await sugar.sell_limit(price=limit_price)
```

**Mali 2: Pagkalito sa pagsasara ng BUY**
```python
# MALI: Ang akala ay isasara ng SELL LIMIT ang posisyong BUY
buy_ticket = await sugar.buy_market()

# HINDI nito isasara ang posisyong BUY
# Gumagawa ito ng BAGONG pending order na SELL LIMIT
sell_ticket = await sugar.sell_limit(price=1.0870)

# Para isara ang posisyong BUY, gamitin:
await sugar.close_position(buy_ticket)
```

**Mali 3: Masyadong malayo sa kasalukuyang presyo**
```python
# Maaaring hindi mapunan ang order kung masyadong malayo ang presyo
bid = await sugar.get_bid()  # 1.0850

# Naglalagay ng 500 pips sa itaas (maaaring hindi maabot kailanman)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# Nananatiling pending ang order nang matagal
```

**Solusyon:** Gumamit ng makatwirang price target
```python
bid = await sugar.get_bid()

# Makatwirang target: 20-50 pips sa itaas
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Mga Tip

**Tip 1: Grid selling strategy**
```python
# Maglagay ng maraming SELL LIMIT sa itaas ng kasalukuyang presyo
bid = await sugar.get_bid()

# Gumawa ng grid kada 10 pips
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Grid level {i}: {price}")
```

**Tip 2: Pagsamahin sa support/resistance**
```python
# Technical analysis: maglagay ng order sa resistance
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# Maglagay ng SELL LIMIT sa pinakamalapit na resistance sa itaas
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"Nailagay ang order sa resistance: {level}")
        break
```

---

## 📚 Tingnan Din

- [buy_limit](buy_limit.md) - Maglagay ng pending order na BUY LIMIT
- [sell_stop](sell_stop.md) - Maglagay ng pending order na SELL STOP
- [sell_market](sell_market.md) - Magbukas agad ng posisyong SELL
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SELL LIMIT na may SL/TP