# Maglagay ng SELL LIMIT na may SL/TP (`sell_limit_with_sltp`)

> **Metodong Sugar:** Naglalagay ng pending order na SELL LIMIT na may Stop Loss at Take Profit.

**Impormasyon ng API:**

* **Metode:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Ibinabalik:** Numero ng ticket ng order (`int`)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def sell_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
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
| `sl` | `Optional[float]` | Hindi | `None` | Presyo ng Stop Loss (absolute price) |
| `tp` | `Optional[float]` | Hindi | `None` | Presyo ng Take Profit (absolute price) |
| `sl_pips` | `Optional[float]` | Hindi | `None` | Stop Loss sa pips mula sa entry (alternatibo sa sl) |
| `tp_pips` | `Optional[float]` | Hindi | `None` | Take Profit sa pips mula sa entry (alternatibo sa tp) |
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

- Naglalagay ng SELL LIMIT order sa itaas ng kasalukuyang presyo
- Nagse-set ng SL/TP sa pending order
- Kapag napuno ang order, awtomatikong aktibo ang SL/TP
- Suportado ang absolute price at pips mula sa entry

**Mahahalagang asal:**

- Ang presyo ng SELL LIMIT ay dapat nasa ITAAS ng kasalukuyang BID
- Kinakalkula ang SL/TP mula sa entry price (hindi sa kasalukuyang presyo)
- SELL: ang SL ay nasa itaas ng entry, ang TP ay nasa ibaba ng entry
- Gumagamit ang kalkulasyon ng pips ng entry price bilang sanggunian
- Nananatiling pending ang order hanggang maabot ang presyo

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.sell_limit_with_sltp()
    ↓ kung may pips, kumukuha ng
MT5Sugar.get_symbol_info()
    ↓ kinakalkula ang SL/TP mula sa entry price
    ↓ gumagawa ng OrderSendRequest na may SL/TP
MT5Service.place_order()
    ↓ tumatawag sa
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal ng MT5
```

**Kadena ng tawag:**

1. Vine-validate ng Sugar ang entry price parameter
2. Kung may sl_pips o tp_pips, kinukuha ang symbol info para sa point value
3. Kinakalkula ang SL/TP mula sa entry price: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. Binubuo ang OrderSendRequest na may TMT5_ORDER_TYPE_SELL_LIMIT at SL/TP
5. Ipinapadala ang order sa Service → Account → gRPC
6. Ibinabalik ang ticket ng order; nananatiling pending ang order

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kailan Gamitin

**Gamitin ang `sell_limit_with_sltp()` kapag:**

- Gusto mong magbenta sa mas mataas na presyo na may awtomatikong risk management
- Nagpaplano ng entry na may naka-set na SL/TP
- Sell the rally strategy na may proteksyon
- Nagse-set up ng order bago gumalaw ang market

**Huwag gamitin kapag:**

- Kailangan mo ng agarang entry (gamitin ang `sell_market_with_sltp()`)
- Gusto mong i-modify ang SL/TP pagkatapos mapuno ang order
- Maaaring hindi kailanman maabot ng presyo ang limit level

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Sell Rally na may Proteksyon sa Pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Kasalukuyang BID: 1.0850
    # Maglagay ng SELL LIMIT sa 1.0870 na may SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pips sa itaas ng entry na 1.0870
        tp_pips=100,  # 100 pips sa ibaba ng entry na 1.0870
        comment="Sell rally protected"
    )

    print(f"Order na SELL LIMIT: #{ticket} sa 1.0870")
    print(f"Kapag napuno: SL=1.0920, TP=1.0770")
```

### Halimbawa 2: Entry sa Resistance Level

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

    # Resistance sa 1.0900
    resistance = 1.0900

    # Maglagay ng SELL LIMIT sa resistance na may absolute SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL na 30 pips sa itaas ng resistance
        tp=resistance - 0.0100,  # TP na 100 pips sa ibaba
        comment="Resistance rejection"
    )

    print(f"Order sa resistance {resistance}: #{ticket}")
```

### Halimbawa 3: Profit Target Ladder

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Bukas muna ng SELL position
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Pagkatapos ay maglagay ng SELL LIMIT bilang profit target
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: isara 0.1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: isara 0.1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: isara 0.1, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"Profit target #{ticket} sa {entry}")
```

---

## Mga Karaniwang Mali

**Mali 1: Entry price sa ibaba ng kasalukuyang BID**
```python
# ERROR: Ang SELL LIMIT ay dapat nasa ITAAS ng kasalukuyang presyo
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Sa ibaba ng kasalukuyang BID
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Solusyon:** Siguraduhing ang limit price ay nasa itaas ng kasalukuyang BID
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (sa itaas)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Mali 2: Mali ang direksyon ng SL/TP para sa SELL**
```python
# ERROR: SL sa ibaba ng entry, TP sa itaas ng entry (baliktad!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # MALI: Sa ibaba ng entry
    tp=1.0900   # MALI: Sa itaas ng entry
)
```

**Solusyon:** SELL = SL sa itaas, TP sa ibaba
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Sa itaas ng entry (1.0920)
    tp=entry - 0.0100   # Sa ibaba ng entry (1.0770)
)
```

**Mali 3: Kalkulasyon mula sa kasalukuyang presyo imbes na entry**
```python
# MALI: SL/TP relative sa kasalukuyan, hindi sa entry
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # MALI: Mula sa kasalukuyan (1.0900)
    tp=bid - 0.0100   # MALI: Mula sa kasalukuyan (1.0750)
)
# Kapag napuno sa 1.0870, ang SL ay 30 pips lang ang layo!
```

**Solusyon:** Gumamit ng pips o kalkulahin mula sa entry price
```python
entry = 1.0870

# Opsyon 1: Gumamit ng pips (awtomatiko)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pips mula sa entry
    tp_pips=100   # 100 pips mula sa entry
)

# Opsyon 2: Kalkulahin mula sa entry
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Mula sa entry
    tp=entry - 0.0100   # Mula sa entry
)
```

---

## Mga Tip

**Tip 1: Mag-pre-place ng order sa mga pangunahing level**
```python
# Maglagay ng order bago maabot ng market ang resistance
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"Naglagay ng {len(tickets)} resistance order")
```

**Tip 2: Dynamic SL base sa layo ng entry**
```python
# Mas makitid na SL para sa mas malapit na target
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Malapit na target = makitid na SL
    (1.0880, 40),  # Katamtamang target = katamtamang SL
    (1.0900, 50)   # Malayong target = mas malawak na SL
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**Tip 3: Pagsamahin sa position scaling**
```python
# Bukas ng maliit na posisyon, magdagdag gamit ang limit
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Magdagdag kung tumaas ang presyo sa resistance
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips sa itaas
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"Initial: #{initial}, Add-on: #{add_on}")
```

---

## 📚 Tingnan Din

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT na may SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) - SELL sa market na may SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SELL LIMIT nang walang SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - I-modify ang SL/TP pagkatapos mapuno