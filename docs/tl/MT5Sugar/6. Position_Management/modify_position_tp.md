# Baguhin ang Take Profit ng Posisyon Lamang (`modify_position_tp`)

> **Metodong Sugar:** Maginhawang paraan — baguhin lang ang Take Profit ng posisyon, hindi kasama ang Stop Loss.

**Impormasyon ng API:**

* **Metode:** `sugar.modify_position_tp(ticket, tp)`
* **Ibinabalik:** `True` kung matagumpay ang pagbabago, `False` kung hindi
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Oo | - | Numero ng ticket ng posisyon |
| `tp` | `float` | Oo | - | Bagong presyo ng Take Profit |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `bool` | `True` kung matagumpay ang pagbabago (return_code == 10009), `False` kung hindi |

**Maaaring mag-throw ng:**
- `ValueError` kung hindi nahanap ang posisyon para sa ticket

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Binabago lamang ang presyo ng Take Profit
- Pinapanatili ang Stop Loss
- Babalot sa `modify_position_sltp()`
- Mas malinaw na syntax kung TP lang ang babaguhin

**Mahahalagang asal:**

- Hindi nagbabago ang Stop Loss
- Dapat sumunod sa minimum stop level ng broker
- Ang TP ay dapat wasto para sa direksyon ng posisyon
- Sa loob ay tumatawag sa `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.modify_position_tp()
    ↓ tumatawag sa
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ kumukuha ng posisyon
MT5Service.get_opened_orders()
    ↓ bumubuo ng OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ Terminal ng MT5
```

**Kadena ng tawag:**

1. Tinatawag ng Sugar ang `modify_position_sltp()` na may `tp` at `sl=None`
2. Tingnan ang [modify_position_sltp](modify_position_sltp.md) para sa buong kadena
3. Pinapanatili ang kasalukuyang Stop Loss mula sa posisyon

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Panloob na tawag: `src/pymt5/mt5_sugar.py:1196`

---

## Kailan Gamitin

**Gamitin ang `modify_position_tp()` kapag:**

- Take Profit lang ang kailangang baguhin
- Pinapahaba ang target na tubo
- Magdadagdag ng TP sa posisyong walang TP pa
- Dapat manatiling pareho ang Stop Loss

**Huwag gamitin kapag:**

- Parehong SL at TP ang babaguhin (gamitin ang `modify_position_sltp()`)
- SL lang ang babaguhin (gamitin ang `modify_position_sl()`)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Magdagdag ng TP sa posisyon

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    print(f"Nabuksan ang posisyon: #{ticket} na may SL lamang")

    entry = 1.0850
    tp_price = entry + 0.0100

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Naidagdag ang TP sa {tp_price}")
```

### Halimbawa 2: Pahabain ang target na tubo

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"Unang TP: {initial_tp} (50 pips)")

    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"Pinalawig ang TP sa {new_tp} (100 pips)")
```

### Halimbawa 3: Dynamic na TP batay sa volatility

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    spread = await sugar.get_spread()
    volatility_multiplier = 3

    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Naka-set ang dynamic TP sa {tp_price}")
        print(f"Distansya ng TP: {tp_distance:.5f}")
```

---

## Karaniwang Pagkakamali

**Pagkakamali 1: Nakalimutang hindi nagbabago ang SL**
```python
await sugar.modify_position_tp(ticket, tp=1.0950)
# Ang SL sa 1.0800 ay nananatili
```

**Solusyon:** Gamitin ang `modify_position_sltp()` para sa pareho
```python
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Pagkakamali 2: Mali ang direksyon ng TP**
```python
ticket = await sugar.buy_market()

# ERROR: TP sa ibaba ng entry
await sugar.modify_position_tp(ticket, tp=1.0800)
```

**Solusyon:** BUY — TP sa itaas ng entry
```python
await sugar.modify_position_tp(ticket, tp=1.0950)
```

**Pagkakamali 3: Masyadong malapit ang TP**
```python
bid = await sugar.get_bid()

# ERROR: 2 pips lang ang layo (minimum ng broker ay 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
```

**Solusyon:** Sundin ang minimum stop level ng broker
```python
bid = await sugar.get_bid()
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## Mga Tip

**Tip 1: Alisin ang TP sa pamamagitan ng 0**
```python
await sugar.modify_position_tp(ticket, tp=0.0)
```

**Tip 2: Iangkop ang TP ayon sa laki ng posisyon**
```python
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        tp = pos.price_open + 0.0050
    else:
        tp = pos.price_open + 0.0100

    if pos.type == 0:
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**Tip 3: Unti-unting pagpapalaki ng TP**
```python
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]

for new_tp in tps:
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"Pinalawig ang TP sa {new_tp}")
```

---

## 📚 Tingnan Din

- [modify_position_sl](modify_position_sl.md) — baguhin ang Stop Loss lamang
- [modify_position_sltp](modify_position_sltp.md) — baguhin ang SL at TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — magbukas na may SL/TP
- [close_position](close_position.md) — isara ang posisyon