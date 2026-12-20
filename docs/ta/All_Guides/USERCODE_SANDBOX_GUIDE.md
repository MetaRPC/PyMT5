# User Code Sandbox வழிகாட்டி

## இது என்ன?

இந்தச் சோதனைச் சூழலில் MT5-க்கான உங்கள் சொந்த Python நிரலை எழுதலாம். இணைப்புக்கான ஏற்பாடுகள் ஏற்கெனவே உள்ளன. உங்கள் வர்த்தக விதிகளை மட்டும் நிரலில் சேர்த்தால் போதும்.

## 🏁 விரைவுத் தொடக்கம்

1. **main.py-இல் case ஏற்கெனவே செயல்படுத்தப்பட்டுள்ளது**
   - `examples/main.py` கோப்பைத் திறக்கவும்.
   - User Code Sandbox-க்கான case "17" பயன்படுத்தத் தயாராக உள்ளது

2. **`examples/5_usercode/17_usercode.py`-ஐத் திறக்கவும்**
   - உங்கள் code-ஐ எழுதுங்கள் அல்லது எடுத்துக்காட்டுகளின் comment குறிகளை நீக்கி இயக்குங்கள்

3. **இயக்குங்கள்:**
   ```bash
   cd examples
   python main.py usercode
   ```

அவ்வளவுதான்! MT5-உடனான முழுமையான இணைப்பைப் பயன்படுத்தி உங்கள் code இயங்கும்.

## பயன்படுத்துவது எப்படி

### வழி 1: எடுத்துக்காட்டுகளை இயக்குதல்

இந்தக் கோப்பில் பயன்படுத்தத் தயாராக ஐந்து எடுத்துக்காட்டுகள் உள்ளன:

```python
# எடுத்துக்காட்டு 1: account இருப்பைப் பெறுதல் (மிக எளிய Sugar வழி)
# balance = await sugar.get_balance()
# print(f"இருப்பு: {balance:.2f}")
```

இயக்க, வரியின் தொடக்கத்தில் உள்ள `#`-ஐ மட்டும் நீக்குங்கள்.

### வழி 2: உங்கள் சொந்த code-ஐ எழுதுதல்

கீழே குறிக்கப்பட்டுள்ள இடங்களுக்கு இடையில் உங்கள் logic-ஐ எழுதுங்கள்:

```python
# =================================================================
# உங்கள் code-ஐ இங்கே எழுதுங்கள்
# =================================================================

# உங்கள் trading strategy-ஐ இங்கே எழுதுங்கள்...

# TODO: உங்கள் trading logic-ஐ இங்கே எழுதுங்கள்
```

## பயன்படுத்தக்கூடிய கட்டளைகள்

பின்வரும் கட்டளைகளில் ஏதேனும் ஒன்றைப் பயன்படுத்தி code-ஐ இயக்குங்கள்:

```bash
# examples கோப்புறையிலிருந்து இயக்கவும்
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## ஏற்கெனவே அமைக்கப்பட்டவை

+ **இணைப்பு** — gRPC வழியாக MT5 terminal-உடன் இணைக்கப்பட்டுள்ளது

+ **Configuration** — `examples/0_common/settings.json` கோப்பிலிருந்து ஏற்றப்படுகிறது

+ **account** — கீழ்நிலை gRPC client (`MT5Account`)

+ **service** — நடுநிலை wrapper (`MT5Service`)

+ **sugar** — மேல்நிலை Sugar API (`MT5Sugar`)

+ **async/await** — எல்லா method-களும் asynchronous-ஆக இயங்கும்

## 🧩 வெவ்வேறு API அடுக்குகளை ஒன்றாகப் பயன்படுத்தலாமா?

**ஆம்.** ஒரே கோப்பில் மூன்று API அடுக்குகளையும் பயன்படுத்தலாம்:

```python
# கீழ்நிலை (நேரடி gRPC protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# நடுநிலை (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# மேல்நிலை (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

இந்த மூன்று variable-களையும் ஒரே நேரத்தில் பயன்படுத்தலாம்:

- `account` — முழுக் கட்டுப்பாட்டிற்கு (gRPC protobuf)
- `service` — வசதியான method-களுக்கு (Service layer)
- `sugar` — மிக எளிதாகப் பயன்படுத்த (Sugar API)

## விரைவு குறிப்பு

### கணக்குத் தகவலைப் பெறுதல்

```python
# Sugar API (மிக எளிய வழி)
balance = await sugar.get_balance()
print(f"இருப்பு: {balance:.2f}")

# Service API (கூடுதல் விவரங்கள்)
account_info = await service.get_account_summary()
print(f"இருப்பு: {account_info.balance:.2f} {account_info.currency}")
print(f"பங்கு மதிப்பு: {account_info.equity:.2f}")

# Account API (முழுக் கட்டுப்பாடு)
summary = await account.account_summary()
print(f"இருப்பு: {summary.account_balance:.2f}")
```

### தற்போதைய விலையைப் பெறுதல்

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Market order திறத்தல்

```python
# Sugar API (மிக எளிய வழி)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order திறக்கப்பட்டது: #{ticket}")
except Exception as e:
    print(f"Order தோல்வியடைந்தது: {e}")

# Pips-இல் SL/TP அமைத்தல்
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Risk அடிப்படையில் position அளவைக் கணக்கிடுதல் (50-pip SL உடன் 2%)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Pending order இடுதல்

```python
# குறிப்பிட்ட விலை மற்றும் pips-இல் SL/TP உடன் Buy Limit
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# குறிப்பிட்ட விலையில் Buy Stop
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# குறிப்பிட்ட விலை மற்றும் SL/TP உடன் Sell Limit
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### திறந்துள்ள position-களைப் பெறுதல்

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"திறந்துள்ள position-கள்: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"லாபம்: {pos.profit:.2f}")

# Filter-களுடன் Service API
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Position-களை மூடுதல்

```python
# குறிப்பிட்ட position-ஐ மூடுதல்
await sugar.close_position(ticket)

# குறிப்பிட்ட symbol-இன் எல்லா position-களையும் மூடுதல்
await sugar.close_all_positions("EURUSD")

# எல்லா symbol-களின் position-களையும் மூடுதல்
await sugar.close_all_positions()
```

### Position-ஐ மாற்றுதல்

```python
# SL/TP-ஐ மாற்றுதல்
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Stop Loss-ஐ மட்டும் மாற்றுதல்
await sugar.modify_position_sl(ticket, sl=1.0850)

# Take Profit-ஐ மட்டும் மாற்றுதல்
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Position அளவைக் கணக்கிடுதல்

```python
# Risk அடிப்படையில் position அளவைக் கணக்கிடுதல்
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"20-pip SL-இல் 2% risk-க்கான volume: {volume:.2f} lot")

# கணக்கிட்ட volume-ஐப் பயன்படுத்துங்கள்
ticket = await sugar.buy_market("EURUSD", volume)
```

## Return code-கள் (RetCodes)

**வர்த்தகச் செயல்பாட்டுக்குப் பிறகு `returned_code` மதிப்பை எப்போதும் சரிபார்க்கவும்!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Request-ஐ உருவாக்குதல்
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Market order (விலையை broker நிரப்பும்)
    # ... மற்ற field-கள்
)

result = await service.place_order(request)

# RetCode-ஐச் சரிபார்க்கவும்
if result.returned_code == 10009:  # Market order வெற்றிகரமாக நிறைவேறியது
    print(f"[OK] Order திறக்கப்பட்டது: #{result.order}")
elif result.returned_code == 10008:  # Pending order வெற்றிகரமாக இடப்பட்டது
    print(f"[OK] Pending order இடப்பட்டது: #{result.order}")
else:
    print(f"[X] Order தோல்வியடைந்தது: {result.comment} (code {result.returned_code})")
```

**அடிக்கடி வரும் RetCode-கள்:**

- `10009` — Market order வெற்றிகரமாக நிறைவேற்றப்பட்டது
- `10008` — Pending order வெற்றிகரமாக இடப்பட்டது
- `10019` — போதிய பணம் இல்லை (margin போதவில்லை)
- `10016` — Stop மதிப்பு தவறு (SL/TP விலைக்கு மிக அருகில் உள்ளது)
- `10018` — Market மூடப்பட்டுள்ளது

முழுப் பட்டியல்: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ பிழைகளைக் கையாளுதல்

PyMT5-இல் error-களைக் கையாள Python exception-கள் பயன்படுத்தப்படுகின்றன:

### 1. Connection/network error-கள்

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"இணைப்பு அல்லது network பிழை: {e}")
    return
```

### 2. Trading operation error-கள் (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade நிராகரிக்கப்பட்டது: {result.comment}")
```

**இரண்டு வகைப் பிழைகளையும் எப்போதும் சரிபார்க்கவும்!**

### பரிந்துரைக்கப்படும் முறை:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] வெற்றி: Order #{result.order}")
    else:
        print(f"[X] தோல்வி: {result.comment} (code: {result.returned_code})")

except Exception as e:
    print(f"[X] பிழை: {e}")
```

## 📝 ஆவணங்கள்

- [MT5Account முதன்மை அறிமுகம்](../MT5Account/MT5Account.Master.Overview.md) - முழுமையான API குறிப்பு (43 செயல்முறைகள்)
- [MT5Service அறிமுகம்](../MT5Service/MT5Service.Overview.md) - இடைநிலை API (37 செயல்முறைகள்)
- [MT5Sugar முதன்மை அறிமுகம்](../MT5Sugar/MT5Sugar.Master.Overview.md) - மேல்நிலை Sugar API (62 செயல்முறைகள், 7 பண்புகள்)
- [enum பயன்பாட்டுக் குறிப்பு](ENUMS_USAGE_REFERENCE.md) - எல்லா ENUM-களும் ஒரே இடத்தில்

## 🔑 இணைப்பு அமைப்புகள்

`load_settings()` மூலம் `examples/0_common/settings.json`-இலிருந்து configuration வாசிக்கப்படுகிறது. எடுத்துக்காட்டுகள் பயன்படுத்தும் ஒரே config இதுதான்; `.env` அடுக்கு கிடையாது.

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

கட்டாயமானவை: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key` விருப்பமானது — அது இல்லையெனில் முதலில் `MRPC_API_KEY` environment variable-ஐயும், அது இல்லையெனில் `"TRIAL"` மதிப்பையும் பயன்படுத்தும்.

settings-ஐ ஏற்றும் code-க்கு [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py)-ஐப் பாருங்கள்.

## குறிப்புகள்

1. **எளிமையாகத் தொடங்குங்கள்** — ஒவ்வொரு முறையும் ஒரு எடுத்துக்காட்டின் comment-ஐ மட்டும் நீக்கி இயக்குங்கள்

2. **Sugar API-ஐப் பயன்படுத்துங்கள்** — `buy_market_with_pips()` போன்ற method-கள்
`calculate_position_size()` உட்பட low-level method-களைவிட எளிமையானவை

3. **returned_code-ஐச் சரிபாருங்கள்** — trading operation-களின் முடிவை எப்போதும் உறுதிப்படுத்துங்கள் (10009 = வெற்றி)

4. **demo-வில் சோதியுங்கள்** — முதலில் demo account-ஐப் பயன்படுத்துகிறீர்கள் என்பதை உறுதிப்படுத்துங்கள்!

5. **ஆவணத்தைப் படியுங்கள்** — [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)-இல் வர்த்தக முடிவுக் குறியீடுகளுக்கான விளக்கங்கள் உள்ளன

6. **async/await-ஐப் பயன்படுத்துங்கள்** — எல்லா method-களும் asynchronous

7. **வகைக் குறிப்புகளைப் பயன்படுத்துங்கள்** — IDE பொருத்தமான புலங்களையும் செயல்முறைகளையும் பரிந்துரைக்கும்

8. **எடுத்துக்காட்டுகளைப் பாருங்கள்** — இயங்கும் 15-க்கும் மேற்பட்ட எடுத்துக்காட்டுகள் `examples/` கோப்புறையில் உள்ளன

## பொதுவான தவறுகள்

[X] **await பயன்படுத்த மறந்துவிட்டீர்கள்**
```python
balance = sugar.get_balance()  # await சேர்க்க மறக்காதீர்கள்!
```

[+] **எப்போதும் await பயன்படுத்துங்கள்**
```python
balance = await sugar.get_balance()
```

[X] **exception-களைச் சரிபார்க்காதது**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # try/except இல்லை!
```

[+] **exception-களை எப்போதும் கையாளுங்கள்**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order திறக்கப்பட்டது: #{ticket}")
except Exception as e:
    print(f"பிழை: {e}")
```

[X] **returned_code-ஐச் சரிபார்க்காதது**
```python
result = await service.place_order(request)
# இது வெற்றி என்று ஊகித்துவிடுகிறோம்!
```

[+] **trading operation-களுக்கு returned_code-ஐச் சரிபாருங்கள்**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade தோல்வியடைந்தது: {result.comment}")
    return
```

## உதவி பெறுதல்

- **Protobuf type-கள்**: எல்லா protobuf definition-களையும் `package/MetaRpcMT5/` கோப்புறையில் பார்க்கவும்.
- **Error code-கள்**: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)-ஐப் பார்க்கவும்.
- **எடுத்துக்காட்டுகள்**: இயங்கக்கூடிய code-ஐ `examples/` கோப்புறையில் பார்க்கவும்.
- **API ஆவணம்**: முழுமையான குறிப்புக்கு docs கோப்புறையைப் பார்க்கவும்.

## எடுத்துக்காட்டு: முழுமையான வர்த்தக உத்தி

பிழைகளைக் கையாளும் முறையையும் உள்ளடக்கிய முழுமையான எடுத்துக்காட்டு:

```python
async def run_user_code():
    """இது உங்கள் sandbox function; உங்கள் code-ஐ இங்கே எழுதுங்கள்!"""

    try:
        # Configuration-ஐ ஏற்றுதல்
        config = load_settings()
    except Exception as e:
        print(f"Configuration பிழை: {e}")
        return

    try:
        # MT5-உடன் இணைதல்
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"இணைப்புப் பிழை: {e}")
        return

    # Service மற்றும் Sugar wrapper-களை உருவாக்குதல்
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Account தகவலைப் பெறுதல்
    try:
        balance = await sugar.get_balance()
        print(f"இருப்பு: {balance:.2f}")
    except Exception as e:
        print(f"இருப்பு பெறுவதில் பிழை: {e}")
        return

    # Risk அடிப்படையில் position அளவைக் கணக்கிடுதல் (50-pip SL உடன் 1%)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Position அளவைக் கணக்கிடுவதில் பிழை: {e}")
        return

    # கணக்கிட்ட volume-இல் position திறத்தல்
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] {volume:.2f} lot அளவில் position #{ticket} திறக்கப்பட்டது")
    except Exception as e:
        print(f"Order பிழை: {e}")
        return

    print("Strategy செயல்படுத்தி முடிக்கப்பட்டது!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**இனிய வர்த்தகம்!**
