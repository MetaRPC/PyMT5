# MT5Account - প্রধান পরিচিতি

> এক পাতায় দ্রুত ধারণা নিন: কোন তথ্য কোথায় আছে, সঠিক API কীভাবে বেছে নেবেন, এবং এই ডকুমেন্টেশনের প্রতিটি **overview** ও **method spec**-এ যাওয়ার লিংক।

---

## 🚦 এখান থেকে শুরু করুন - বিভাগগুলোর পরিচিতি

* **[1. অ্যাকাউন্টের তথ্য - Overview](./1.%20Account_Information/Account_Information.Overview.md)**
  অ্যাকাউন্টের balance/equity/margin/leverage, সম্পূর্ণ snapshot অথবা আলাদা property।

* **[2. symbol-এর তথ্য - Overview](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  quote, symbol-এর property, trading-এর নিয়ম এবং Market Watch পরিচালনা।

* **[3. position ও order - Overview](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  খোলা position, pending order, historical deal ও order history।

* **[4. Market Depth (DOM) - Overview](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Level II quote, order book-এর data এবং market depth subscription।

* **[5. trading operation - Overview](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  order কার্যকর করা, position পরিচালনা, margin হিসাব ও trade validation।

* **[6. streaming method - Overview](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  real-time stream: tick, trade, profit update ও transaction log।

---

## 🧭 API কীভাবে বেছে নেবেন

| আপনার দরকার...                   | এখানে যান...                      | সাধারণত ব্যবহৃত method                                                              |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| অ্যাকাউন্টের snapshot                 | অ্যাকাউন্টের তথ্য           | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| quote ও symbol-এর property       | symbol-এর তথ্য            | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| বর্তমান position ও order       | position ও order            | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| আগের trade-এর তথ্য                | position ও order            | `order_history()`, `positions_history()`                                     |
| P/L হিসাবের tick value  | position ও order            | `tick_value_with_size()`                                                     |
| Level II / order book            | Market Depth (DOM)            | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| trading operation               | trading operation            | `order_send()`, `order_modify()`, `order_close()`                            |
| trade-এর আগের হিসাব           | trading operation            | `order_calc_margin()`, `order_check()`                                       |
| real-time update                | streaming method             | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌 ব্যবহারের ধরন (Python async/await)

প্রতিটি method ভেতরে gRPC ব্যবহার করে async pattern অনুসরণ করে:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # create() ব্যবহার করে MT5Account instance তৈরি করুন - প্রস্তাবিত
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # MT5 terminal-এ সংযোগ করুন
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # account_summary() ব্যবহার করে async method call করুন (প্রস্তাবিত)
        summary = await account.account_summary()
        print(f"ব্যালেন্স: ${summary.account_balance:.2f}")
        print(f"ইকুইটি:  ${summary.account_equity:.2f}")

    finally:
        # সব সময় connection বন্ধ করুন
        await account.channel.close()

asyncio.run(main())
```

---

সব method একই কাঠামো অনুসরণ করে:

* **Async/Await:** request-response method-গুলো `async` - `await` দিয়ে call করুন। streaming method async generator ফেরত দেয়, যা `async for` দিয়ে পড়তে হয় (`await` দিয়ে নয়)।
* **Automatic reconnection:** সাধারণ RPC call-এ `execute_with_reconnect` wrapper ব্যবহৃত হয়; streaming method-এ `execute_stream_with_reconnect` ব্যবহৃত হয়।
* **Protobuf message:** request/response-এর পেছনে protobuf structure ব্যবহৃত হয়।
* **Return code:** ট্রেডিং অপারেশনের ফলাফল নির্দেশকারী status code (10009 = সফল)
* **Streaming method:** real-time data stream পড়তে `async for` ব্যবহার করুন।

**Timestamp:** Unix timestamp (epoch থেকে সেকেন্ডে) অথবা `datetime` object।

**Streaming method:** async generator ফেরত দেয় - update পেতে `async for` loop ব্যবহার করুন।

---

# 📚 সম্পূর্ণ সূচি - সব method-এর বিবরণ

---

## 📄 1. অ্যাকাউন্টের তথ্য

* **Overview:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### সম্পূর্ণ snapshot

* [account_summary.md](./1.%20Account_Information/account_summary.md) - একসঙ্গে অ্যাকাউন্টের সব তথ্য (balance, equity, margin ইত্যাদি)

### আলাদা property

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - একটি double মান (balance, equity, margin, profit ইত্যাদি)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - একটি integer মান (login, leverage, limit order ইত্যাদি)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - একটি string মান (নাম, server, currency, company)

---

## 📊 2. Symbol-এর তথ্য

* **Overview:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Symbol পরিচালনা

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - উপলভ্য symbol-এর সংখ্যা
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - platform-এ symbol আছে কি না পরীক্ষা
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - index অনুযায়ী symbol-এর নাম নিন
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Market Watch-এ symbol যোগ বা সরান
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - symbol-এর data synchronized কি না পরীক্ষা

### Symbol-এর property

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - একটি double property (BID, ASK, POINT ইত্যাদি)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - একটি integer property (DIGITS, SPREAD ইত্যাদি)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - একটি string property (DESCRIPTION, CURRENCY_BASE ইত্যাদি)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - বর্তমান tick data (BID, ASK, volume, time)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - একসঙ্গে symbol-এর সব parameter (প্রস্তাবিত)

### Trading-এর শর্ত

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - symbol ও order type অনুযায়ী margin rate
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - সপ্তাহের প্রতিদিনের quote session-এর সময়
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - সপ্তাহের প্রতিদিনের trade session-এর সময়

---

## 📦 3. Position ও order

* **Overview:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### বর্তমান position ও order

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - খোলা position-এর সংখ্যা (কম data-তে)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - সব খোলা order/position-এর সম্পূর্ণ বিবরণ
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - শুধু ticket ID (কম data)

### Historical data

* [order_history.md](./3.%20Positions_Orders/order_history.md) - নির্দিষ্ট সময়সীমার historical order/deal
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - বন্ধ হওয়া position-এর history

### হিসাব

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - P/L হিসাবের জন্য tick value ও contract size

---

## 📈 4. বাজারের গভীরতা (Market Depth / DOM)

* **Overview:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Level II quote

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - symbol-এর Market Depth-এ subscribe করুন
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - বর্তমান order book-এর data নিন
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Market Depth subscription বাতিল করুন

---

## 🛠 5. Trading operation

* **Overview:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Order কার্যকর ও পরিচালনা

* [order_send.md](./5.%20Trading_Operations/order_send.md) - market অথবা pending order দিন
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - SL/TP অথবা order parameter পরিবর্তন করুন
* [order_close.md](./5.%20Trading_Operations/order_close.md) - position পুরোপুরি অথবা আংশিক বন্ধ করুন

### Trade-এর আগের হিসাব

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - trade-এর জন্য প্রয়োজনীয় margin হিসাব করুন
* [order_check.md](./5.%20Trading_Operations/order_check.md) - কার্যকর করার আগে trade request যাচাই করুন

---

## 📡 6. Streaming method

* **Overview:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Real-time price update

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - symbol-এর real-time tick stream

### Trading event

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - position/order-এর পরিবর্তন (খোলা, বন্ধ, পরিবর্তিত)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - বিস্তারিত transaction log (সম্পূর্ণ audit trail)

### Position পর্যবেক্ষণ

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - নির্দিষ্ট বিরতিতে profit/loss update
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - নির্দিষ্ট বিরতিতে ticket-এর তালিকা (কম data)

---

## 🎯 কাজ অনুযায়ী দ্রুত খুঁজুন

| আমার দরকার...                          | এই method ব্যবহার করুন                                                              |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **অ্যাকাউন্টের তথ্য**               |                                                                              |
| অ্যাকাউন্টের সম্পূর্ণ snapshot নিন         | [account_summary](./1.%20Account_Information/account_summary.md)             |
| অ্যাকাউন্টের balance নিন                   | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| অ্যাকাউন্টের equity নিন                    | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| অ্যাকাউন্টের leverage নিন                  | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| অ্যাকাউন্টের currency নিন                  | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSITION ও ORDER**                |                                                                              |
| খোলা position-এর সংখ্যা জানুন           | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| সব খোলা order/position নিন         | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| শুধু ticket ID নিন                   | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| order history নিন                     | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| বন্ধ position-এর history নিন          | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| P/L হিসাবের tick value নিন   | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **MARKET DEPTH**                      |                                                                              |
| Level II quote-এ subscribe করুন          | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| order book-এর data নিন                   | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Level II subscription বাতিল করুন             | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **TRADING OPERATION**                |                                                                              |
| market BUY position খুলুন              | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| market SELL position খুলুন             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| BUY LIMIT order দিন                 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| SELL LIMIT order দিন                | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| BUY STOP order দিন                  | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| SELL STOP order দিন                 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| position-এর SL/TP পরিবর্তন করুন              | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| position বন্ধ করুন                      | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| trade-এর আগে margin হিসাব করুন         | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| কার্যকর করার আগে trade যাচাই করুন       | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **REAL-TIME SUBSCRIPTION**           |                                                                              |
| live price stream করুন                    | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| trade event পর্যবেক্ষণ করুন                  | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| profit-এর পরিবর্তন track করুন                  | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| ticket-এর পরিবর্তন পর্যবেক্ষণ করুন                | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| বিস্তারিত transaction log              | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 গুরুত্বপূর্ণ ধারণা

### Return code (trading operation)

* **10009** = সফল / DONE
* **10004** = নতুন quote প্রয়োজন
* **10006** = request প্রত্যাখ্যাত
* **10013** = অবৈধ request
* **10014** = অবৈধ volume
* **10015** = অবৈধ price
* **10016** = অবৈধ stop level
* **10018** = market বন্ধ
* **10019** = পর্যাপ্ত অর্থ নেই
* **10031** = trade server-এর সঙ্গে connection নেই

trading operation-এর ফলে `returned_code` field সব সময় পরীক্ষা করুন।

---

## গুরুত্বপূর্ণ নির্দেশনা

* **return code পরীক্ষা করুন:** প্রতিটি trading operation status code ফেরত দেয় (10009 = সফল)।
* **parameter যাচাই করুন:** `order_send()`-এর আগে `order_check()` ব্যবহার করুন।
* **exception সামলান:** network/protocol error হতে পারে।
* **Async context:** সব method async context-এর ভেতরে call করতে হবে।
* **Stream cleanup:** `cancellation_event` ব্যবহার করে stream সঠিকভাবে cancel করুন।
* **Timestamp:** সব সময় UTC নয়। `*_utc` field (যেমন `time_utc`, `time_msc_utc`) UTC-তে থাকে; `time`/`time_msc` broker server-এর time zone ব্যবহার করে, আর trading session-এর সময় session-ভিত্তিক। প্রতিটি field-এর type যাচাই করুন।
* **Broker-এর সীমাবদ্ধতা:** সব broker সব feature (DOM, hedging ইত্যাদি) সমর্থন করে না।
* **Automatic reconnection:** সব method-এ built-in reconnection logic আছে।

---

"নিরাপদে trade করুন, পরিচ্ছন্ন code লিখুন, আর আপনার async stream যেন সব সময় মসৃণভাবে চলে।"
