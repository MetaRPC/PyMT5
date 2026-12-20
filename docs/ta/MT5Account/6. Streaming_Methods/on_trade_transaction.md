# trade transaction event-களை stream செய்தல்

> வர்த்தகப் பரிவர்த்தனை நிகழ்வுகளை உடனுக்குடன் பெற்று, விரிவான தணிக்கைப் பதிவை உருவாக்கலாம்.

**API தகவல்:**

* **Python API:** `MT5Account.on_trade_transaction(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.SubscriptionService`
* **Protobuf வரையறை:** `OnTradeTransaction` (`mt5-term-api-subscriptions.proto`-இல் வரையறுக்கப்பட்டுள்ளது)

### RPC

* **Service:** `mt5_term_api.SubscriptionService`
* **Method:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Low-level client (தானாக உருவாக்கப்பட்டது):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Trade transaction events-க்கு real time-இல் subscribe செய்கிறது.

        வழங்கும் மதிப்பு:
            OnTradeTransactionData: Trade transaction data.
        """
```

**Request செய்தி:**

```protobuf
message OnTradeTransactionRequest {
  // No parameters - subscribes to all trade transactions
}
```

## 💬 முக்கியமானவை மட்டும்

* **இது என்ன?** வர்த்தகப் பரிவர்த்தனை நிகழ்வுகளின் விவரங்களை உடனுக்குடன் வழங்குகிறது.
* **எதற்கு?** முழுமையான audit trail, விரிவான transaction பதிவு, trade சரிபார்ப்பு ஆகியவற்றுக்கு.
* **Event அடிப்படையிலானது:** ஒவ்வொரு transaction event நிகழ்ந்தவுடன் update வரும்.

---

## 🎯 பயன்பாடு

இந்த method மூலம்:

* முழுமையான trade audit பதிவுகளை உருவாக்குதல்
* transaction lifecycle-ஐ விரிவாகப் பின்தொடர்தல்
* order state மாற்றங்களை விரிவாகக் கண்காணித்தல்
* trade செயல்படுத்தப்பட்டதா என உறுதிப்படுத்துதல்
* வர்த்தகச் செயல்பாடுகளில் உள்ள பிழைகளை debug செய்தல்
* transaction அடிப்படையிலான logic-ஐச் செயல்படுத்துதல்
* விரிவான trade journal-களை உருவாக்குதல்

---

## 🔽 உள்ளீடு

| அளவுரு            | வகை                           | விளக்கம்                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | தரவோடையை நிறுத்தும் நிகழ்வு (விருப்பம்)          |

---

## ⬆️ வெளியீடு - Async Generator

`OnTradeTransactionData` object-களை வழங்கும் async generator-ஐத் திருப்புகிறது.

**OnTradeTransactionData புலங்கள்:**

| புலம்                         | வகை                      | விளக்கம்                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | transaction வகை                     |
| `trade_transaction`           | `MqlTradeTransaction`     | விரிவான transaction தகவல்     |
| `trade_request`               | `MqlTradeRequest`         | மூல trade request               |
| `trade_result`                | `MqlTradeResult`          | trade செயல்படுத்திய முடிவு               |
| `account_info`                | `OnEventAccountInfo`      | கணக்கின் தற்போதைய நிலை                |
| `terminal_instance_guid_id`   | `str`                     | terminal instance அடையாளம்         |

**Order வகை enum (SUB_ENUM_ORDER_TYPE):**

| பெயர்                              | மதிப்பு | விளக்கம்                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | சந்தை BUY order                     |
| `SUB_ORDER_TYPE_SELL`             | 1     | சந்தை SELL order                    |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | நிலுவையில் உள்ள BUY LIMIT order              |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | நிலுவையில் உள்ள SELL LIMIT order             |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | நிலுவையில் உள்ள BUY STOP order               |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | நிலுவையில் உள்ள SELL STOP order              |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | நிலுவையில் உள்ள BUY STOP LIMIT order         |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | நிலுவையில் உள்ள SELL STOP LIMIT order        |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | எதிர் position-ஐக் கொண்டு மூடுதல்           |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**ஆர்டரின் நிலை (`SUB_ENUM_ORDER_STATE`):**

| பெயர்                              | மதிப்பு | விளக்கம்                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | order சரிபார்க்கப்பட்டது; இன்னும் ஏற்கப்படவில்லை  |
| `SUB_ORDER_STATE_PLACED`          | 1     | order ஏற்கப்பட்டது                       |
| `SUB_ORDER_STATE_CANCELED`        | 2     | client மூலம் order ரத்து செய்யப்பட்டது             |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | order பகுதியளவில் செயல்படுத்தப்பட்டது             |
| `SUB_ORDER_STATE_FILLED`          | 4     | order முழுமையாகச் செயல்படுத்தப்பட்டது                 |
| `SUB_ORDER_STATE_REJECTED`        | 5     | order நிராகரிக்கப்பட்டது                       |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | order காலாவதியானது                        |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | order பதிவு செய்யப்படுகிறது               |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | order மாற்றப்படுகிறது                 |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | order நீக்கப்படுகிறது                  |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Deal வகை enum (SUB_ENUM_DEAL_TYPE):**

| பெயர்                                      | மதிப்பு | விளக்கம்                          |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | வாங்கிய பரிவர்த்தனை                             |
| `SUB_DEAL_TYPE_SELL`                      | 1     | விற்ற பரிவர்த்தனை                            |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | balance செயல்பாடு                    |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | credit செயல்பாடு                     |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | கூடுதல் கட்டணம்                    |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | திருத்தம்                           |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | ஊக்கத் தொகை                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | தரகுக் கட்டணம்                           |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | தினசரி commission                     |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | மாதாந்திர commission                   |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | agent-க்கான தினசரி commission               |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | agent-க்கான மாதாந்திர commission             |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | வட்டி விகிதம்                        |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | ரத்து செய்யப்பட்ட BUY deal                    |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | ரத்து செய்யப்பட்ட SELL deal                   |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Deal நுழைவு enum (SUB_ENUM_DEAL_ENTRY):**

| பெயர்                       | மதிப்பு | விளக்கம்                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | position-இல் நுழைவு                  |
| `SUB_DEAL_ENTRY_OUT`       | 1     | position-இலிருந்து வெளியேறுதல்                   |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | position-ஐ எதிர்திசையில் மாற்றுதல்                  |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | எதிர் position-ஐக் கொண்டு மூடுதல்           |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Deal காரண enum (SUB_ENUM_DEAL_REASON):**

| பெயர்                                  | மதிப்பு | விளக்கம்                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | desktop terminal-இலிருந்து செய்யப்பட்ட deal    |
| `SUB_DEAL_REASON_MOBILE`              | 1     | mobile app-இலிருந்து செய்யப்பட்ட deal          |
| `SUB_DEAL_REASON_WEB`                 | 2     | web terminal-இலிருந்து செய்யப்பட்ட deal        |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Expert Advisor செய்த deal        |
| `SUB_DEAL_REASON_SL`                  | 4     | Stop Loss செயல்பட்டதால் ஏற்பட்ட deal     |
| `SUB_DEAL_REASON_TP`                  | 5     | Take Profit செயல்பட்டதால் ஏற்பட்ட deal   |
| `SUB_DEAL_REASON_SO`                  | 6     | Stop Out காரணமாக ஏற்பட்ட deal                 |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | rollover காரணமாக ஏற்பட்ட deal                 |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | variation margin காரணமாக ஏற்பட்ட deal         |
| `SUB_DEAL_REASON_SPLIT`               | 9     | split காரணமாக ஏற்பட்ட deal                    |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | corporate action காரணமாக ஏற்பட்ட deal         |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**ஆர்டரின் கால வகை (`SUB_ENUM_ORDER_TYPE_TIME`):**

| பெயர்                           | மதிப்பு | விளக்கம்                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | ரத்து செய்யும் வரை செல்லுபடியாகும்                     |
| `SUB_ORDER_TIME_DAY`           | 1     | நடப்பு trading நாளின் முடிவு வரை செல்லுபடியாகும்        |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | குறிப்பிட்ட தேதி வரை செல்லுபடியாகும்             |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | குறிப்பிட்ட நாள் வரை செல்லுபடியாகும்              |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Order நிறைவேற்றும் வகை enum (SUB_ENUM_ORDER_TYPE_FILLING):**

| பெயர்                         | மதிப்பு | விளக்கம்                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | முழுமையாக நிறைவேற்றவும்; முடியாவிட்டால் ரத்து செய்யவும்                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | உடனே நிறைவேற்றவும்; முடியாவிட்டால் ரத்து செய்யவும்                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | order book-இல் சேர்க்கவும்; உடனே நிறைவேறினால் ரத்து செய்யவும்                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | மீதமுள்ள volume-ஐ திருப்பி அனுப்புதல்                               |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Order காரண enum (SUB_ENUM_ORDER_REASON):**

| பெயர்                         | மதிப்பு | விளக்கம்                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | desktop terminal-இலிருந்து வைக்கப்பட்ட order   |
| `SUB_ORDER_REASON_MOBILE`    | 2     | mobile app-இலிருந்து வைக்கப்பட்ட order         |
| `SUB_ORDER_REASON_WEB`       | 3     | web terminal-இலிருந்து வைக்கப்பட்ட order       |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Expert Advisor வைத்த order       |
| `SUB_ORDER_REASON_SL`        | 5     | Stop Loss மூலம் trigger செய்யப்பட்ட order         |
| `SUB_ORDER_REASON_TP`        | 6     | Take Profit மூலம் trigger செய்யப்பட்ட order       |
| `SUB_ORDER_REASON_SO`        | 7     | Stop Out மூலம் trigger செய்யப்பட்ட order          |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**வர்த்தக நிலை வகை (`SUB_ENUM_POSITION_TYPE`):**

| பெயர்                       | மதிப்பு | விளக்கம்                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | வாங்கிய வர்த்தக நிலை                         |
| `SUB_POSITION_TYPE_SELL`   | 1     | விற்ற வர்த்தக நிலை                        |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Position காரண enum (SUB_ENUM_POSITION_REASON):**

| பெயர்                           | மதிப்பு | விளக்கம்                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | desktop terminal-இலிருந்து வந்த position       |
| `SUB_POSITION_REASON_MOBILE`   | 2     | mobile app-இலிருந்து வந்த position             |
| `SUB_POSITION_REASON_WEB`      | 3     | web terminal-இலிருந்து வந்த position           |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Expert Advisor-இலிருந்து வந்த position         |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**MqlTradeTransaction புலங்கள் (பகுதி பட்டியல்):**

| புலம்                      | வகை     | விளக்கம்                              |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | deal ticket எண்                       |
| `order_ticket`             | `uint64` | order ticket எண்                      |
| `symbol`                   | `string` | வர்த்தக symbol                           |
| `type`                     | `enum`   | transaction வகை                         |
| `order_type`               | `enum`   | order வகை (market, limit, stop போன்றவை)   |
| `order_state`              | `enum`   | order state (தொடங்கியது, வைக்கப்பட்டது போன்றவை)      |
| `deal_type`                | `enum`   | deal வகை (BUY, SELL)                    |
| `order_time_type`          | `enum`   | order நேர வகை (GTC, DAY போன்றவை)         |
| `price`                    | `double` | விலை                                    |
| `price_stop_loss`          | `double` | Stop Loss விலை                          |
| `price_take_profit`        | `double` | Take Profit விலை                        |
| `volume`                   | `double` | Volume                                   |
| `position_ticket`          | `uint64` | வர்த்தக நிலையின் ticket                          |

**MqlTradeRequest புலங்கள்:**

| புலம்         | வகை     | விளக்கம்                              |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | வர்த்தகச் செயல்பாட்டு வகை                     |
| `magic`       | `uint64` | Expert Advisor அடையாள எண்                        |
| `order`       | `uint64` | ஆர்டர் ticket                             |
| `symbol`      | `string` | வர்த்தக symbol                           |
| `volume`      | `double` | கோரப்பட்ட volume                         |
| `price`       | `double` | விலை                                    |

**MqlTradeResult புலங்கள்:**

| புலம்                          | வகை     | விளக்கம்                              |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | உள் return code                     |
| `trade_return_code`            | `uint32` | செயல்பாட்டு return code                    |
| `deal_ticket`                  | `uint64` | பரிவர்த்தனை ticket                              |
| `order_ticket`                 | `uint64` | ஆர்டர் ticket                             |
| `deal_volume`                  | `double` | பரிவர்த்தனை அளவு                              |
| `deal_price`                   | `double` | deal விலை                               |
| `current_bid`                  | `double` | தற்போதைய Bid விலை                        |
| `current_ask`                  | `double` | தற்போதைய Ask விலை                        |
| `broker_comment_to_operation`  | `string` | தரகரின் குறிப்பு                           |
| `terminal_dispatch_request_id` | `uint32` | terminal கோரிக்கையின் ID                      |
| `return_code_external`         | `int32`  | வெளிப்புற (broker) return code            |

---


## 📚 வழிகாட்டி

ஒவ்வொரு வரியையும் விளக்கும் எடுத்துக்காட்டுகளுக்கு இந்த வழிகாட்டியைப் பார்க்கவும்:
**[OnTradeTransaction - செயல்படும் விதம்](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழையால் தரவோடை துண்டிக்கப்பட்டால், `MT5Account` ஸ்ட்ரீமிங் செயல்முறைகள் `execute_stream_with_reconnect` மூலம் மீண்டும் இணைக்க முயலும்.
* **Async generator:** இந்த method async generator-ஐ வழங்கும்; data-ஐப் பெற `async for` பயன்படுத்தவும்.
* **மிக விரிவானது:** முழு request/result தரவுகளையும் கொண்ட transaction stream இது.
* **அளவுருக்கள் தேவையில்லை:** அனைத்து trade transaction-களுக்கும் தானாக subscribe செய்கிறது.
* **Event அடிப்படையிலானது:** transaction நிகழ்ந்தவுடன் புதுப்பிப்பு வரும்; குறிப்பிட்ட இடைவெளியில் அல்ல.
* **முழு lifecycle:** order வைப்பது, மாற்றுவது, செயல்படுத்துவது, ரத்து செய்வது ஆகியவற்றைப் பின்தொடர்கிறது.
* **தோல்விகளும் அடங்கும்:** வெற்றி மற்றும் தோல்வியடைந்த transaction-களுக்கான event-களையும் பெறுகிறது.
* **Resource பயன்பாடு அதிகம்:** இது மிக விரிவான stream; இவ்வளவு விவரம் தேவையில்லையெனில் `on_trade` பயன்படுத்தவும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) அடிப்படை transaction கண்காணிப்பு

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[TRANSACTION EVENT]")
            print(f"   வகை: {tx.type}")
            print(f"   வர்த்தகக் குறியீடு: {tx.symbol}")
            print(f"   ஆர்டர்: #{tx.order_ticket}")
            print(f"   பரிவர்த்தனை: #{tx.deal_ticket}")
            print(f"   வர்த்தக நிலை: #{tx.position_ticket}")
            print(f"   விலை: {tx.price}")
            print(f"   வர்த்தக அளவு: {tx.volume}")
            print(f"   Order state: {tx.order_state}")

            # request இருந்தால் அதைக் காட்டுதல்
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Request:")
                print(f"     வர்த்தகக் குறியீடு: {req.symbol}")
                print(f"     வர்த்தக அளவு: {req.volume}")
                print(f"     விலை: {req.price}")

            # result இருந்தால் அதைக் காட்டுதல்
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Result:")
                print(f"     முடிவுக் குறியீடு: {res.trade_return_code}")
                print(f"     comment: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\ntransaction கண்காணிப்பு நிறுத்தப்படுகிறது...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) முழுமையான transaction audit பதிவு

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Timestamp,Type,Symbol,Order,Deal,Position,Price,Volume,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # audit பதிவில் எழுதுதல்
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] transaction பதிவு செய்யப்பட்டது: "
                      f"Order #{tx.order_ticket}, Deal #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\naudit பதிவு நிறுத்தப்படுகிறது...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) order lifecycle கண்காணிப்பு

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> list of states

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # order state மாற்றங்களைப் பின்தொடர்தல்
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. நிலை: {state['state']}, "
                          f"Type: {state['type']}, "
                          f"விலை: {state['price']}")

    except KeyboardInterrupt:
        print("\nlifecycle கண்காணிப்பு நிறுத்தப்படுகிறது...")
        print(f"\n{len(order_states)} order-கள் கண்காணிக்கப்பட்டன")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) தோல்வியடைந்த transaction கண்காணிப்பு

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # தோல்வியடைந்த transaction-களைச் சரிபார்த்தல்
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # DONE அல்ல
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[தோல்வி TRANSACTION #{failed_count}]")
                print(f"   முடிவுக் குறியீடு: {res.trade_return_code}")
                print(f"   comment: {res.broker_comment_to_operation}")
                print(f"   வர்த்தகக் குறியீடு: {tx.symbol}")
                print(f"   ஆர்டர்: #{tx.order_ticket}")
                print(f"   கோரப்பட்ட volume: {tx.volume}")
                print(f"   விலை: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   மூல request:")
                    print(f"     செயல்: {req.action}")
                    print(f"     வர்த்தகக் குறியீடு: {req.symbol}")
                    print(f"     வர்த்தக அளவு: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nகண்காணிப்பு நிறுத்தப்படுகிறது. மொத்த தோல்விகள்: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) transaction புள்ளிவிவரச் சேகரிப்பு

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # வெற்றி/தோல்வியைச் சரிபார்த்தல்
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # புள்ளிவிவரங்களை அச்சிடுதல்
        print("\n" + "=" * 70)
        print("TRANSACTION புள்ளிவிவர அறிக்கை")
        print("=" * 70)
        print(f"மொத்த transaction-கள்:  {stats['total_transactions']:>6,}")
        print(f"வெற்றி:          {stats['successful']:>6,}")
        print(f"தோல்வி:              {stats['failed']:>6,}")

        print("\nவகை அடிப்படையில்:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Type {tx_type}: {count:>6,}")

        print("\nநிலை அடிப்படையில்:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  State {state}: {count:>6,}")

        print("\nSymbol அடிப்படையில்:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# 5 நிமிடங்களுக்கு புள்ளிவிவரங்களைச் சேகரித்தல்
asyncio.run(collect_transaction_stats(300))
```

### 6) நிகழ்நேர trade journal

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # journal பதிவை உருவாக்குதல்
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # result தகவல் இருந்தால் சேர்த்தல்
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # கணக்கு balance-ஐச் சேர்த்தல்
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # பதிவைக் காட்டுதல்
            print(f"\n{'=' * 70}")
            print(f"JOURNAL ENTRY #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"நேரம்:       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"வர்த்தகக் குறியீடு:     {entry['symbol']}")
            print(f"Type:       {entry['type']}")
            print(f"ஆர்டர்:      #{entry['order_ticket']}")
            print(f"பரிவர்த்தனை:       #{entry['deal_ticket']}")
            print(f"வர்த்தக நிலை:   #{entry['position_ticket']}")
            print(f"விலை:      {entry['price']}")
            print(f"வர்த்தக அளவு:     {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"State:      {entry['order_state']}")

            if 'balance' in entry:
                print(f"கணக்கு balance:    ${entry['balance']:.2f}")
                print(f"கணக்கு equity:     ${entry['equity']:.2f}")

            # journal-ஐ அவ்வப்போது சேமித்தல்
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)} entries to journal")

    except KeyboardInterrupt:
        print(f"\n\nStopping journal. Total entries: {len(journal_entries)}")

        # journal-ஐ ஏற்றுமதி செய்தல்
        with open('trade_journal.txt', 'w') as f:
            f.write("TRADE JOURNAL\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Entry #{i}\n")
                f.write(f"  Time: {entry['timestamp']}\n")
                f.write(f"  Symbol: {entry['symbol']}\n")
                f.write(f"  Order: #{entry['order_ticket']}\n")
                f.write(f"  விலை: {entry['price']}\n")
                f.write("\n")

        print(f"Journal trade_journal.txt கோப்பில் ஏற்றுமதி செய்யப்பட்டது")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 தொடர்புடைய பக்கங்கள்

* [OnTrade](./on_trade.md) - எளிமையான trade event stream (குறைந்த விவரங்களுடன்)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - trade order-களை அனுப்புதல்
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - அனுப்புவதற்கு முன் order-ஐச் சரிபார்த்தல்
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - வரலாற்று order-களைப் பெறுதல்
