# បិទទីតាំងទាំងស្រុង (`close_position`)

> **វិធី Sugar៖** បិទទីតាំងបើកតាមលេខ ticket ក្នុងការហៅតែមួយ។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.close_position(ticket: int)`
* **ត្រឡប់៖** `True` បើបិទបាន `False` បើមិនបាន
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | បាទ | - | លេខ ticket ទីតាំងដែលត្រូវបិទ |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `bool` | `True` បើទីតាំងបានបិទ (`return_code == 10009`) បើមិនដូច្នោះ `False` |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- បិទទីតាំងទាំងមូលតាមលេខ ticket
- បង្កើត order ទីផ្សារផ្ទុយដោយស្វ័យប្រវត្តិ (BUY→SELL, SELL→BUY)
- ត្រឡប់ស្ថានភាពជោគជ័យជា `bool`
- ផ្ទៀងផ្ទាត់ `return_code` ពី terminal

**ឥរិយាបថសំខាន់៖**

- ទីតាំង BUY បិទដោយ SELL តាមតម្លៃ bid
- ទីតាំង SELL បិទដោយ BUY តាមតម្លៃ ask
- ត្រឡប់ `False` បើបិទមិនបាន (មិនបោះ exception)
- ទីតាំងត្រូវដកចេញពី terminal ពេលជោគជ័យ

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.close_position()
    ↓ builds OrderCloseRequest
MT5Service.close_order()
    ↓ calls
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. Sugar បង្កើត `OrderCloseRequest` ជាមួយ ticket
2. Sugar ហៅ `Service.close_order()`
3. Service បញ្ជូនទៅ `Account.order_close()`
4. Account ផ្ញើសំណើ gRPC ទៅ terminal
5. Terminal បង្កើត order ទីផ្សារផ្ទុយ ដើម្បីបិទទីតាំង
6. Sugar ពិនិត្យ `return_code == 10009` (`TRADE_RETCODE_DONE`)
7. ត្រឡប់ `True` ពេលជោគជ័យ `False` ពេលបរាជ័យ

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1141`
- Service៖ `src/pymt5/mt5_service.py:996`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## ពេលណាគួរប្រើ

**ប្រើ `close_position()` ពេល៖**

- អ្នកត្រូវចេញពីទីតាំងទាំងស្រុង
- យកចំណេញ ឬកាត់ខាតដោយដៃ
- បិទទីតាំងបន្ទាន់
- សម្អាតចុងសម័យជួញដូរ

**កុំប្រើពេល៖**

- អ្នកចង់បិទមួយផ្នែក (ប្រើ `close_position_partial()`)
- អ្នកចង់បិទទីតាំងទាំងអស់ (ប្រើ `close_all_positions()`)
- ទីតាំងបានបិទរួចហើយ

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ បិទទីតាំងធម្មតា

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

    # Open position
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Position opened: #{ticket}")

    # Close position
    success = await sugar.close_position(ticket)

    if success:
        print(f"Position #{ticket} closed successfully")
    else:
        print(f"Failed to close position #{ticket}")
```

### ឧទាហរណ៍ 2៖ បិទដោយពិនិត្យចំណេញ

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

    # Open position
    ticket = await sugar.buy_market(volume=0.1)

    # Monitor profit
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Current profit: ${profit:.2f}")

        # Close if profit >= $50 or loss >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Position closed at ${profit:.2f}")
                break
            else:
                print("Close failed, retrying...")

        await asyncio.sleep(5)
```

### ឧទាហរណ៍ 3៖ បិទទីតាំងច្រើន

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

    # Open multiple positions
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Position {i+1}: #{ticket}")

    # Close each position
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Closed #{ticket}")
        else:
            print(f"Failed #{ticket}")
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ មិនពិនិត្យតម្លៃត្រឡប់**
```python
# BAD: Assuming close always succeeds
await sugar.close_position(ticket)
# Position may still be open if close failed!
```

**ដំណោះស្រាយ៖** ពិនិត្យតម្លៃត្រឡប់ជានិច្ច
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Position {ticket} failed to close")
    # Handle failure (retry, alert, etc.)
```

**កំហុស 2៖ ព្យាយាមបិទទីតាំងដែលបានបិទរួច**
```python
# Close position
await sugar.close_position(ticket)

# ERROR: Trying to close again
await sugar.close_position(ticket)  # Returns False
```

**ដំណោះស្រាយ៖** តាមដានទីតាំងដែលបានបិទ
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Later: check before closing
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**កំហុស 3៖ មិនគិតស្ថានភាពទីផ្សារ**
```python
# Market closed on weekend
success = await sugar.close_position(ticket)  # Returns False
```

**ដំណោះស្រាយ៖** ពិនិត្យម៉ោងទីផ្សារ ឬដោះស្រាយឱ្យសមរម្យ
```python
success = await sugar.close_position(ticket)

if not success:
    # Could be market closed, connection issue, etc.
    print("Close failed - check market status")
```

---

## គន្លឹះ

**គន្លឹះ 1៖ ប្រើ try-except ដើម្បីឱ្យរឹងមាំ**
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

**គន្លឹះ 2៖ ផ្សំជាមួយការពិនិត្យចំណេញទីតាំង**
```python
# Get final profit before closing
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Closed with profit: ${profit:.2f}")
```

**គន្លឹះ 3៖ បិទទីតាំងតាម magic**
```python
# Get all positions
positions_data = await sugar._service.get_opened_orders()

# Close only positions with specific magic
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Closed magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 មើលផងដែរ

- [close_all_positions](close_all_positions.md) — បិទទីតាំងបើកទាំងអស់
- [close_position_partial](close_position_partial.md) — បិទទីតាំងមួយផ្នែក
- [buy_market](../4.%20Simple_Trading/buy_market.md) — បើកទីតាំង BUY
- [sell_market](../4.%20Simple_Trading/sell_market.md) — បើកទីតាំង SELL
