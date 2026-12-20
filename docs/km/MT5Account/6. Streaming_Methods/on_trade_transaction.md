# Stream ព្រឹត្តិការណ៍ប្រតិបត្តិការជួញដូរ

> **ស្នើ៖** ជាវព្រឹត្តិការណ៍ប្រតិបត្តិការជួញដូរភ្លាមៗ (កំណត់ហេតុត្រួតពិនិត្យលម្អិត)។

**ព័ត៌មាន API៖**

* **Python API៖** `MT5Account.on_trade_transaction(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.SubscriptionService`
* **និយមន័យ proto៖** `OnTradeTransaction` (កំណត់ក្នុង `mt5-term-api-subscriptions.proto`)

### RPC

* **សេវា៖** `mt5_term_api.SubscriptionService`
* **វិធី៖** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **client កម្រិតទាប (បង្កើតរួច)៖** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to real-time trade transaction events.

        Yields:
            OnTradeTransactionData: Trade transaction data.
        """
```

**សារស្នើ៖**

```protobuf
message OnTradeTransactionRequest {
  // No parameters - subscribes to all trade transactions
}
```

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** Stream ភ្លាមៗនៃព្រឹត្តិការណ៍ប្រតិបត្តិការជួញដូរលម្អិត (គ្របដណ្តប់ច្រើនបំផុត)។
* **ហេតុអ្វីត្រូវការ។** កំណត់ហេតុត្រួតពិនិត្យពេញ កត់ត្រាប្រតិបត្តិការលម្អិត និងផ្ទៀងការជួញដូរ។
* **តាមព្រឹត្តិការណ៍។** បច្ចុប្បន្នភាពកើតឡើងភ្លាម រាល់ព្រឹត្តិការណ៍ប្រតិបត្តិការ។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បី៖

* សរសេរកំណត់ហេតុត្រួតពិនិត្យការជួញដូរពេញ
* តាមដានវដ្តប្រតិបត្តិការឱ្យលម្អិត
* តាមដានការប្រែប្រួលស្ថានភាព order ឱ្យលម្អិត
* ផ្ទៀងការប្រតិបត្តិការជួញដូរ
* រកកំហុសប្រតិបត្តិការជួញដូរ
* សម្រេចតាមប្រតិបត្តិការ
* បង្កើតកំណត់ហេតុជួញដូរលម្អិត

---

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | ព្រឹត្តិការណ៍សម្រាប់បោះបង់ stream (ស្រេចចិត្ត) |

---

## ⬆️ លទ្ធផល - async generator

ត្រឡប់ async generator ដែលផ្តល់ object `OnTradeTransactionData`។

**វាល `OnTradeTransactionData`៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | ប្រភេទប្រតិបត្តិការ |
| `trade_transaction`           | `MqlTradeTransaction`     | ព័ត៌មានប្រតិបត្តិការលម្អិត |
| `trade_request`               | `MqlTradeRequest`         | សំណើជួញដូរដើម |
| `trade_result`                | `MqlTradeResult`          | លទ្ធផលប្រតិបត្តិការជួញដូរ |
| `account_info`                | `OnEventAccountInfo`      | ស្ថានភាពគណនីបច្ចុប្បន្ន |
| `terminal_instance_guid_id`   | `str`                     | អត្តសញ្ញាណ instance terminal |

**enum ប្រភេទ order (SUB_ENUM_ORDER_TYPE)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | order buy ទីផ្សារ |
| `SUB_ORDER_TYPE_SELL`             | 1     | order sell ទីផ្សារ |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | order buy limit រង់ចាំ |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | order sell limit រង់ចាំ |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | order buy stop រង់ចាំ |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | order sell stop រង់ចាំ |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | order buy stop limit រង់ចាំ |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | order sell stop limit រង់ចាំ |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | បិទដោយទីតាំងផ្ទុយ |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**enum ស្ថានភាព order (SUB_ENUM_ORDER_STATE)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | order ត្រូវបានពិនិត្យ ប៉ុន្តែមិនទាន់ទទួល |
| `SUB_ORDER_STATE_PLACED`          | 1     | order ត្រូវបានទទួល |
| `SUB_ORDER_STATE_CANCELED`        | 2     | client លុបចោល order |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | order ប្រតិបត្តិបានមួយផ្នែក |
| `SUB_ORDER_STATE_FILLED`          | 4     | order ប្រតិបត្តិគ្រប់ |
| `SUB_ORDER_STATE_REJECTED`        | 5     | order ត្រូវបានបដិសេធ |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | order ផុតកំណត់ |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | order កំពុងចុះឈ្មោះ |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | order កំពុងកែ |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | order កំពុងលុប |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**enum ប្រភេទ deal (SUB_ENUM_DEAL_TYPE)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | deal buy |
| `SUB_DEAL_TYPE_SELL`                      | 1     | deal sell |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | ប្រតិបត្តិការ balance |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | ប្រតិបត្តិការ credit |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | កាត់បន្ថែម |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | កែតម្រូវ |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | bonus |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | commission |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | commission ប្រចាំថ្ងៃ |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | commission ប្រចាំខែ |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | commission ភ្នាក់ងារប្រចាំថ្ងៃ |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | commission ភ្នាក់ងារប្រចាំខែ |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | អត្រាការប្រាក់ |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | deal buy ដែលលុបចោល |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | deal sell ដែលលុបចោល |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**enum ចូល deal (SUB_ENUM_DEAL_ENTRY)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | ចូលទីតាំង |
| `SUB_DEAL_ENTRY_OUT`       | 1     | ចេញពីទីតាំង |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | បញ្ច្រាសទីតាំង |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | បិទដោយទីតាំងផ្ទុយ |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**enum មូលហេតុ deal (SUB_ENUM_DEAL_REASON)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | ដាក់ deal ពី terminal desktop |
| `SUB_DEAL_REASON_MOBILE`              | 1     | ដាក់ deal ពីកម្មវិធីទូរស័ព្ទ |
| `SUB_DEAL_REASON_WEB`                 | 2     | ដាក់ deal ពី terminal web |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Expert Advisor ដាក់ deal |
| `SUB_DEAL_REASON_SL`                  | 4     | deal ព្រោះ SL ដំណើរការ |
| `SUB_DEAL_REASON_TP`                  | 5     | deal ព្រោះ TP ដំណើរការ |
| `SUB_DEAL_REASON_SO`                  | 6     | deal ព្រោះ Stop Out |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | deal ព្រោះ rollover |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | deal ព្រោះ variation margin |
| `SUB_DEAL_REASON_SPLIT`               | 9     | deal ព្រោះ split |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | deal ព្រោះសកម្មភាពសាជីវកម្ម |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**enum ប្រភេទពេល order (SUB_ENUM_ORDER_TYPE_TIME)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | មានសុពលភាពរហូតដល់លុប |
| `SUB_ORDER_TIME_DAY`           | 1     | មានសុពលភាពដល់ថ្ងៃជួញដូរបច្ចុប្បន្ន |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | មានសុពលភាពដល់កាលបរិច្ឆេទកំណត់ |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | មានសុពលភាពដល់ថ្ងៃកំណត់ |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**enum ប្រភេទបំពេញ order (SUB_ENUM_ORDER_TYPE_FILLING)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | បំពេញទាំងអស់ ឬលុប (Fill or Kill) |
| `SUB_ORDER_FILLING_IOC`      | 1     | ប្រតិបត្តិភ្លាម ឬលុប (Immediate or Cancel) |
| `SUB_ORDER_FILLING_BOC`      | 2     | ដាក់ក្នុងសៀវភៅ ឬលុប (Book or Cancel) |
| `SUB_ORDER_FILLING_RETURN`   | 3     | ទុកបរិមាណដែលនៅសល់ (Return) |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**enum មូលហេតុ order (SUB_ENUM_ORDER_REASON)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | ដាក់ order ពី terminal desktop |
| `SUB_ORDER_REASON_MOBILE`    | 2     | ដាក់ order ពីកម្មវិធីទូរស័ព្ទ |
| `SUB_ORDER_REASON_WEB`       | 3     | ដាក់ order ពី terminal web |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Expert Advisor ដាក់ order |
| `SUB_ORDER_REASON_SL`        | 5     | SL ធ្វើឱ្យ order ដំណើរការ |
| `SUB_ORDER_REASON_TP`        | 6     | TP ធ្វើឱ្យ order ដំណើរការ |
| `SUB_ORDER_REASON_SO`        | 7     | Stop Out ធ្វើឱ្យ order ដំណើរការ |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**enum ប្រភេទទីតាំង (SUB_ENUM_POSITION_TYPE)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | ទីតាំង buy |
| `SUB_POSITION_TYPE_SELL`   | 1     | ទីតាំង sell |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**enum មូលហេតុទីតាំង (SUB_ENUM_POSITION_REASON)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | ទីតាំងពី terminal desktop |
| `SUB_POSITION_REASON_MOBILE`   | 2     | ទីតាំងពីកម្មវិធីទូរស័ព្ទ |
| `SUB_POSITION_REASON_WEB`      | 3     | ទីតាំងពី terminal web |
| `SUB_POSITION_REASON_EXPERT`   | 4     | ទីតាំងពី Expert Advisor |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**វាល `MqlTradeTransaction` (បញ្ជីខ្លី)៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | លេខ ticket deal |
| `order_ticket`             | `uint64` | លេខ ticket order |
| `symbol`                   | `string` | symbol ជួញដូរ |
| `type`                     | `enum`   | ប្រភេទប្រតិបត្តិការ |
| `order_type`               | `enum`   | ប្រភេទ order (market, limit, stop ។ល។) |
| `order_state`              | `enum`   | ស្ថានភាព order (started, placed ។ល។) |
| `deal_type`                | `enum`   | ប្រភេទ deal (buy, sell) |
| `order_time_type`          | `enum`   | ប្រភេទពេល order (GTC, DAY ។ល។) |
| `price`                    | `double` | តម្លៃ |
| `price_stop_loss`          | `double` | តម្លៃ stop loss |
| `price_take_profit`        | `double` | តម្លៃ take profit |
| `volume`                   | `double` | volume |
| `position_ticket`          | `uint64` | ticket ទីតាំង |

**វាល `MqlTradeRequest`៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | ប្រភេទប្រតិបត្តិការជួញដូរ |
| `magic`       | `uint64` | លេខ magic របស់ Expert Advisor |
| `order`       | `uint64` | ticket order |
| `symbol`      | `string` | symbol ជួញដូរ |
| `volume`      | `double` | volume ដែលស្នើ |
| `price`       | `double` | តម្លៃ |

**វាល `MqlTradeResult`៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | កូដត្រឡប់ខាងក្នុង |
| `trade_return_code`            | `uint32` | កូដត្រឡប់ប្រតិបត្តិការ |
| `deal_ticket`                  | `uint64` | ticket deal |
| `order_ticket`                 | `uint64` | ticket order |
| `deal_volume`                  | `double` | volume deal |
| `deal_price`                   | `double` | តម្លៃ deal |
| `current_bid`                  | `double` | តម្លៃ bid បច្ចុប្បន្ន |
| `current_ask`                  | `double` | តម្លៃ ask បច្ចុប្បន្ន |
| `broker_comment_to_operation`  | `string` | មតិយោបល់ broker |
| `terminal_dispatch_request_id` | `uint32` | ID សំណើ terminal |
| `return_code_external`         | `int32`  | កូដត្រឡប់ខាងក្រៅ (broker) |

---


## 📚 មេរៀន

ពន្យល់ម្តងមួយបន្ទាត់ ព្រមឧទាហរណ៍ មើល៖
**[OnTradeTransaction - របៀបដំណើរការ](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** វិធី streaming របស់ `MT5Account` ទាំងអស់មានការការពារកំហុស gRPC បណ្តោះអាសន្ន ហើយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_stream_with_reconnect`។
* **Async generator៖** វិធីនេះត្រឡប់ async generator។ ប្រើ `async for` ដើម្បីទទួលទិន្នន័យ។
* **លម្អិតបំផុត៖** នេះជា stream ប្រតិបត្តិការគ្របដណ្តប់ច្រើនបំផុត។ រួមទិន្នន័យសំណើ និងលទ្ធផលពេញ។
* **គ្មានប៉ារ៉ាម៉ែត្រ៖** ជាវប្រតិបត្តិការជួញដូរទាំងអស់ដោយស្វ័យប្រវត្តិ។
* **តាមព្រឹត្តិការណ៍៖** បច្ចុប្បន្នភាពមកដល់ភ្លាមពេលមានប្រតិបត្តិការ (មិនមែនតាមចន្លោះពេល)។
* **វដ្តពេញ៖** តាមដានការដាក់ order, ការកែ, ការប្រតិបត្តិ និងការលុបចោល។
* **រួមការបរាជ័យ៖** ទទួលព្រឹត្តិការណ៍ទាំងប្រតិបត្តិការជោគជ័យ និងបរាជ័យ។
* **ប្រើធនធានច្រើន៖** Stream លម្អិតបំផុត។ ប្រើ `on_trade` បើអ្នកមិនត្រូវការកម្រិតលម្អិតនេះ។

---

## 🔗 ឧទាហរណ៍

### 1) តាមដានប្រតិបត្តិការមូលដ្ឋាន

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
            print(f"   Type: {tx.type}")
            print(f"   Symbol: {tx.symbol}")
            print(f"   Order: #{tx.order_ticket}")
            print(f"   Deal: #{tx.deal_ticket}")
            print(f"   Position: #{tx.position_ticket}")
            print(f"   Price: {tx.price}")
            print(f"   Volume: {tx.volume}")
            print(f"   Order state: {tx.order_state}")

            # Show request if available
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Request:")
                print(f"     Symbol: {req.symbol}")
                print(f"     Volume: {req.volume}")
                print(f"     Price: {req.price}")

            # Show result if available
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Result:")
                print(f"     Return code: {res.trade_return_code}")
                print(f"     Comment: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nStopping transaction monitor...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) កំណត់ហេតុត្រួតពិនិត្យប្រតិបត្តិការពេញ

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

                # Write to audit log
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

                print(f"[{timestamp}] Logged transaction: "
                      f"Order #{tx.order_ticket}, Deal #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nStopping audit log...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) តាមដានវដ្ត order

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
                # Track order state changes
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
                    print(f"   {i}. State: {state['state']}, "
                          f"Type: {state['type']}, "
                          f"Price: {state['price']}")

    except KeyboardInterrupt:
        print("\nStopping lifecycle tracker...")
        print(f"\nTracked {len(order_states)} orders")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) តាមដានប្រតិបត្តិការបរាជ័យ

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
            # Check for failed transactions
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Not DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[FAILED TRANSACTION #{failed_count}]")
                print(f"   Return code: {res.trade_return_code}")
                print(f"   Comment: {res.broker_comment_to_operation}")
                print(f"   Symbol: {tx.symbol}")
                print(f"   Order: #{tx.order_ticket}")
                print(f"   Requested volume: {tx.volume}")
                print(f"   Price: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   Original request:")
                    print(f"     Action: {req.action}")
                    print(f"     Symbol: {req.symbol}")
                    print(f"     Volume: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nStopping monitor. Total failed: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) ប្រមូលស្ថិតិប្រតិបត្តិការ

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

            # Check success/failure
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # Print statistics
        print("\n" + "=" * 70)
        print("TRANSACTION STATISTICS REPORT")
        print("=" * 70)
        print(f"Total transactions:  {stats['total_transactions']:>6,}")
        print(f"Successful:          {stats['successful']:>6,}")
        print(f"Failed:              {stats['failed']:>6,}")

        print("\nBy Type:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Type {tx_type}: {count:>6,}")

        print("\nBy State:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  State {state}: {count:>6,}")

        print("\nBy Symbol:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Collect statistics for 5 minutes
asyncio.run(collect_transaction_stats(300))
```

### 6) កំណត់ហេតុជួញដូរភ្លាមៗ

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

            # Create journal entry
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

            # Add result info if available
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Add account balance
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # Display entry
            print(f"\n{'=' * 70}")
            print(f"JOURNAL ENTRY #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"Time:       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"Symbol:     {entry['symbol']}")
            print(f"Type:       {entry['type']}")
            print(f"Order:      #{entry['order_ticket']}")
            print(f"Deal:       #{entry['deal_ticket']}")
            print(f"Position:   #{entry['position_ticket']}")
            print(f"Price:      {entry['price']}")
            print(f"Volume:     {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"State:      {entry['order_state']}")

            if 'balance' in entry:
                print(f"Balance:    ${entry['balance']:.2f}")
                print(f"Equity:     ${entry['equity']:.2f}")

            # Save journal periodically
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)} entries to journal")

    except KeyboardInterrupt:
        print(f"\n\nStopping journal. Total entries: {len(journal_entries)}")

        # Export journal
        with open('trade_journal.txt', 'w') as f:
            f.write("TRADE JOURNAL\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Entry #{i}\n")
                f.write(f"  Time: {entry['timestamp']}\n")
                f.write(f"  Symbol: {entry['symbol']}\n")
                f.write(f"  Order: #{entry['order_ticket']}\n")
                f.write(f"  Price: {entry['price']}\n")
                f.write("\n")

        print(f"Journal exported to trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 មើលផងដែរ

* [OnTrade](./on_trade.md) - Stream ព្រឹត្តិការណ៍ជួញដូរសាមញ្ញជាង (លម្អិតតិចជាង)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - ដាក់ order ជួញដូរ
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - ផ្ទៀង order មុនពេលដាក់
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - យក order ប្រវត្តិ
