# MT5Account - အဓိက အကျဉ်းချုပ်

> **မြန်မြန် ရှာဖို့** စာမျက်နှာ တစ်ခု: ဘာက ဘယ်နေရာ ရှိလဲ၊ API မှန် ဘယ်လို ရွေးမလဲ၊ ဒီ မှတ်တမ်း အစု ထဲ က **အကျဉ်းချုပ်** နဲ့ **မက်သဒ် သတ်မှတ်ချက်** တိုင်း ဆီ လင့်ခ်။

---

## 🚦 ဒီကနေ စ - အပိုင်း အကျဉ်းချုပ်

* **[1. အကောင့် အချက်အလက် - အကျဉ်းချုပ်](./1.%20Account_Information/Account_Information.Overview.md)**
  အကောင့် balance/equity/margin/leverage၊ အခြေအနေ အပြည့် သို့မဟုတ် property တစ်ခုချင်း။

* **[2. symbol အချက်အလက် - အကျဉ်းချုပ်](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  ဈေး၊ symbol property၊ အရောင်းအဝယ် စည်းမျဉ်း၊ Market Watch စီမံခန့်ခွဲမှု။

* **[3. position နဲ့ order - အကျဉ်းချုပ်](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  ဖွင့်ထားတဲ့ position၊ စောင့်နေတဲ့ order၊ မှတ်တမ်း deal၊ order မှတ်တမ်း။

* **[4. ဈေးကွက် အနက် (DOM) - အကျဉ်းချုပ်](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Level II ဈေး၊ order book ဒေတာ၊ ဈေးကွက် အနက် စာရင်းသွင်းမှု။

* **[5. အရောင်းအဝယ် လုပ်ဆောင်ချက် - အကျဉ်းချုပ်](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  order လုပ်ဆောင်၊ position စီမံ၊ margin တွက်ချက်၊ အရောင်းအဝယ် စစ်ဆေး။

* **[6. stream မက်သဒ် - အကျဉ်းချုပ်](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  ချက်ချင်း ရောက်လာတဲ့ stream: tick၊ အရောင်းအဝယ်၊ အမြတ် အပ်ဒိတ်၊ transaction မှတ်တမ်း။

---

## 🧭 API ဘယ်လို ရွေးမလဲ

| လိုရင်... | သွားရန်... | ပုံမှန် မက်သဒ် |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| အကောင့် အခြေအနေ | အကောင့် အချက်အလက် | `account_summary()`, `account_info_double()`, `account_info_integer()` |
| ဈေး နဲ့ symbol property | symbol အချက်အလက် | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()` |
| လက်ရှိ position နဲ့ order | position နဲ့ order | `positions_total()`, `opened_orders()`, `opened_orders_tickets()` |
| မှတ်တမ်း အရောင်းအဝယ် | position နဲ့ order | `order_history()`, `positions_history()` |
| အမြတ်/အရှုံး တွက်ဖို့ tick တန်ဖိုး | position နဲ့ order | `tick_value_with_size()` |
| Level II / order book | ဈေးကွက် အနက် (DOM) | `market_book_add()`, `market_book_get()`, `market_book_release()` |
| အရောင်းအဝယ် လုပ်ဆောင်ချက် | အရောင်းအဝယ် လုပ်ဆောင်ချက် | `order_send()`, `order_modify()`, `order_close()` |
| အရောင်းအဝယ် မလုပ်ခင် တွက်ချက် | အရောင်းအဝယ် လုပ်ဆောင်ချက် | `order_calc_margin()`, `order_check()` |
| ချက်ချင်း ရောက်လာတဲ့ အပ်ဒိတ် | stream မက်သဒ် | `on_symbol_tick()`, `on_trade()`, `on_position_profit()` |

---

## 🔌 သုံးပုံ (Python async/await)

မက်သဒ် တိုင်း က async ပုံစံ အတိုင်း လိုက်ပြီး အတွင်းပိုင်း မှာ gRPC သုံးတယ်:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # create() နဲ့ MT5Account instance ဆောက် - အကြံပြု
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # MT5 terminal ကို ချိတ်
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # async မက်သဒ် ခေါ် - account_summary() သုံး (အကြံပြု)
        summary = await account.account_summary()
        print(f"balance: ${summary.account_balance:.2f}")
        print(f"equity:  ${summary.account_equity:.2f}")

    finally:
        # ချိတ်ဆက်မှု ကို အမြဲ ပိတ်
        await account.channel.close()

asyncio.run(main())
```

---

မက်သဒ် တိုင်း က ပုံစံ တူတယ်:

* **Async/Await:** တောင်းဆိုမှု-တုံ့ပြန်မှု မက်သဒ် က `async` ဖြစ်တယ် — `await` နဲ့ ခေါ်ပါ။ stream မက်သဒ် က async generator ပြန်ပြီး `async for` နဲ့ ဖတ်တယ် (`await` မဟုတ်)
* **အလိုအလျောက် ပြန်ချိတ်:** ပုံမှန် RPC ခေါ်မှု ကို `execute_with_reconnect` က ပတ်ထားတယ်။ stream မက်သဒ် က `execute_stream_with_reconnect` သုံးတယ်
* **protobuf စာတို:** တောင်းဆိုမှု/တုံ့ပြန်မှု က အတွင်းပိုင်း မှာ protobuf ဖွဲ့စည်းပုံ သုံးတယ်
* **ပြန်ကုဒ်:** အရောင်းအဝယ် လုပ်ဆောင်ချက် က အခြေအနေ ကုဒ် ပြန်တယ် (10009 = အောင်မြင်)
* **stream မက်သဒ်:** ချက်ချင်း ရောက်လာတဲ့ ဒေတာ stream ဖတ်ဖို့ `async for` သုံးပါ

**အချိန်တံဆိပ်:** Unix timestamp (epoch ကနေ စက္ကန့်) သို့မဟုတ် `datetime` object။

**stream မက်သဒ်:** async generator ပြန်တယ် — အပ်ဒိတ် လက်ခံဖို့ `async for` loop သုံးပါ။

---

# 📚 အညွှန်း အပြည့် - မက်သဒ် သတ်မှတ်ချက် အားလုံး

---

## 📄 1. အကောင့် အချက်အလက်

* **အကျဉ်းချုပ်:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### အခြေအနေ အပြည့်

* [account_summary.md](./1.%20Account_Information/account_summary.md) - အကောင့် အချက် အားလုံး တစ်ခါတည်း (balance၊ equity၊ margin စသဖြင့်)

### property တစ်ခုချင်း

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - double တန်ဖိုး တစ်ခု (balance၊ equity၊ margin၊ အမြတ် စသဖြင့်)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - ကိန်းပြည့် တန်ဖိုး တစ်ခု (login၊ leverage၊ limit order စသဖြင့်)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - စာသား တန်ဖိုး တစ်ခု (အမည်၊ server၊ ငွေကြေး၊ ကုမ္ပဏီ)

---

## 📊 2. symbol အချက်အလက်

* **အကျဉ်းချုပ်:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### symbol စီမံခန့်ခွဲမှု

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - ရနိုင်တဲ့ symbol အရေအတွက်
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - platform မှာ symbol ရှိမရှိ စစ်
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - အညွှန်း နေရာ နဲ့ symbol အမည် ယူ
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Market Watch ထဲ symbol ထည့်/ဖယ်
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - symbol ဒေတာ တိုက်ဆိုင်ပြီးမပြီး စစ်

### symbol property

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - double property တစ်ခု (BID၊ ASK၊ POINT စသဖြင့်)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - ကိန်းပြည့် property တစ်ခု (DIGITS၊ SPREAD စသဖြင့်)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - စာသား property တစ်ခု (DESCRIPTION၊ CURRENCY_BASE စသဖြင့်)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - လက်ရှိ tick ဒေတာ (BID၊ ASK၊ volume၊ အချိန်)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - symbol ပါရာမီတာ အားလုံး တစ်ခါတည်း (အကြံပြု)

### အရောင်းအဝယ် အခြေအနေ

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - symbol နဲ့ order အမျိုးအစား အတွက် margin နှုန်း
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - ရက်သတ္တပတ် နေ့ အတွက် quote session အချိန်
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - ရက်သတ္တပတ် နေ့ အတွက် အရောင်းအဝယ် session အချိန်

---

## 📦 3. position နဲ့ order

* **အကျဉ်းချုပ်:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### လက်ရှိ position နဲ့ order

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - ဖွင့်ထားတဲ့ position အရေအတွက် (ပေါ့တယ်)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - ဖွင့်ထားတဲ့ order/position အားလုံး ရဲ့ အသေးစိတ် အပြည့်
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - ticket ID ပဲ (ပိုပေါ့တဲ့ ဒေတာ)

### မှတ်တမ်း ဒေတာ

* [order_history.md](./3.%20Positions_Orders/order_history.md) - အချိန် အပိုင်းအခြား ထဲ က မှတ်တမ်း order/deal
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - ပိတ်ပြီးသား position မှတ်တမ်း

### တွက်ချက်မှု

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - အမြတ်/အရှုံး တွက်ဖို့ tick တန်ဖိုး နဲ့ contract အရွယ်

---

## 📈 4. ဈေးကွက် အနက် (DOM)

* **အကျဉ်းချုပ်:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Level II ဈေး

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - symbol အတွက် ဈေးကွက် အနက် ကို စာရင်းသွင်း
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - လက်ရှိ order book ဒေတာ ယူ
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - ဈေးကွက် အနက် က စာရင်းဖြုတ်

---

## 🛠 5. အရောင်းအဝယ် လုပ်ဆောင်ချက်

* **အကျဉ်းချုပ်:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### order လုပ်ဆောင် နဲ့ စီမံ

* [order_send.md](./5.%20Trading_Operations/order_send.md) - market သို့မဟုတ် စောင့်နေတဲ့ order တင်
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - SL/TP သို့မဟုတ် order ပါရာမီတာ ပြင်
* [order_close.md](./5.%20Trading_Operations/order_close.md) - position ပိတ် (အပြည့် သို့မဟုတ် တစ်စိတ်)

### အရောင်းအဝယ် မလုပ်ခင် တွက်ချက်

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - အရောင်းအဝယ် အတွက် လိုတဲ့ margin တွက်
* [order_check.md](./5.%20Trading_Operations/order_check.md) - မလုပ်ခင် အရောင်းအဝယ် တောင်းဆိုမှု စစ်

---

## 📡 6. stream မက်သဒ်

* **အကျဉ်းချုပ်:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### ချက်ချင်း ရောက်လာတဲ့ ဈေး အပ်ဒိတ်

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - symbol တွေ အတွက် ချက်ချင်း ရောက်လာတဲ့ tick stream

### အရောင်းအဝယ် ဖြစ်ရပ်

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - position/order ပြောင်းလဲမှု (ဖွင့်၊ ပိတ်၊ ပြင်)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - အသေးစိတ် transaction မှတ်တမ်း (စစ်ဆေး မှတ်တမ်း အပြည့်)

### position စောင့်ကြည့်

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - အချိန်ပိုင်း အမြတ်/အရှုံး အပ်ဒိတ်
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - အချိန်ပိုင်း ticket စာရင်း (ပေါ့တယ်)

---

## 🎯 အသုံး အလိုက် အမြန် လမ်းညွှန်

| လိုချင်တာ... | ဒီ မက်သဒ် သုံး |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **အကောင့် အချက်အလက်** | |
| အကောင့် အခြေအနေ အပြည့် ယူ | [account_summary](./1.%20Account_Information/account_summary.md) |
| အကောင့် balance ယူ | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| အကောင့် equity ယူ | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| အကောင့် leverage ယူ | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| အကောင့် ငွေကြေး ယူ | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **position နဲ့ order** | |
| ဖွင့်ထားတဲ့ position အရေအတွက် ယူ | [positions_total](./3.%20Positions_Orders/positions_total.md) |
| ဖွင့်ထားတဲ့ order/position အားလုံး ယူ | [opened_orders](./3.%20Positions_Orders/opened_orders.md) |
| ticket ID ပဲ ယူ | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md) |
| order မှတ်တမ်း ယူ | [order_history](./3.%20Positions_Orders/order_history.md) |
| ပိတ်ပြီးသား position မှတ်တမ်း ယူ | [positions_history](./3.%20Positions_Orders/positions_history.md) |
| အမြတ်/အရှုံး တွက်ဖို့ tick တန်ဖိုး ယူ | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md) |
| **ဈေးကွက် အနက်** | |
| Level II ဈေး စာရင်းသွင်း | [market_book_add](./4.%20Market_Depth/market_book_add.md) |
| order book ဒေတာ ယူ | [market_book_get](./4.%20Market_Depth/market_book_get.md) |
| Level II က စာရင်းဖြုတ် | [market_book_release](./4.%20Market_Depth/market_book_release.md) |
| **အရောင်းအဝယ် လုပ်ဆောင်ချက်** | |
| market BUY position ဖွင့် | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0) |
| market SELL position ဖွင့် | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1) |
| BUY LIMIT order တင် | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2) |
| SELL LIMIT order တင် | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3) |
| BUY STOP order တင် | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4) |
| SELL STOP order တင် | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5) |
| position ရဲ့ SL/TP ပြင် | [order_modify](./5.%20Trading_Operations/order_modify.md) |
| position ပိတ် | [order_close](./5.%20Trading_Operations/order_close.md) |
| အရောင်းအဝယ် မလုပ်ခင် margin တွက် | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md) |
| မလုပ်ခင် အရောင်းအဝယ် စစ် | [order_check](./5.%20Trading_Operations/order_check.md) |
| **ချက်ချင်း ရောက်လာတဲ့ စာရင်းသွင်းမှု** | |
| ချက်ချင်း ရောက်လာတဲ့ ဈေး stream | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md) |
| အရောင်းအဝယ် ဖြစ်ရပ် စောင့်ကြည့် | [on_trade](./6.%20Streaming_Methods/on_trade.md) |
| အမြတ် ပြောင်းလဲမှု ခြေရာခံ | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md) |
| ticket ပြောင်းလဲမှု စောင့်ကြည့် | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| အသေးစိတ် transaction မှတ်တမ်း | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md) |

---

## 💡 အဓိက အယူအဆ

### ပြန်ကုဒ် (အရောင်းအဝယ် လုပ်ဆောင်ချက်)

* **10009** = အောင်မြင် / DONE
* **10004** = Requote
* **10006** = တောင်းဆိုမှု ပယ်
* **10013** = တောင်းဆိုမှု မမှန်
* **10014** = volume မမှန်
* **10015** = ဈေး မမှန်
* **10016** = stop မမှန်
* **10018** = ဈေးကွက် ပိတ်
* **10019** = ငွေ မလုံလောက်
* **10031** = အရောင်းအဝယ် server နဲ့ ချိတ်ဆက်မှု မရှိ

အရောင်းအဝယ် လုပ်ဆောင်ချက် ရလဒ် ထဲ က `returned_code` အကွက် ကို အမြဲ စစ်ပါ။

---

## အရေးကြီး မှတ်ချက်

* **ပြန်ကုဒ် စစ်:** အရောင်းအဝယ် လုပ်ဆောင်ချက် တိုင်း က အခြေအနေ ကုဒ် ပြန်တယ် (10009 = အောင်မြင်)
* **ပါရာမီတာ စစ်:** `order_send()` မခေါ်ခင် `order_check()` သုံးပါ
* **exception ကိုင်:** ကွန်ရက်/protocol အမှား ဖြစ်နိုင်တယ်
* **async အခြေအနေ:** မက်သဒ် အားလုံး ကို async အခြေအနေ ထဲ မှာ ခေါ်ရမယ်
* **stream ရှင်း:** `cancellation_event` နဲ့ stream ကို သေသေချာချာ ပယ်ဖျက်ပါ
* **အချိန်တံဆိပ်:** အချိန် အားလုံး UTC မဟုတ်။ `*_utc` အကွက် (ဥပမာ `time_utc`၊ `time_msc_utc`) က UTC ဖြစ်တယ်။ `time`/`time_msc` က broker server ရဲ့ အချိန်ဇုန် သုံးတယ်။ အရောင်းအဝယ် session အချိန် က session အလိုက် ဖြစ်တယ်။ အကွက် တစ်ခုချင်း ရဲ့ အမျိုးအစား ကို စစ်ပါ။
* **broker ကန့်သတ်:** broker တိုင်း မှာ လုပ်ဆောင်ချက် အားလုံး (DOM၊ hedging စသဖြင့်) လုပ်လို့ မရဘူး
* **အလိုအလျောက် ပြန်ချိတ်:** မက်သဒ် အားလုံး မှာ ပြန်ချိတ် ပါပြီးသား

---

"အရောင်းအဝယ် ကို ဘေးကင်းအောင် လုပ်၊ ကုဒ် ကို သန့်သန့် ရေး၊ async stream တွေ အမြဲ ချောမွေ့စွာ စီးပါစေ။"
