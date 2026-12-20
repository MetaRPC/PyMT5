## order_check — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបប្រើវិធីកម្រិតទាប `order_check()` ដើម្បី **ផ្ទៀងថាសំណើជួញដូរអាចប្រតិបត្តិបាន** មុនដាក់វាទៅម៉ាស៊ីនមេពិត។

វិធីនេះប្រើនៅដំណាក់កាល *ផ្ទៀងមុនជួញដូរ* ហើយឆ្លើយសំណួរស្នូល៖

> "តើម៉ាស៊ីនមេនឹងទទួលការជួញដូរបែបនេះឥឡូវ ក្រោមលក្ខខណ្ឌពេលនេះឬទេ?"

សំខាន់៖ `order_check()` **មិនបើកការជួញដូរ** និង **មិនប្តូរស្ថានភាពគណនី**។ វាប្រើសម្រាប់ផ្ទៀងតែប៉ុណ្ណោះ។

---

## ហត្ថលេខាវិធី

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

**ចំណុចសំខាន់៖**

* វិធីនេះជា async
* ទទួលសំណើជួញដូរជិតពេញ
* ផ្ទៀងនៅខាងម៉ាស៊ីនមេ
* មិនបង្កើត order និងមិនកក់ទឹកប្រាក់

---

## 🧩 ឧទាហរណ៍កូដ — ពិនិត្យ volume ច្រើន

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Checking volumes for EURUSD BUY:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Free: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ រំលង volume ដែលអាចប្រើ

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

នៅទីនេះ កូដអ្នកប្រើ៖

* កំណត់ទំហំទីតាំងដែលអាចមាន
* មិនដឹងជាមុនថាមួយណាអាចទទួលបាន
* ប្រើ `order_check()` ជាឧបករណ៍ផ្ទៀង

---

### 2️⃣ បង្កើតសំណើជួញដូរ

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

សំខាន់៖

* រចនាសម្ព័ន្ធសំណើត្រូវនឹង order ពិត
* ប៉ារ៉ាម៉ែត្រសំខាន់ទាំងអស់ត្រូវបានកំណត់
* នេះជាការជួញដូរ *ដែលគ្រោង* មិនមែនការជួញដូរពិត

---

### 3️⃣ ផ្ទៀង order នៅខាងម៉ាស៊ីនមេ

```python
result = await account.order_check(request)
```

នៅដំណាក់កាលនេះ ម៉ាស៊ីនមេពិនិត្យ៖

* ភាពត្រឹមត្រូវនៃប៉ារ៉ាម៉ែត្រ
* ទឹកប្រាក់គ្រប់
* ការកំណត់ជួញដូររបស់ broker
* លក្ខខណ្ឌទីផ្សារពេលនេះ
* លទ្ធភាពប្រតិបត្តិ (filling និង deviation)

ស្ថានភាពគណនីមិនប្តូរ។

---

### 4️⃣ វិភាគលទ្ធផលផ្ទៀង

```python
result.mql_trade_check_result.returned_code
```

ការបកស្រាយ៖

* `0` — order អាចប្រតិបត្តិបាន
* តម្លៃមិនសូន្យ — order នឹងត្រូវបដិសេធ

ត្រឡប់បន្ថែម៖

* margin ដែលបានគណនា
* margin ទំនេរក្រោយការជួញដូរ
* មតិអក្សរពន្យល់មូលហេតុបដិសេធ

---

### 5️⃣ រកចន្លោះ volume ដែលអាចទទួលបាន

ដោយរំលង volume កូដអ្នកប្រើ៖

* រក volume អតិបរមាដែលអាចទទួលបាន
* ឃើញចំណុចដែលចាប់ផ្តើមបដិសេធ
* បានមូលហេតុពិតប្រាកដនៃការកំណត់

នេះជាដំណាក់កាលចុងក្រោយមុនជួញដូរពិត។

---

## តួនាទីវិធីកម្រិតទាប

ព្រំដែនទំនួលខុសត្រូវច្បាស់៖

**`order_check()`**៖

* ផ្ទៀងសំណើជួញដូរលើម៉ាស៊ីនមេ
* ត្រឡប់លទ្ធផលផ្ទៀងបច្ចេកទេស
* មិនសម្រេចចិត្តជួញដូរ

**កូដអ្នកប្រើ**៖

* បង្កើតប៉ារ៉ាម៉ែត្រការជួញដូរ
* រំលង volume
* បកស្រាយលទ្ធផល
* សម្រេចថាត្រូវដាក់ order ឬអត់

---

## សង្ខេប

ឧទាហរណ៍នេះបង្ហាញជំហានសុវត្ថិភាពចុងក្រោយមុនជួញដូរ៖

> **ពិនិត្យថាប្រតិបត្តិបាន → វិភាគលទ្ធផល → សម្រេចចិត្ត**

វិធី `order_check()` សម្រាប់ផ្ទៀងមុនជួញដូរយ៉ាងតឹង ហើយគួរប្រើ **មុន `order_send()`** ជាពិសេសពេលជ្រើស volume ថាមវន្ត និងក្នុងការជួញដូរស្វ័យប្រវត្តិ។
