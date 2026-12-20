# Isara ang Buong Posisyon (`close_position`)

> **Metodong Sugar:** Isang tawag lang — isasara ang buong bukas na posisyon gamit ang numero ng ticket nito.

**Impormasyon ng API:**

* **Metode:** `sugar.close_position(ticket: int)`
* **Ibinabalik:** `True` kung matagumpay na naisara, `False` kung hindi
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Oo | - | Numero ng ticket ng posisyong isasara |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `bool` | `True` kung naisara ang posisyon (return_code == 10009), `False` kung hindi |

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Isinasara ang buong posisyon ayon sa numero ng ticket
- Awtomatikong gumagawa ng kabaligtarang market order (BUY→SELL, SELL→BUY)
- Nagbabalik ng boolean na katayuan ng tagumpay
- Vine-validate ang return code mula sa terminal

**Mahahalagang asal:**

- Ang posisyong BUY ay isinasara gamit ang SELL sa presyong BID
- Ang posisyong SELL ay isinasara gamit ang BUY sa presyong ASK
- Nagbabalik ng `False` kung nabigo ang pagsasara (walang exception)
- Inaalis ang posisyon sa terminal kapag matagumpay

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.close_position()
    ↓ bumubuo ng OrderCloseRequest
MT5Service.close_order()
    ↓ tumatawag sa
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ Terminal ng MT5
```

**Kadena ng tawag:**

1. Gumagawa ang Sugar ng OrderCloseRequest na may ticket
2. Tinatawag ng Sugar ang Service.close_order()
3. Ipinapasa ng Service sa Account.order_close()
4. Ipinapadala ng Account ang gRPC request sa terminal
5. Gumagawa ang terminal ng kabaligtarang market order para isara ang posisyon
6. Sinusuri ng Sugar na return_code == 10009 (TRADE_RETCODE_DONE)
7. Nagbabalik ng `True` kapag tagumpay, `False` kapag nabigo

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## Kailan Gamitin

**Gamitin ang `close_position()` kapag:**

- Kailangan mong tuluyang lumabas sa posisyon
- Manu-manong kumukuha ng tubo o pinuputol ang lugi
- Biglaang pagsasara ng posisyon
- Paglilinis sa dulo ng sesyon ng trading

**Huwag gamitin kapag:**

- Gusto mong bahagyang isara (gamitin ang `close_position_partial()`)
- Gusto mong isara ang lahat ng posisyon (gamitin ang `close_all_positions()`)
- Naisara na ang posisyon

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Simpleng pagsasara ng posisyon

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buksan ang posisyon
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Position opened: #{ticket}")

    # Isara ang posisyon
    success = await sugar.close_position(ticket)

    if success:
        print(f"Position #{ticket} closed successfully")
    else:
        print(f"Failed to close position #{ticket}")
```

### Halimbawa 2: Isara kapag naabot ang target na tubo

```python
async def close_with_profit_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buksan ang posisyon
    ticket = await sugar.buy_market(volume=0.1)

    # Subaybayan ang profit
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Current profit: ${profit:.2f}")

        # Isara kung profit >= $50 o lugi >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Position closed at ${profit:.2f}")
                break
            else:
                print("Close failed, retrying...")

        await asyncio.sleep(5)
```

### Halimbawa 3: Isara ang maraming posisyon

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buksan ang maraming posisyon
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Position {i+1}: #{ticket}")

    # Isara ang bawat posisyon
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Closed #{ticket}")
        else:
            print(f"Failed #{ticket}")
```

---

## Karaniwang pagkakamali

**Pagkakamali 1: Hindi sinusuri ang halagang ibinabalik**
```python
# MALI: Inaakalang laging matagumpay ang pagsasara
await sugar.close_position(ticket)
# Maaaring bukas pa rin ang posisyon kung nabigo ang pagsasara!
```

**Solusyon:** Laging suriin ang halagang ibinabalik
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Position {ticket} failed to close")
    # Sagutin ang kabiguan (ulitin, mag-alert, atbp.)
```

**Pagkakamali 2: Sinusubukang isara ang posisyong naisara na**
```python
# Isara ang posisyon
await sugar.close_position(ticket)

# ERROR: Subukang isara muli
await sugar.close_position(ticket)  # Nagbabalik ng False
```

**Solusyon:** Subaybayan ang mga naisarang posisyon
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Mamaya: suriin bago isara
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**Pagkakamali 3: Binabalewala ang kondisyon ng market**
```python
# Sarado ang market tuwing weekend
success = await sugar.close_position(ticket)  # Nagbabalik ng False
```

**Solusyon:** Suriin ang oras ng market o mag-handle nang maayos
```python
success = await sugar.close_position(ticket)

if not success:
    # Maaaring sarado ang market, isyu sa koneksyon, atbp.
    print("Close failed - check market status")
```

---

## Mga Tip

**Tip 1: Gamitin ang try-except para mas ligtas sa error**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Position closed")
    else:
        print("Close returned False")

except Exception as e:
    print(f"Exception during close: {e}")
```

**Tip 2: Suriin ang floating profit bago isara**
```python
# Kunin ang huling profit bago isara
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Closed with profit: ${profit:.2f}")
```

**Tip 3: Isara ang posisyon ayon sa magic number ng strategy**
```python
# Kunin ang lahat ng posisyon
positions_data = await sugar._service.get_opened_orders()

# Isara lang ang posisyon na may partikular na magic
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Closed magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 Tingnan Din

- [close_all_positions](close_all_positions.md) — isara ang lahat ng bukas na posisyon
- [close_position_partial](close_position_partial.md) — bahagyang isara ang posisyon
- [buy_market](../4.%20Simple_Trading/buy_market.md) — magbukas ng posisyong BUY
- [sell_market](../4.%20Simple_Trading/sell_market.md) — magbukas ng posisyong SELL