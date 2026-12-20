# MT5Account - ទិដ្ឋភាពទូទៅសំខាន់

> ទំព័រតែមួយដើម្បី **ចាប់ទិសឱ្យលឿន**៖ អ្វីនៅណា របៀបជ្រើស API ឱ្យត្រូវ និងតំណទៅគ្រប់ **ទិដ្ឋភាពទូទៅ** និង **ឯកសារវិធី** ក្នុងសំណុំឯកសារនេះ។

---

## 🚦 ចាប់ផ្តើមនៅទីនេះ - ទិដ្ឋភាពទូទៅតាមផ្នែក

* **[1. ព័ត៌មានគណនី - ទិដ្ឋភាពទូទៅ](./1.%20Account_Information/Account_Information.Overview.md)**
  Balance, equity, margin, leverage គណនី ស្ថានភាពពេញពេលនេះ ឬលក្ខណៈតែមួយៗ។

* **[2. ព័ត៌មាន Symbol - ទិដ្ឋភាពទូទៅ](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  តម្លៃ, លក្ខណៈ symbol, ច្បាប់ជួញដូរ និងការគ្រប់គ្រង Market Watch។

* **[3. ទីតាំង និង order - ទិដ្ឋភាពទូទៅ](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  ទីតាំងបើក, order រង់ចាំ, deal កន្លងមក និងប្រវត្តិ order។

* **[4. ជម្រៅទីផ្សារ (DOM) - ទិដ្ឋភាពទូទៅ](./4.%20Market_Depth/Market_Depth.Overview.md)**
  តម្លៃ Level II, ទិន្នន័យ order book និងការជាវជម្រៅទីផ្សារ។

* **[5. ប្រតិបត្តិការជួញដូរ - ទិដ្ឋភាពទូទៅ](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  ការប្រតិបត្តិ order, ការគ្រប់គ្រងទីតាំង, ការគណនា margin និងការផ្ទៀងការជួញដូរ។

* **[6. វិធី Streaming - ទិដ្ឋភាពទូទៅ](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Stream ទិន្នន័យភ្លាមៗ៖ tick, ការជួញដូរ, បច្ចុប្បន្នភាពចំណេញ, កំណត់ហេតុប្រតិបត្តិការ។

---

## 🧭 របៀបជ្រើស API

| បើអ្នកត្រូវការ... | ទៅ... | វិធីធម្មតា |
| --- | --- | --- |
| ស្ថានភាពគណនីពេលនេះ | ព័ត៌មានគណនី | `account_summary()`, `account_info_double()`, `account_info_integer()` |
| តម្លៃ និងលក្ខណៈ symbol | ព័ត៌មាន Symbol | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()` |
| ទីតាំង និង order បច្ចុប្បន្ន | ទីតាំង និង order | `positions_total()`, `opened_orders()`, `opened_orders_tickets()` |
| ការជួញដូរកន្លងមក | ទីតាំង និង order | `order_history()`, `positions_history()` |
| តម្លៃ tick សម្រាប់គណនា P/L | ទីតាំង និង order | `tick_value_with_size()` |
| Level II / order book | ជម្រៅទីផ្សារ (DOM) | `market_book_add()`, `market_book_get()`, `market_book_release()` |
| ប្រតិបត្តិការជួញដូរ | ប្រតិបត្តិការជួញដូរ | `order_send()`, `order_modify()`, `order_close()` |
| ការគណនាមុនជួញដូរ | ប្រតិបត្តិការជួញដូរ | `order_calc_margin()`, `order_check()` |
| បច្ចុប្បន្នភាពភ្លាមៗ | វិធី Streaming | `on_symbol_tick()`, `on_trade()`, `on_position_profit()` |

---

## 🔌 លំនាំប្រើ (Python async/await)

រាល់វិធីធ្វើតាមលំនាំ async ដោយ gRPC នៅខាងក្នុង៖

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Create MT5Account instance using create() - RECOMMENDED
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Connect to MT5 terminal
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Call async method - using account_summary() (RECOMMENDED)
        summary = await account.account_summary()
        print(f"Balance: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # Always close connection
        await account.channel.close()

asyncio.run(main())
```

---

រាល់វិធីមានទម្រង់ដូចគ្នា៖

* **Async/Await៖** វិធីស្នើ-ឆ្លើយជា `async` ហៅដោយ `await`។ វិធី streaming ត្រឡប់ async generator ហើយទទួលដោយ `async for` (មិនមែន `await`)
* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** ការហៅ RPC ធម្មតាប្រើ wrapper `execute_with_reconnect`។ វិធី streaming ប្រើ `execute_stream_with_reconnect`
* **សារ protobuf៖** ស្នើ និងឆ្លើយជាសារ protobuf នៅខាងក្នុង
* **កូដត្រឡប់៖** ប្រតិបត្តិការជួញដូរត្រឡប់កូដស្ថានភាព (10009 = ជោគជ័យ)
* **វិធី streaming៖** ប្រើ `async for` ដើម្បីទទួល stream ទិន្នន័យភ្លាមៗ

**ពេលវេលា៖** Unix timestamp (វិនាទីចាប់ពី epoch) ឬ object `datetime`។

**វិធី streaming៖** ត្រឡប់ async generator - ប្រើ `async for` ដើម្បីទទួលបច្ចុប្បន្នភាព។

---

# 📚 បញ្ជីពេញ - ឯកសារវិធីទាំងអស់

---

## 📄 1. ព័ត៌មានគណនី

* **ទិដ្ឋភាពទូទៅ៖** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### ស្ថានភាពពេញពេលនេះ

* [account_summary.md](./1.%20Account_Information/account_summary.md) - ព័ត៌មានគណនីទាំងអស់ក្នុងពេលតែមួយ (balance, equity, margin ។ល។)

### លក្ខណៈតែមួយៗ

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - តម្លៃ double តែមួយ (balance, equity, margin, ចំណេញ ។ល។)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - តម្លៃ integer តែមួយ (login, leverage, limit order ។ល។)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - តម្លៃ string តែមួយ (ឈ្មោះ, server, រូបិយប័ណ្ណ, ក្រុមហ៊ុន)

---

## 📊 2. ព័ត៌មាន Symbol

* **ទិដ្ឋភាពទូទៅ៖** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### គ្រប់គ្រង Symbol

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - ចំនួន symbol ដែលមាន
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - ពិនិត្យថា symbol មានលើវេទិកា
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - យកឈ្មោះ symbol តាមលេខ index
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - បន្ថែម/ដក symbol ពី Market Watch
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - ពិនិត្យថាទិន្នន័យ symbol សមកាលកម្មហើយ

### លក្ខណៈ Symbol

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - លក្ខណៈ double តែមួយ (BID, ASK, POINT ។ល។)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - លក្ខណៈ integer តែមួយ (DIGITS, SPREAD ។ល។)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - លក្ខណៈ string តែមួយ (DESCRIPTION, CURRENCY_BASE ។ល។)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - ទិន្នន័យ tick បច្ចុប្បន្ន (BID, ASK, volume, ពេល)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - ប៉ារ៉ាម៉ែត្រ symbol ទាំងអស់ក្នុងពេលតែមួយ (ណែនាំ)

### លក្ខខណ្ឌជួញដូរ

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - អត្រា margin សម្រាប់ symbol និងប្រភេទ order
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - ម៉ោង session តម្លៃតាមថ្ងៃក្នុងសប្តាហ៍
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - ម៉ោង session ជួញដូរតាមថ្ងៃក្នុងសប្តាហ៍

---

## 📦 3. ទីតាំង និង order

* **ទិដ្ឋភាពទូទៅ៖** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### ទីតាំង និង order បច្ចុប្បន្ន

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - ចំនួនទីតាំងបើក (ស្រាល)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - ព័ត៌មានពេញរបស់ order/ទីតាំងបើកទាំងអស់
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - តែលេខ ticket (ស្រាលជាង)

### ទិន្នន័យកន្លងមក

* [order_history.md](./3.%20Positions_Orders/order_history.md) - order/deal កន្លងមកក្នុងចន្លោះពេល
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - ទីតាំងបិទកន្លងមក

### ការគណនា

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - តម្លៃ tick និងទំហំកិច្ចសន្យាសម្រាប់គណនា P/L

---

## 📈 4. ជម្រៅទីផ្សារ (DOM)

* **ទិដ្ឋភាពទូទៅ៖** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### តម្លៃ Level II

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - ជាវជម្រៅទីផ្សារសម្រាប់ symbol
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - យកទិន្នន័យ order book បច្ចុប្បន្ន
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - ឈប់ជាវជម្រៅទីផ្សារ

---

## 🛠 5. ប្រតិបត្តិការជួញដូរ

* **ទិដ្ឋភាពទូទៅ៖** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### ប្រតិបត្តិ និងគ្រប់គ្រង order

* [order_send.md](./5.%20Trading_Operations/order_send.md) - ដាក់ order ទីផ្សារ ឬ order រង់ចាំ
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - កែ SL/TP ឬប៉ារ៉ាម៉ែត្រ order
* [order_close.md](./5.%20Trading_Operations/order_close.md) - បិទទីតាំង (ទាំងមូល ឬផ្នែក)

### ការគណនាមុនជួញដូរ

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - គណនា margin ដែលត្រូវការសម្រាប់ការជួញដូរ
* [order_check.md](./5.%20Trading_Operations/order_check.md) - ផ្ទៀងសំណើជួញដូរមុនប្រតិបត្តិ

---

## 📡 6. វិធី Streaming

* **ទិដ្ឋភាពទូទៅ៖** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### បច្ចុប្បន្នភាពតម្លៃភ្លាមៗ

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - stream tick ភ្លាមៗសម្រាប់ symbol

### ព្រឹត្តិការណ៍ជួញដូរ

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - ការប្រែប្រួលទីតាំង/order (បើក, បិទ, កែ)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - កំណត់ហេតុប្រតិបត្តិការលម្អិត (ត្រួតពិនិត្យពេញ)

### តាមដានទីតាំង

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - បច្ចុប្បន្នភាពចំណេញ/ខាតតាមចន្លោះពេល
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - បញ្ជី ticket តាមចន្លោះពេល (ស្រាល)

---

## 🎯 រុករករហ័សតាមការប្រើ

| អ្នកចង់... | ប្រើវិធីនេះ |
| --- | --- |
| **ព័ត៌មានគណនី** | |
| យកស្ថានភាពគណនីពេញពេលនេះ | [account_summary](./1.%20Account_Information/account_summary.md) |
| យក balance គណនី | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| យក equity គណនី | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| យក leverage គណនី | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| យករូបិយប័ណ្ណគណនី | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **ទីតាំង និង order** | |
| យកចំនួនទីតាំងបើក | [positions_total](./3.%20Positions_Orders/positions_total.md) |
| យក order/ទីតាំងបើកទាំងអស់ | [opened_orders](./3.%20Positions_Orders/opened_orders.md) |
| យកតែលេខ ticket | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md) |
| យកប្រវត្តិ order | [order_history](./3.%20Positions_Orders/order_history.md) |
| យកប្រវត្តិទីតាំងបិទ | [positions_history](./3.%20Positions_Orders/positions_history.md) |
| យកតម្លៃ tick សម្រាប់គណនា P/L | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md) |
| **ជម្រៅទីផ្សារ** | |
| ជាវតម្លៃ Level II | [market_book_add](./4.%20Market_Depth/market_book_add.md) |
| យកទិន្នន័យ order book | [market_book_get](./4.%20Market_Depth/market_book_get.md) |
| ឈប់ជាវ Level II | [market_book_release](./4.%20Market_Depth/market_book_release.md) |
| **ប្រតិបត្តិការជួញដូរ** | |
| បើកទីតាំង BUY ទីផ្សារ | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0) |
| បើកទីតាំង SELL ទីផ្សារ | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1) |
| ដាក់ order BUY LIMIT | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2) |
| ដាក់ order SELL LIMIT | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3) |
| ដាក់ order BUY STOP | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4) |
| ដាក់ order SELL STOP | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5) |
| កែ SL/TP របស់ទីតាំង | [order_modify](./5.%20Trading_Operations/order_modify.md) |
| បិទទីតាំង | [order_close](./5.%20Trading_Operations/order_close.md) |
| គណនា margin មុនជួញដូរ | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md) |
| ផ្ទៀងការជួញដូរមុនប្រតិបត្តិ | [order_check](./5.%20Trading_Operations/order_check.md) |
| **ការជាវទិន្នន័យភ្លាមៗ** | |
| stream តម្លៃផ្ទាល់ | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md) |
| តាមដានព្រឹត្តិការណ៍ជួញដូរ | [on_trade](./6.%20Streaming_Methods/on_trade.md) |
| តាមដានការប្រែប្រួលចំណេញ | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md) |
| តាមដានការប្រែប្រួល ticket | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| កំណត់ហេតុប្រតិបត្តិការលម្អិត | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md) |

---

## 💡 គោលគំនិតសំខាន់

### កូដត្រឡប់ (ប្រតិបត្តិការជួញដូរ)

* **10009** = ជោគជ័យ / DONE
* **10004** = Requote
* **10006** = សំណើត្រូវបានបដិសេធ
* **10013** = សំណើមិនត្រឹមត្រូវ
* **10014** = បរិមាណមិនត្រឹមត្រូវ
* **10015** = តម្លៃមិនត្រឹមត្រូវ
* **10016** = stop មិនត្រឹមត្រូវ
* **10018** = ទីផ្សារបិទ
* **10019** = លុយមិនគ្រប់
* **10031** = គ្មានការតភ្ជាប់ជាមួយ server ជួញដូរ

តែងតែពិនិត្យវាល `returned_code` ក្នុងលទ្ធផលប្រតិបត្តិការជួញដូរ។

---

## កំណត់សម្គាល់សំខាន់

* **ពិនិត្យកូដត្រឡប់៖** រាល់ប្រតិបត្តិការជួញដូរត្រឡប់កូដស្ថានភាព (10009 = ជោគជ័យ)
* **ផ្ទៀងប៉ារ៉ាម៉ែត្រ៖** ប្រើ `order_check()` មុន `order_send()`
* **ដោះស្រាយ exception៖** កំហុសបណ្តាញ/protocol អាចកើតឡើង
* **បរិបទ async៖** វិធីទាំងអស់ត្រូវហៅក្នុងបរិបទ async
* **សម្អាត stream៖** បោះបង់ stream ឱ្យត្រឹមត្រូវដោយប្រើ `cancellation_event`
* **ពេលវេលា៖** មិនមែនគ្រប់ពេលជា UTC ទេ។ វាល `*_utc` (ឧ. `time_utc`, `time_msc_utc`) ជា UTC។ `time`/`time_msc` ប្រើល្វែងម៉ោង server របស់ broker ហើយម៉ោង session ជួញដូរគិតតាម session នីមួយៗ។ ពិនិត្យប្រភេទវាលនីមួយៗ។
* **ដែនកំណត់ broker៖** មិនមែន broker គ្រប់គ្នាមានមុខងារទាំងអស់ទេ (DOM, hedging ។ល។)
* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** វិធីទាំងអស់មានការភ្ជាប់ឡើងវិញក្នុងខ្លួន

---

"ជួញដូរឱ្យសុវត្ថិភាព សរសេរកូដឱ្យស្អាត ហើយឲ្យ stream async របស់អ្នកហូររលូន។"
