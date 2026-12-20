# User Code Sandbox گائیڈ

## یہ کیا ہے؟

یہ Python میں اپنی custom MT5 ٹریڈنگ code لکھنے کے لیے **آپ کا sandbox** ہے۔ کنکشن سیٹ اپ پہلے سے ہو چکا — آپ صرف اپنی ٹریڈنگ logic شامل کریں!

## 🏁 فوری آغاز

1. **Case پہلے سے main.py میں فعال**
   - `examples/main.py` کھولیں
   - user code sandbox کے لیے Case "17" تیار ہے

2. **`examples/5_usercode/17_usercode.py` کھولیں**
   - اپنا code لکھیں یا examples uncomment کریں

3. **چلائیں:**
   ```bash
   cd examples
   python main.py usercode
   ```

بس! آپ کا code مکمل MT5 کنکشن کے ساتھ چلے گا۔

## استعمال کیسے کریں

### آپشن 1: Examples uncomment کریں

فائل میں 5 تیار examples ہیں:

```python
# Example 1: اکاؤنٹ balance (Sugar - سب سے آسان)
# balance = await sugar.get_balance()
# print(f"Balance: {balance:.2f}")
```

فعال کرنے کے لیے `#` ہٹائیں!

### آپشن 2: اپنا code لکھیں

markers کے درمیان logic شامل کریں:

```python
# =================================================================
# YOUR CODE HERE
# =================================================================

# آپ کی trading strategy یہاں...

# TODO: اپنی trading logic یہاں لکھیں
```

## دستیاب کمانڈز

```bash
# examples فولڈر سے
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## پہلے سے کیا کنفیگر ہے

+ **Connection** - MT5 ٹرمینل gRPC سے جڑا ہوا

+ **Configuration** - `examples/0_common/settings.json` سے لوڈ

+ **account** - کم سطح gRPC کلائنٹ (MT5Account)

+ **service** - درمیانی wrapper (MT5Service)

+ **sugar** - اعلیٰ Sugar API (MT5Sugar)

+ **async/await** - تمام methods async ہیں

## 🧩 کیا میں API levels ملا سکتا ہوں؟

**ہاں!** ایک ہی فائل میں تینوں levels:

```python
# Low-level (براہِ راست gRPC protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Mid-level (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# High-level (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

تینوں variables ساتھ دستیاب:

- `account` - مکمل کنٹرول (gRPC protobuf)
- `service` - آرام دہ methods (Service layer)
- `sugar` - سب سے سادہ (Sugar API)

## Quick reference

### اکاؤنٹ معلومات

```python
# Sugar API (سب سے آسان)
balance = await sugar.get_balance()
print(f"Balance: {balance:.2f}")

# Service API (زیادہ تفصیل)
account_info = await service.get_account_summary()
print(f"Balance: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity:  {account_info.equity:.2f}")

# Account API (مکمل کنٹرول)
summary = await account.account_summary()
print(f"Balance: {summary.account_balance:.2f}")
```

### موجودہ قیمت

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Market order کھولیں

```python
# Sugar API (سب سے آسان)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order opened: #{ticket}")
except Exception as e:
    print(f"Order failed: {e}")

# SL/TP pips میں
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Risk پر position size (2%، 50 pip SL)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Pending order

```python
# Buy Limit مطلق price اور SL/TP pips میں
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop مطلق price
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit مطلق price اور SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Open positions

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"Open positions: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Profit: {pos.profit:.2f}")

# Service API filters کے ساتھ
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Positions بند کریں

```python
# مخصوص position
await sugar.close_position(ticket)

# symbol کی تمام positions
await sugar.close_all_positions("EURUSD")

# تمام symbols
await sugar.close_all_positions()
```

### Position modify

```python
# SL/TP modify
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# صرف Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# صرف Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Position size حساب

```python
# Risk پر volume
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Volume for 2% risk with 20 pip SL: {volume:.2f} lot")

ticket = await sugar.buy_market("EURUSD", volume)
```

## Return Codes (RetCodes)

**Trading operations کے بعد ہمیشہ returned_code چیک کریں!**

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

**Common RetCodes:**

- `10009` - Market order کامیاب
- `10008` - Pending order کامیاب
- `10019` - Insufficient money (margin ناکافی)
- `10016` - Invalid stops (SL/TP قیمت سے بہت قریب)
- `10018` - Market closed

مکمل فہرست: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Error handling

PyMT5 errors کے لیے Python exceptions:

### 1. Connection/Network errors

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Connection or network error: {e}")
    return
```

### 2. Trading operation errors (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade rejected: {result.comment}")
```

**ہمیشہ دونوں چیک کریں!**

### Recommended pattern:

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

## 📝 Documentation

- [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) - مکمل API (43 methods)
- [MT5Service Overview](../MT5Service/MT5Service.Overview.md) - درمیانی wrapper (37 methods)
- [MT5Sugar Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) - اعلیٰ Sugar API (62 methods + 7 properties)
- [ENUMS Usage Reference](ENUMS_USAGE_REFERENCE.md) - تمام ENUMs ایک جگہ

## 🔑 Configuration

`load_settings()` کنفیگ `examples/0_common/settings.json` سے پڑھتا ہے — examples صرف یہی استعمال کرتے ہیں (`.env` layer نہیں)۔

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

ضروری: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`۔ `api_key` اختیاری — `MRPC_API_KEY` پھر `"TRIAL"`۔

Loader: [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py)

## Tips

1. **سادہ شروع** - ایک وقت میں ایک example uncomment

2. **Sugar API** - `buy_market_with_pips()` اور `calculate_position_size()` کم سطح سے آسان

3. **returned_code چیک** - trading ہمیشہ validate (10009 = success)

4. **ڈیمو پر ٹیسٹ** - پہلے ڈیمو اکاؤنٹ!

5. **Documentation پڑھیں** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

6. **async/await** - سب async

7. **Type hints** - IDE autocomplete

8. **Examples دیکھیں** - `examples/` میں 15+ working examples

## Common mistakes

[X] **await بھول گئے**
```python
balance = sugar.get_balance()  # await نہ بھولیں!
```

[+] **ہمیشہ await**
```python
balance = await sugar.get_balance()
```

[X] **Exceptions نہیں چیک**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # No try/except!
```

[+] **Exceptions handle کریں**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order opened: #{ticket}")
except Exception as e:
    print(f"Error: {e}")
```

[X] **returned_code نہیں چیک**
```python
result = await service.place_order(request)
# Assuming it's success!
```

[+] **Trading کے لیے returned_code**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade failed: {result.comment}")
    return
```

## مدد

- **Protobuf types**: `package/MetaRpcMT5/`
- **Error codes**: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **Examples**: `examples/`
- **API docs**: `docs/` فولڈر

## Example: مکمل trading strategy

```python
async def run_user_code():
    """آپ کا sandbox function — یہاں code لکھیں!"""

    try:
        config = load_settings()
    except Exception as e:
        print(f"Config error: {e}")
        return

    try:
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Connection error: {e}")
        return

    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    try:
        balance = await sugar.get_balance()
        print(f"Balance: {balance:.2f}")
    except Exception as e:
        print(f"Balance error: {e}")
        return

    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Position size error: {e}")
        return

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

**محفوظ ٹریڈنگ!**