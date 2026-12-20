# User Code Sandbox गाइड

## यह क्या है?

यह Python में अपना MT5 trading code लिखने के लिए **आपका sandbox** है। Connection पहले से setup है — आपको केवल अपनी trading logic जोड़नी है!

## 🏁 जल्दी शुरुआत

1. **main.py में case पहले से चालू है**
   - `examples/main.py` खोलें
   - user code sandbox के लिए case "17" इस्तेमाल करने के लिए तैयार है

2. **`examples/5_usercode/17_usercode.py` खोलें**
   - अपना code लिखें या examples से comment हटाएँ

3. **चलाएँ:**
   ```bash
   cd examples
   python main.py usercode
   ```

बस इतना ही! आपका code पूरी तरह जुड़े MT5 connection के साथ चलेगा।

## इस्तेमाल कैसे करें

### विकल्प 1: examples से comment हटाएँ

इस file में इस्तेमाल के लिए 5 तैयार examples हैं:

```python
# उदाहरण 1: account balance पाएँ (Sugar — सबसे आसान)
# balance = await sugar.get_balance()
# print(f"शेष राशि: {balance:.2f}")
```

इन्हें चालू करने के लिए `#` हटाएँ!

### विकल्प 2: अपना code लिखें

Markers के बीच अपनी logic लिखें:

```python
# =================================================================
# अपना code यहाँ लिखें
# =================================================================

# अपनी trading strategy यहाँ लिखें...

# TODO: यहाँ अपनी trading logic लिखें
```

## उपलब्ध commands

अपना code इस तरह चलाएँ:

```bash
# examples directory से चलाएँ
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## पहले से क्या configure है

+ **Connection** — MT5 terminal gRPC से जुड़ा है

+ **Configuration** — `examples/0_common/settings.json` से load होता है

+ **account** — low-level gRPC client (MT5Account)

+ **service** — mid-level wrapper (MT5Service)

+ **sugar** — high-level Sugar API (MT5Sugar)

+ **async/await** — सभी methods asynchronous हैं

## 🧩 क्या मैं API के अलग-अलग levels साथ इस्तेमाल कर सकता हूँ?

**हाँ!** एक ही file में तीनों levels इस्तेमाल कर सकते हैं:

```python
# low-level (सीधा gRPC protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# मध्य-स्तर (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# उच्च-स्तर (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

तीनों variables एक साथ उपलब्ध हैं:

- `account` — पूरे control के लिए (gRPC protobuf)
- `service` — सुविधाजनक methods के लिए (Service layer)
- `sugar` — सबसे आसान इस्तेमाल के लिए (Sugar API)

## जल्दी देखने के लिए

### Account की जानकारी पाएँ

```python
# Sugar API (सबसे आसान)
balance = await sugar.get_balance()
print(f"शेष राशि: {balance:.2f}")

# Service API (अधिक जानकारी)
account_info = await service.get_account_summary()
print(f"बैलेंस: {account_info.balance:.2f} {account_info.currency}")
print(f"इक्विटी:  {account_info.equity:.2f}")

# Account API (पूरा control)
summary = await account.account_summary()
print(f"बैलेंस: {summary.account_balance:.2f}")
```

### मौजूदा price पाएँ

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Market order खोलें

```python
# Sugar API (सबसे आसान)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order खुला: #{ticket}")
except Exception as e:
    print(f"order विफल हुआ: {e}")

# pips में SL/TP के साथ
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# risk के आधार पर position size निकालें (50-pip SL पर 2% risk)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Pending order लगाएँ

```python
# absolute price और pips में SL/TP के साथ BUY LIMIT
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# absolute price के साथ BUY STOP
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# absolute price और SL/TP के साथ SELL LIMIT
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### खुली positions पाएँ

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"खुली positions: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Profit: {pos.profit:.2f}")

# filters के साथ Service API
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Positions बंद करें

```python
# चुनी हुई position बंद करें
await sugar.close_position(ticket)

# इस symbol की सभी positions बंद करें
await sugar.close_all_positions("EURUSD")

# सभी symbols की positions बंद करें
await sugar.close_all_positions()
```

### Position बदलें

```python
# SL/TP बदलें
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# केवल Stop Loss बदलें
await sugar.modify_position_sl(ticket, sl=1.0850)

# केवल Take Profit बदलें
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Position size की गणना करें

```python
# risk के आधार पर position size निकालें
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"20-pip SL पर 2% risk के लिए volume: {volume:.2f} lot")

# अब निकाला गया volume इस्तेमाल करें
ticket = await sugar.buy_market("EURUSD", volume)
```

## Return codes (RetCodes)

**Trading operations के बाद हमेशा returned_code जाँचें!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# request बनाएँ
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Market order (price broker भरेगा)
    # ... अन्य fields
)

result = await service.place_order(request)

# RetCode जाँचें
if result.returned_code == 10009:  # Market order सफल हुआ
    print(f"[OK] Order खुला: #{result.order}")
elif result.returned_code == 10008:  # Pending order सफलतापूर्वक लगाया गया
    print(f"[OK] Pending order लगाया गया: #{result.order}")
else:
    print(f"[X] Order नहीं लगा: {result.comment} (code {result.returned_code})")
```

**आम RetCodes:**

- `10009` — Market order सफलतापूर्वक execute हुआ
- `10008` — Pending order सफलतापूर्वक लगाया गया
- `10019` — पर्याप्त funds नहीं (margin कम है)
- `10016` — stops अमान्य हैं (SL/TP price के बहुत पास हैं)
- `10018` — market बंद है

पूरी सूची: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Error handling

PyMT5 errors संभालने के लिए Python exceptions इस्तेमाल करता है:

### 1. Connection/network errors

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Connection या network error: {e}")
    return
```

### 2. Trading operations के errors (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade अस्वीकार हुआ: {result.comment}")
```

**दोनों को हमेशा जाँचें!**

### सुझाया गया तरीका:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] सफल: Order #{result.order}")
    else:
        print(f"[X] विफल: {result.comment} (code: {result.returned_code})")

except Exception as e:
    print(f"[X] त्रुटि: {e}")
```

## 📝 Documentation

- [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) — पूरी API reference (43 methods)
- [MT5Service का परिचय](../MT5Service/MT5Service.Overview.md) — mid-level wrapper (37 methods)
- [MT5Sugar का मुख्य परिचय](../MT5Sugar/MT5Sugar.Master.Overview.md) — high-level Sugar API (62 methods + 7 properties)
- [ENUMS Usage Reference](ENUMS_USAGE_REFERENCE.md) — सभी ENUMs एक ही जगह

## 🔑 Configuration

`load_settings()` configuration को `examples/0_common/settings.json` से पढ़ता है — examples में यही एकमात्र config है (`.env` layer नहीं है)।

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

ज़रूरी fields: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`। `api_key` वैकल्पिक है — इसके न मिलने पर पहले `MRPC_API_KEY` environment variable, फिर `"TRIAL"` इस्तेमाल होता है।

Loader की जानकारी के लिए [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) देखें।

## सुझाव

1. **सरल शुरुआत करें** — एक बार में एक example से comment हटाएँ

2. **Sugar API इस्तेमाल करें** — `buy_market_with_pips()` और 
`calculate_position_size()` जैसे methods low-level methods से आसान हैं

3. **returned_code जाँचें** — हर trading operation validate करें (10009 = सफल)

4. **Demo पर test करें** — पहले सुनिश्चित करें कि demo account इस्तेमाल हो रहा है!

5. **Documentation पढ़ें** — [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) में सभी error codes समझाए गए हैं

6. **async/await इस्तेमाल करें** — सभी methods asynchronous हैं

7. **Type hints** — बेहतर development के लिए IDE autocomplete इस्तेमाल करें

8. **Examples देखें** — `examples/` folder में 15 से अधिक चलते हुए examples हैं

## आम गलतियाँ

[X] **await लगाना भूल गए**
```python
balance = sugar.get_balance()  # await लगाना न भूलें!
```

[+] **हमेशा await इस्तेमाल करें**
```python
balance = await sugar.get_balance()
```

[X] **Exceptions जाँचे बिना आगे बढ़ना**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # try/except नहीं है!
```

[+] **Exceptions हमेशा handle करें**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order खुला: #{ticket}")
except Exception as e:
    print(f"त्रुटि: {e}")
```

[X] **returned_code नहीं जाँचना**
```python
result = await service.place_order(request)
# मान लिया कि यह सफल है!
```

[+] **Trading operations में returned_code जाँचें**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade विफल हुआ: {result.comment}")
    return
```

## मदद पाएँ

- **Protobuf types**: सभी protobuf definitions के लिए `package/MetaRpcMT5/` folder देखें
- **Error codes**: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) देखें
- **Examples**: चलते हुए code के लिए `examples/` folder देखें
- **API documentation**: पूरे संदर्भ के लिए docs folder देखें

## उदाहरण: पूरी trading strategy

यहाँ error-handling का सही तरीका दिखाने वाला पूरा example है:

```python
async def run_user_code():
    """आपका sandbox function — अपना code यहाँ लिखें!"""

    try:
        # configuration load करें
        config = load_settings()
    except Exception as e:
        print(f"configuration में त्रुटि: {e}")
        return

    try:
        # MT5 से connect करें
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"connection में त्रुटि: {e}")
        return

    # service और sugar wrappers बनाएँ
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # account की जानकारी पाएँ
    try:
        balance = await sugar.get_balance()
        print(f"शेष राशि: {balance:.2f}")
    except Exception as e:
        print(f"Balance पाने में error: {e}")
        return

    # risk के आधार पर position size निकालें (1% with 50 pip SL)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Position size निकालने में error: {e}")
        return

    # निकाले गए volume से position खोलें
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Position खुली: #{ticket}, volume {volume:.2f} lot")
    except Exception as e:
        print(f"Order में error: {e}")
        return

    print("Strategy पूरी हो गई!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**आपकी trading सफल रहे!**
