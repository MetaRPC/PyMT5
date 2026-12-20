## order_calc_margin — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបប្រើវិធីកម្រិតទាប `order_calc_margin()` ដើម្បី **ប៉ាន់ស្មានទំហំទីតាំងដែលអាចទទួលបាន តាមហានិភ័យដែលបានកំណត់**។

សំខាន់៖ ក្នុងឧទាហរណ៍នេះ **គ្មានប្រតិបត្តិការជួញដូរ**។ វិធីនេះប្រើសម្រាប់គណនាតែប៉ុណ្ណោះ — ជាម៉ាស៊ីនគិត មិនមែនជាសកម្មភាព។

ភារកិច្ចចម្បងរបស់ឧទាហរណ៍៖

> យល់ថា volume ទីតាំងប៉ុន្មាន អាចបើកបានដោយមិនលើសហានិភ័យគណនីដែលបានកំណត់។

---

## ហត្ថលេខាវិធី

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

**ចំណុចសំខាន់៖**

* វិធីនេះជា async
* មិនបើកការជួញដូរ
* មិនកក់ទឹកប្រាក់
* មិនប្តូរស្ថានភាពគណនី
* ត្រឡប់តែតម្លៃ margin ដែលបានគណនា

---

## 🧩 ឧទាហរណ៍កូដ — ទំហំទីតាំងតាមហានិភ័យ

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Calculate position size based on risk percentage"""

    # Get account summary information
    summary = await account.account_summary()

    # Maximum acceptable risk in money
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Risk-based position sizing for {symbol}:")
    print(f"  Account balance: ${summary.account_balance:,.2f}")
    print(f"  Risk: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Check several possible volumes
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volume':<10} {'Margin':<15} {'% of Balance':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # calculated price
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ យក balance គណនី

```python
summary = await account.account_summary()
```

នៅជំហាននេះ៖

* យក balance គណនីពេលនេះ
* ប្រើវាជាមូលដ្ឋានសម្រាប់គណនាហានិភ័យ

នេះជាទិន្នន័យដើម មិនពាក់ព័ន្ធនឹងការជួញដូរ។

---

### 2️⃣ ប្តូរហានិភ័យពីភាគរយទៅប្រាក់

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

ឧទាហរណ៍៖

* balance = $10,000
* ហានិភ័យ = 2%
* ហានិភ័យដែលអាចទទួលបាន = $200

នេះជា **ការសម្រេចរបស់អ្នកសុទ្ធ** មិនមែនជាផ្នែកនៃ API។

---

### 3️⃣ បង្កើតការជួញដូរសម្មតិកម្ម

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

សំខាន់ត្រូវយល់៖

* ការជួញដូរ **មិនត្រូវបានបើក**
* ប៉ារ៉ាម៉ែត្រប្រើសម្រាប់គណនាតែប៉ុណ្ណោះ
* `open_price` អាចជាតម្លៃតាមលក្ខខណ្ឌ

សំណើពិពណ៌នាប្រតិបត្តិការ *ដែលគ្រោង* មិនមែនប្រតិបត្តិការពិត។

---

### 4️⃣ គណនា margin ដែលត្រូវការ

```python
result = await account.order_calc_margin(request)
```

នៅជំហាននេះ៖

* ម៉ាស៊ីនមេគណនា margin
* គិតការកំណត់គណនី, symbol, និងប្រភេទ order
* ត្រឡប់លេខតែមួយ — `result.margin`

ក្នុងដំណើរការនេះ ស្ថានភាពគណនីមិនប្តូរ។

---

### 5️⃣ ប្រៀបធៀបជាមួយហានិភ័យដែលអាចទទួលបាន

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

នៅទីនេះ កូដអ្នកប្រើ៖

* ប្រៀបធៀប margin ដែលបានគណនា ជាមួយហានិភ័យដែលអាចទទួលបាន
* សម្រេចថា volume នេះអាចទទួលបានឬអត់

API មិនចូលរួមជំហាននេះ។

---

## តួនាទីវិធីកម្រិតទាប

ព្រំដែនទំនួលខុសត្រូវច្បាស់៖

**`order_calc_margin()`**៖

* គណនា margin នៅខាងម៉ាស៊ីនមេ
* មិនបើកអ្វី
* មិនប៉ះពាល់គណនី

**កូដអ្នកប្រើ**៖

* កំណត់ហានិភ័យ
* ជ្រើស volume
* បកស្រាយលទ្ធផល
* សម្រេចចិត្តជួញដូរ

---

## សង្ខេប

ឧទាហរណ៍នេះបង្ហាញលំនាំដែលសុវត្ថិភាព និងត្រឹមត្រូវ៖

> **គ្រោងការជួញដូរ → គណនា margin → វាយតម្លៃហានិភ័យ → សម្រេចចិត្ត**

វិធី `order_calc_margin()` សម្រាប់ដំណាក់កាលគ្រោង ហើយគួរប្រើ **មុនបើកការជួញដូរ** មិនមែនក្រោយ។

វាអនុញ្ញាតឱ្យសម្រេចចិត្តដោយមានព័ត៌មាន ដោយមិនប្រថុយស្ថានភាពគណនី។
