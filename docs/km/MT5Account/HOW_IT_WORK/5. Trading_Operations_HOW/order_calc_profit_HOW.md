## order_calc_profit — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបប្រើវិធីកម្រិតទាប `order_calc_profit()` ដើម្បី **គណនាចំណេញ ឬខាតដែលគិតទុក មុនប្រតិបត្តិការជួញដូរ**។

សំខាន់៖ ក្នុងឧទាហរណ៍នេះ **គ្មានប្រតិបត្តិការជួញដូរ**។ វិធីនេះប្រើសម្រាប់គណនាតែប៉ុណ្ណោះ — ជាម៉ាស៊ីនគិត មិនមែនជាសកម្មភាព។

ភារកិច្ចចម្បងរបស់ឧទាហរណ៍៖

> គណនាសមាមាត្រហានិភ័យ/ផល ដើម្បីវាយថាការជួញដូរគួរធ្វើឬអត់ មុនបើកទីតាំង។

---

## ហត្ថលេខាវិធី

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

**ចំណុចសំខាន់៖**

* វិធីនេះជា async
* មិនបើកការជួញដូរ
* មិនកក់ទឹកប្រាក់
* មិនប្តូរស្ថានភាពគណនី
* ត្រឡប់តែតម្លៃចំណេញ/ខាតដែលបានគណនា

---

## 🧩 ឧទាហរណ៍កូដ — គណនាហានិភ័យ/ផល

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # 50 pips SL
        take_profit = 1.10100  # 100 pips TP

        # Calculate potential loss (hitting SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Calculate potential profit (hitting TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  Entry: {entry}")
        print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
        print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
        print(f"  R:R Ratio: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ ការភ្ជាប់ និងការរៀបចំ

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

នៅជំហាននេះ៖

* បង្កើត instance `MT5Account` ជាមួយព័ត៌មានភ្ជាប់
* ភ្ជាប់ទៅ terminal MetaTrader 5 តាម gRPC
* កំណត់ symbol ក្រាហ្វមូលដ្ឋានសម្រាប់ការចាប់ផ្តើម

នេះជានីតិវិធីភ្ជាប់ស្តង់ដារ ដែលត្រូវការមុនប្រតិបត្តិការណាមួយ។

---

### 2️⃣ កំណត់ប៉ារ៉ាម៉ែត្រការជួញដូរ

```python
entry = 1.10000
stop_loss = 1.09950  # 50 pips SL
take_profit = 1.10100  # 100 pips TP
```

នៅទីនេះ៖

* កំណត់តម្លៃចូល (តម្លៃបើកដែលគ្រោង)
* កំណត់កម្រិត SL ក្រោមតម្លៃចូល 50 pip
* កំណត់កម្រិត TP លើតម្លៃចូល 100 pip

ទាំងនេះជា **តម្លៃសម្មតិកម្ម** សម្រាប់ការគ្រោង។ មិនទាន់បើកការជួញដូរ។

---

### 3️⃣ គណនាខាតដែលគិតទុក (ហានិភ័យ)

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

សំខាន់ត្រូវយល់៖

* ការជួញដូរ **មិនត្រូវបានបើក**
* គណនាថានឹងយ៉ាងណា បើប៉ះ SL
* `open_price=entry` និង `close_price=stop_loss` គិតករណីអាក្រក់បំផុត
* ប្រើ `abs()` ព្រោះខាតត្រឡប់ជាតម្លៃអវិជ្ជមាន

សំណើពិពណ៌នាប្រតិបត្តិការ *ដែលគ្រោង* មិនមែនប្រតិបត្តិការពិត។

---

### 4️⃣ គណនាចំណេញដែលគិតទុក (ផល)

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

នៅជំហាននេះ៖

* ម៉ាស៊ីនមេគណនាចំណេញ បើប៉ះ TP
* ប៉ារ៉ាម៉ែត្រការជួញដូរដដែល (symbol, volume, ប្រភេទ order)
* មានតែ `close_price` ខុស — ឥឡូវជាកម្រិត TP
* លទ្ធផលជាតម្លៃវិជ្ជមាន តំណាងចំណេញដែលគិតទុក

ក្នុងដំណើរការនេះ ស្ថានភាពគណនីមិនប្តូរ។

---

### 5️⃣ គណនាសមាមាត្រហានិភ័យ/ផល

```python
rr_ratio = reward / risk
```

នៅទីនេះ កូដអ្នកប្រើ៖

* ចែកផលដែលគិតទុក ដោយហានិភ័យដែលគិតទុក
* បានសមាមាត្រហានិភ័យ/ផល
* ឧទាហរណ៍៖ បើផល = $100 និងហានិភ័យ = $50 សមាមាត្រ = 2.0 (ឬ 1:2)

API មិនចូលរួមជំហាននេះ — នេះជាការសម្រេចរបស់អ្នកសុទ្ធ។

---

### 6️⃣ បង្ហាញលទ្ធផល

```python
print(f"[RISK/REWARD ANALYSIS]")
print(f"  Entry: {entry}")
print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
print(f"  R:R Ratio: 1:{rr_ratio:.2f}")
```

ឧទាហរណ៍លទ្ធផល៖

```
[RISK/REWARD ANALYSIS]
  Entry: 1.1
  SL: 1.0995 (Risk: $50.00)
  TP: 1.101 (Reward: $100.00)
  R:R Ratio: 1:2.00
```

នេះបង្ហាញឱ្យអ្នកជួញដូរឃើញថា រាល់ $1 ដែលប្រថុយ អាចបាន $2 — សមាមាត្រហានិភ័យ/ផល 1:2 ដែលអំណោយផល។

---

## តួនាទីវិធីកម្រិតទាប

ព្រំដែនទំនួលខុសត្រូវច្បាស់៖

**`order_calc_profit()`**៖

* គណនាចំណេញនៅខាងម៉ាស៊ីនមេ
* គិតលក្ខណៈ symbol, ទំហំ lot, និងចលនាតម្លៃ
* មិនបើកអ្វី
* មិនប៉ះពាល់គណនី

**កូដអ្នកប្រើ**៖

* កំណត់កម្រិតចូល, SL, និង TP
* គណនាពីរដង (ហានិភ័យ និងផល)
* បកស្រាយលទ្ធផល
* សម្រេចចិត្តជួញដូរ តាមសមាមាត្រហានិភ័យ/ផល

---

## សង្ខេប

ឧទាហរណ៍នេះបង្ហាញលំនាំជួញដូរបែបអាជីព៖

> **គ្រោងការជួញដូរ → គណនាហានិភ័យ → គណនាផល → វាយតម្លៃសមាមាត្រ → សម្រេចចិត្ត**

វិធី `order_calc_profit()` សម្រាប់ដំណាក់កាលគ្រោង ហើយគួរប្រើ **មុនបើកការជួញដូរ** មិនមែនក្រោយ។

វាអនុញ្ញាតឱ្យសម្រេចចិត្តដោយមានព័ត៌មាន ដោយមិនប្រថុយស្ថានភាពគណនី។

**ករណីប្រើធម្មតា៖**

* គណនាសមាមាត្រហានិភ័យ/ផល មុនចូលការជួញដូរ
* មើលថាការរៀបការជួញដូរត្រូវច្បាប់របស់អ្នកឬអត់ (ឧ. សមាមាត្រហានិភ័យ/ផល យ៉ាងតិច 1:2)
* គណនាតម្លៃ pip សម្រាប់ទំហំ lot ផ្សេងៗ
* ប្រៀបធៀបផលចំណេញរវាង symbol ផ្សេងៗ
* រៀបរបៀបចេញ តាមចំណេញ/ខាតដែលគិតទុក
