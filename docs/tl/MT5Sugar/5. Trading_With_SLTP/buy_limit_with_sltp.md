# Maglagay ng BUY LIMIT na may SL/TP (`buy_limit_with_sltp`)

> **Metodong Sugar:** Naglalagay ng pending order na BUY LIMIT na may Stop Loss at Take Profit.

**Impormasyon ng API:**

* **Metode:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Ibinabalik:** Numero ng ticket ng order (`int`)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def buy_limit_with_sltp(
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
| `price` | `float` | Oo | `0.0` | Limit price (dapat nasa IBABA ng kasalukuyang ASK) |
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

- Naglalagay ng BUY LIMIT order sa ibaba ng kasalukuyang presyo
- Nagse-set ng SL/TP sa pending order
- Kapag napuno ang order, awtomatikong aktibo ang SL/TP
- Suportado ang absolute price at pips mula sa entry

**Mahahalagang asal:**

- Ang presyo ng BUY LIMIT ay dapat nasa IBABA ng kasalukuyang ASK
- Kinakalkula ang SL/TP mula sa entry price (hindi sa kasalukuyang presyo)
- BUY: ang SL ay nasa ibaba ng entry, ang TP ay nasa itaas ng entry
- Gumagamit ang kalkulasyon ng pips ng entry price bilang sanggunian
- Nananatiling pending ang order hanggang maabot ang presyo

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.buy_limit_with_sltp()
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
3. Kinakalkula ang SL/TP mula sa entry price: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. Binubuo ang OrderSendRequest na may TMT5_ORDER_TYPE_BUY_LIMIT at SL/TP
5. Ipinapadala ang order sa Service → Account → gRPC
6. Ibinabalik ang ticket ng order; nananatiling pending ang order

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kailan Gamitin

**Gamitin ang `buy_limit_with_sltp()` kapag:**

- Gusto mong bumili sa mas mababang presyo na may awtomatikong risk management
- Nagpaplano ng entry na may naka-set na SL/TP
- Buy the dip strategy na may proteksyon
- Nagse-set up ng order bago gumalaw ang market

**Huwag gamitin kapag:**

- Kailangan mo ng agarang entry (gamitin ang `buy_market_with_sltp()`)
- Gusto mong i-modify ang SL/TP pagkatapos mapuno ang order
- Maaaring hindi kailanman maabot ng presyo ang limit level

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Buy Dip na may Proteksyon sa Pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Kasalukuyang ASK: 1.0850
    # Maglagay ng BUY LIMIT sa 1.0840 na may SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pips sa ibaba ng entry na 1.0840
        tp_pips=100,  # 100 pips sa itaas ng entry na 1.0840
        comment="Buy dip protected"
    )

    print(f"Order na BUY LIMIT: #{ticket} sa 1.0840")
    print(f"Kapag napuno: SL=1.0790, TP=1.0940")
```

### Halimbawa 2: Entry sa Support Level

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Support sa 1.0820
    support = 1.0820

    # Maglagay ng BUY LIMIT sa support na may absolute SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL na 30 pips sa ibaba ng support
        tp=support + 0.0100,  # TP na 100 pips sa itaas
        comment="Support bounce"
    )

    print(f"Order sa support {support}: #{ticket}")
```

### Halimbawa 3: Grid Trading na may Proteksyon

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Kasalukuyang ASK: 1.0850
    # Maglagay ng grid ng BUY LIMIT sa ibaba
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"Grid order #{ticket} sa {entry_price}")

    print(f"Kabuuang grid order: {len(tickets)}")
```

---

## Mga Karaniwang Mali

**Mali 1: Gumagamit ng kasalukuyang presyo para sa kalkulasyon ng SL/TP**
```python
# MALI: Kinakalkula ang SL/TP mula sa kasalukuyang presyo
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# ERROR: Dapat ang SL/TP ay relative sa entry (1.0840), hindi sa kasalukuyan (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # MALI: Base sa kasalukuyang presyo
    tp=ask + 0.0100   # MALI: Base sa kasalukuyang presyo
)
```

**Solusyon:** Kalkulahin ang SL/TP mula sa entry price o gumamit ng pips
```python
entry_price = 1.0840

# Opsyon 1: Gumamit ng pips (awtomatikong kalkulasyon mula sa entry)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Opsyon 2: Kalkulahin mula sa entry price
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # Mula sa entry
    tp=entry_price + 0.0100   # Mula sa entry
)
```

**Mali 2: Entry price sa itaas ng kasalukuyang ASK**
```python
# ERROR: Ang BUY LIMIT ay dapat nasa IBABA ng kasalukuyang presyo
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Sa itaas ng kasalukuyang ASK
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Solusyon:** Siguraduhing ang limit price ay nasa ibaba ng kasalukuyang ASK
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (sa ibaba)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Mali 3: Nakalimutan ang direksyon ng SL/TP**
```python
# ERROR: SL sa itaas ng entry, TP sa ibaba ng entry (baliktad!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # MALI: Sa itaas ng entry
    tp=1.0830   # MALI: Sa ibaba ng entry
)
```

**Solusyon:** BUY = SL sa ibaba, TP sa itaas
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # Sa ibaba ng entry
    tp=entry + 0.0100   # Sa itaas ng entry
)
```

---

## Mga Tip

**Tip 1: Gumamit ng pips para malinis ang order**
```python
# Awtomatikong kinakalkula ng pips ang tamang SL/TP mula sa entry
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # Magiging 1.0790
    tp_pips=100,  # Magiging 1.0940
    comment="Clean setup"
)
```

**Tip 2: Maglagay ng order bago dumating sa kilalang level**
```python
# Economic calendar: support sa 1.0820
# Maglagay ng order bago maabot ng market ang level
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# Maghihintay ang order hanggang bumaba sa 1.0820
```

**Tip 3: Suriin mamaya ang status ng order**
```python
# Maglagay ng order
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Mamaya: suriin kung napuno na
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Napuno na ang order #{ticket} at naging posisyon na")
        break

if not filled:
    print(f"Pending pa ang order #{ticket}")
```

---

## 📚 Tingnan Din

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT na may SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) - BUY sa market na may SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - BUY LIMIT nang walang SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - I-modify ang SL/TP pagkatapos mapuno