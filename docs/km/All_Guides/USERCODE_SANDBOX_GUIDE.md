# មគ្គុទេសក៍ User Code Sandbox

## នេះជាអ្វី?

នេះជា **sandbox របស់អ្នក** សម្រាប់សរសេរកូដជួញ MT5 ផ្ទាល់ខ្លួនជា Python។ ការតភ្ជាប់បានរៀបរួចហើយ — អ្នកគ្រាន់តែបន្ថែមតក្កជួញរបស់អ្នក។

## 🏁 ចាប់ផ្តើមរហ័ស

1. **case ក្នុង `main.py` បើករួចហើយ**
   - បើក `examples/main.py`
   - Case "17" សម្រាប់ user code sandbox រួចរាល់

2. **បើក `examples/5_usercode/17_usercode.py`**
   - សរសេរកូដ ឬដក comment ឧទាហរណ៍

3. **រត់៖**
   ```bash
   cd examples
   python main.py usercode
   ```

ប៉ុណ្ណឹងហើយ។ កូដរបស់អ្នកនឹងរត់ជាមួយការតភ្ជាប់ MT5 ពេញ។

## របៀបប្រើ

### ជម្រើស 1៖ ដក comment ឧទាហរណ៍

ឯកសារមានឧទាហរណ៍ 5 ដែលប្រើបានភ្លាម៖

```python
# Example 1: Get account balance (Sugar - easiest)
# balance = await sugar.get_balance()
# print(f"Balance: {balance:.2f}")
```

ដក `#` ចេញដើម្បីបើក!

### ជម្រើស 2៖ សរសេរកូដផ្ទាល់ខ្លួន

ដាក់តក្ករបស់អ្នករវាងសញ្ញា៖

```python
# =================================================================
# YOUR CODE HERE
# =================================================================

# Your trading strategy here...

# TODO: Write your trading logic here
```

## ពាក្យបញ្ជាដែលមាន

រត់កូដដោយ៖

```bash
# From examples directory
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## អ្វីដែលបានកំណត់រួច

+ **ការតភ្ជាប់** — terminal MT5 ភ្ជាប់តាម gRPC

+ **ការកំណត់** — ផ្ទុកពី `examples/0_common/settings.json`

+ **account** — client gRPC កម្រិតទាប (MT5Account)

+ **service** — wrapper កម្រិតកណ្តាល (MT5Service)

+ **sugar** — Sugar API កម្រិតខ្ពស់ (MT5Sugar)

+ **async/await** — វិធីទាំងអស់ជា asynchronous

## 🧩 លាយកម្រិត API បានទេ?

**បាន!** អ្នកអាចប្រើកម្រិតទាំងបីក្នុងឯកសារតែមួយ៖

```python
# Low-level (direct gRPC protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Mid-level (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# High-level (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

អថេរទាំងបីមានក្នុងពេលតែមួយ៖

- `account` — គ្រប់គ្រងពេញ (gRPC protobuf)
- `service` — វិធីងាយស្រួល (ស្រទាប់ Service)
- `sugar` — ប្រើសាមញ្ញបំផុត (Sugar API)

## ឯកសារយោងរហ័ស

### យកព័ត៌មានគណនី

```python
# Sugar API (easiest)
balance = await sugar.get_balance()
print(f"Balance: {balance:.2f}")

# Service API (more details)
account_info = await service.get_account_summary()
print(f"Balance: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity:  {account_info.equity:.2f}")

# Account API (full control)
summary = await account.account_summary()
print(f"Balance: {summary.account_balance:.2f}")
```

### យកតម្លៃបច្ចុប្បន្ន

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### បើកពាក្យបញ្ជាទីផ្សារ

```python
# Sugar API (easiest)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order opened: #{ticket}")
except Exception as e:
    print(f"Order failed: {e}")

# With SL/TP in pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Calculate position size based on risk (2% with 50 pip SL)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### ដាក់ពាក្យបញ្ជារង់ចាំ

```python
# Buy Limit with absolute price and SL/TP in pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop with absolute price
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit with absolute price and SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### យកទីតាំងបើក

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"Open positions: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Profit: {pos.profit:.2f}")

# Service API with filters
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### បិទទីតាំង

```python
# Close specific position
await sugar.close_position(ticket)

# Close all positions for symbol
await sugar.close_all_positions("EURUSD")

# Close all positions (all symbols)
await sugar.close_all_positions()
```

### កែទីតាំង

```python
# Modify SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Modify only Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# Modify only Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### គណនាទំហំទីតាំង

```python
# Calculate position size based on risk
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Volume for 2% risk with 20 pip SL: {volume:.2f} lot")

# Then use calculated volume
ticket = await sugar.buy_market("EURUSD", volume)
```

## កូដត្រឡប់ (RetCodes)

**ពិនិត្យ `returned_code` ជានិច្ច បន្ទាប់ពីប្រតិបត្តិការជួញ!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Build request
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Market order (price will be filled by broker)
    # ... other fields
)

result = await service.place_order(request)

# Check RetCode
if result.returned_code == 10009:  # Success for market orders
    print(f"[OK] Order opened: #{result.order}")
elif result.returned_code == 10008:  # Success for pending orders
    print(f"[OK] Pending order placed: #{result.order}")
else:
    print(f"[X] Order failed: {result.comment} (code {result.returned_code})")
```

**RetCode ញឹកញាប់៖**

- `10009` — ពាក្យបញ្ជាទីផ្សារប្រតិបត្តិបាន
- `10008` — ពាក្យបញ្ជារង់ចាំបានដាក់
- `10019` — លុយមិនគ្រប់ (margin មិនគ្រប់)
- `10016` — stop មិនត្រឹមត្រូវ (SL/TP ជិតតម្លៃពេក)
- `10018` — ទីផ្សារបិទ

បញ្ជីពេញ៖ [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ ការដោះស្រាយកំហុស

PyMT5 ប្រើ exception របស់ Python សម្រាប់កំហុស៖

### 1. កំហុសតភ្ជាប់ / បណ្តាញ

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Connection or network error: {e}")
    return
```

### 2. កំហុសប្រតិបត្តិការជួញ (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade rejected: {result.comment}")
```

**ពិនិត្យទាំងពីរជានិច្ច!**

### លំនាំណែនាំ៖

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Success: Order #{result.order}")
    else:
        print(f"[X] Failed: {result.comment} (code: {result.returned_code})")

except Exception as e:
    print(f"[X] Error: {e}")
```

## 📝 ឯកសារ

- [ទិដ្ឋភាពទូទៅសំខាន់ MT5Account](../MT5Account/MT5Account.Master.Overview.md) — ឯកសារយោង API ពេញ (43 វិធី)
- [ទិដ្ឋភាពទូទៅ MT5Service](../MT5Service/MT5Service.Overview.md) — wrapper កម្រិតកណ្តាល (37 វិធី)
- [ទិដ្ឋភាពទូទៅសំខាន់ MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md) — Sugar API កម្រិតខ្ពស់ (62 វិធី + 7 property)
- [ឯកសារយោងការប្រើ ENUM](ENUMS_USAGE_REFERENCE.md) — ENUM ទាំងអស់នៅកន្លែងតែមួយ

## 🔑 ការកំណត់

ការកំណត់អានពី `examples/0_common/settings.json` តាម `load_settings()` — នេះជាការកំណត់តែមួយដែលឧទាហរណ៍ប្រើ (គ្មានស្រទាប់ `.env`)។

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

ចាំបាច់៖ `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`។ `api_key` ជាជម្រើស — បើគ្មាន វាយកអថេរបរិស្ថាន `MRPC_API_KEY` រួចធ្លាក់ទៅ `"TRIAL"`។

មើល [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) សម្រាប់អ្នកផ្ទុក។

## គន្លឹះ

1. **ចាប់ផ្តើមសាមញ្ញ** — ដក comment ម្តងមួយឧទាហរណ៍

2. **ប្រើ Sugar API** — វិធីដូច `buy_market_with_pips()` និង `calculate_position_size()` ងាយជាងកម្រិតទាប

3. **ពិនិត្យ returned_code** — ផ្ទៀងផ្ទាត់ប្រតិបត្តិការជួញជានិច្ច (10009 = ជោគជ័យ)

4. **សាកលើ demo** — ប្រាកដថាអ្នកប្រើគណនី demo សិន

5. **អានឯកសារ** — [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) ពន្យល់កូដកំហុសទាំងអស់

6. **ប្រើ async/await** — វិធីទាំងអស់ជា asynchronous

7. **type hint** — ប្រើ autocomplete របស់ IDE ដើម្បីសរសេរបានលឿន

8. **មើលឧទាហរណ៍** — ថត `examples/` មានឧទាហរណ៍ដែលរត់បានជាង 15

## កំហុសញឹកញាប់

[X] **ភ្លេច await**
```python
balance = sugar.get_balance()  # DON'T forget await!
```

[+] **ប្រើ await ជានិច្ច**
```python
balance = await sugar.get_balance()
```

[X] **មិនពិនិត្យ exception**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # No try/except!
```

[+] **ដោះស្រាយ exception ជានិច្ច**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order opened: #{ticket}")
except Exception as e:
    print(f"Error: {e}")
```

[X] **មិនពិនិត្យ returned_code**
```python
result = await service.place_order(request)
# Assuming it's success!
```

[+] **ពិនិត្យ returned_code សម្រាប់ប្រតិបត្តិការជួញ**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade failed: {result.comment}")
    return
```

## សុំជំនួយ

- **ប្រភេទ protobuf**៖ មើលថត `package/MetaRpcMT5/` សម្រាប់និយមន័យ protobuf ទាំងអស់
- **កូដកំហុស**៖ មើល [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **ឧទាហរណ៍**៖ មើលថត `examples/` សម្រាប់កូដដែលរត់បាន
- **ឯកសារ API**៖ មើលថត docs សម្រាប់ឯកសារយោងពេញ

## ឧទាហរណ៍៖ យុទ្ធសាស្ត្រជួញពេញ

នេះជាឧទាហរណ៍ពេញដែលបង្ហាញការដោះស្រាយកំហុសត្រឹមត្រូវ៖

```python
async def run_user_code():
    """Your sandbox function - write your code here!"""

    try:
        # Load configuration
        config = load_settings()
    except Exception as e:
        print(f"Config error: {e}")
        return

    try:
        # Connect to MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Connection error: {e}")
        return

    # Create service and sugar wrappers
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Get account information
    try:
        balance = await sugar.get_balance()
        print(f"Balance: {balance:.2f}")
    except Exception as e:
        print(f"Balance error: {e}")
        return

    # Calculate position size based on risk (1% with 50 pip SL)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Position size error: {e}")
        return

    # Open position with calculated volume
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Position opened: #{ticket} with {volume:.2f} lot")
    except Exception as e:
        print(f"Order error: {e}")
        return

    print("Strategy execution completed!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**សូមជួញដោយរីករាយ!**
