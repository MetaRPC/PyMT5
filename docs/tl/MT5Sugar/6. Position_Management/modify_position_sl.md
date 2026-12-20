# Baguhin ang Stop Loss ng Posisyon Lamang (`modify_position_sl`)

> **Metodong Sugar:** Maginhawang paraan — baguhin lang ang Stop Loss ng posisyon, hindi kasama ang Take Profit.

**Impormasyon ng API:**

* **Metode:** `sugar.modify_position_sl(ticket, sl)`
* **Ibinabalik:** `True` kung matagumpay ang pagbabago, `False` kung hindi
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Oo | - | Numero ng ticket ng posisyon |
| `sl` | `float` | Oo | - | Bagong presyo ng Stop Loss |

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

- Binabago lamang ang presyo ng Stop Loss
- Pinapanatili ang Take Profit
- Babalot sa `modify_position_sltp()`
- Mas malinaw na syntax kung SL lang ang babaguhin

**Mahahalagang asal:**

- Hindi nagbabago ang Take Profit
- Dapat sumunod sa minimum stop level ng broker
- Ang SL ay dapat wasto para sa direksyon ng posisyon
- Sa loob ay tumatawag sa `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.modify_position_sl()
    ↓ tumatawag sa
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ kumukuha ng posisyon
MT5Service.get_opened_orders()
    ↓ bumubuo ng OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ Terminal ng MT5
```

**Kadena ng tawag:**

1. Tinatawag ng Sugar ang `modify_position_sltp()` na may `sl` at `tp=None`
2. Tingnan ang [modify_position_sltp](modify_position_sltp.md) para sa buong kadena
3. Pinapanatili ang kasalukuyang Take Profit mula sa posisyon

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Panloob na tawag: `src/pymt5/mt5_sugar.py:1196`

---

## Kailan Gamitin

**Gamitin ang `modify_position_sl()` kapag:**

- Stop Loss lang ang kailangang baguhin
- May trailing stop na estratehiya
- Ililipat ang SL sa breakeven (walang lugi)
- Dapat manatiling pareho ang Take Profit

**Huwag gamitin kapag:**

- Parehong SL at TP ang babaguhin (gamitin ang `modify_position_sltp()`)
- TP lang ang babaguhin (gamitin ang `modify_position_tp()`)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Ilipat ang SL sa breakeven

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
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
        tp_pips=100
    )

    entry_price = await sugar.get_ask()

    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"Nailipat ang SL sa breakeven: {entry_price}")
                break

        await asyncio.sleep(5)
```

### Halimbawa 2: Higpitan ang Stop Loss

```python
async def tighten_sl():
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
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050

    print(f"Unang SL: {initial_sl}")

    await asyncio.sleep(300)

    new_sl = entry - 0.0030
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"Naihigpit ang SL sa: {new_sl}")
```

### Halimbawa 3: Simpleng trailing stop

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030

    current_sl = entry - 0.0050
    await sugar.modify_position_sl(ticket, sl=current_sl)

    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"Na-trail ang SL sa: {new_sl:.5f}")

        await asyncio.sleep(5)
```

---

## Karaniwang Pagkakamali

**Pagkakamali 1: Nakalimutang hindi nagbabago ang TP**
```python
# Kung ang TP ay 1.0950, mananatili ito sa 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)
```

**Solusyon:** Gamitin ang `modify_position_sltp()` kung parehong SL at TP
```python
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**Pagkakamali 2: Mali ang direksyon ng SL**
```python
ticket = await sugar.buy_market()

# ERROR: SL sa itaas ng entry
await sugar.modify_position_sl(ticket, sl=1.0900)
```

**Solusyon:** BUY — SL sa ibaba ng entry
```python
await sugar.modify_position_sl(ticket, sl=1.0800)
```

**Pagkakamali 3: Hindi sinusuri kung matagumpay ang pagbabago**
```python
await sugar.modify_position_sl(ticket, sl=1.0800)
# Maaaring hindi nagbago ang SL kung nabigo
```

**Solusyon:** Suriin ang halagang ibinabalik
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("Nabigo ang pagbabago ng SL")
```

---

## Mga Tip

**Tip 1: Alisin ang SL sa pamamagitan ng 0**
```python
await sugar.modify_position_sl(ticket, sl=0.0)
```

**Tip 2: Panggrupong pagbabago ng SL para sa lahat ng posisyon**
```python
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Nailipat sa breakeven ang posisyon #{pos.ticket}")
```

**Tip 3: Unti-unting paghigpit ng SL**
```python
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]

for new_sl in stops:
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"Naihigpit ang SL sa {new_sl}")
```

---

## 📚 Tingnan Din

- [modify_position_tp](modify_position_tp.md) — baguhin ang Take Profit lamang
- [modify_position_sltp](modify_position_sltp.md) — baguhin ang SL at TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — magbukas na may SL/TP
- [close_position](close_position.md) — isara ang posisyon