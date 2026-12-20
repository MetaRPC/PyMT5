## order_calc_margin — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

`order_calc_margin()` மூலம் வெவ்வேறு வர்த்தக அளவுகளுக்குத் தேவையான மார்ஜினைக் கணக்கிடலாம். இந்த எடுத்துக்காட்டு, அந்த மதிப்பைக் கணக்கு இருப்பின் ஒரு சதவீதமாக நிர்ணயித்த மார்ஜின் வரம்புடன் ஒப்பிடுகிறது.

கவனிக்க: இந்த எடுத்துக்காட்டில் **எந்த trading செயல்பாடும் செய்யப்படுவதில்லை**. இந்த method கணக்கீட்டிற்காக மட்டுமே — ஒரு calculator போல; செயல்பாட்டை மேற்கொள்ள அல்ல.

மார்ஜின் என்பது வர்த்தகத்தைத் திறக்க ஒதுக்க வேண்டிய தொகை. Stop Loss வரை ஏற்படக்கூடிய இழப்பை மதிப்பிட `order_calc_profit()` பயன்படுத்துங்கள்.

எடுத்துக்காட்டின் முக்கிய நோக்கம்:

> நிர்ணயித்த மார்ஜின் வரம்புக்குள் எந்த வர்த்தக அளவு பொருந்துகிறது என்பதைக் கண்டறிதல்.

---

## செயல்முறையின் கையொப்பம்

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

முக்கிய அம்சங்கள்:

* இது asynchronous method
* trades-ஐத் திறப்பதில்லை
* funds-ஐ reserve செய்வதில்லை
* account நிலையை மாற்றுவதில்லை
* கணக்கிடப்பட்ட margin மதிப்பை மட்டும் திருப்பித் தருகிறது

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — மார்ஜின் வரம்புக்கு ஏற்ப வர்த்தக அளவைத் தேர்ந்தெடுத்தல்

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Risk சதவீதத்தின் அடிப்படையில் position அளவைக் கணக்கிடுகிறது"""

    # Account சுருக்கத் தகவலைப் பெறுதல்
    summary = await account.account_summary()

    # பண மதிப்பில் ஏற்றுக்கொள்ளக்கூடிய அதிகபட்ச risk
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"{symbol}-க்கான risk அடிப்படையிலான position அளவு:")
    print(f"  Account balance: ${summary.account_balance:,.2f}")
    print(f"  Risk: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # சாத்தியமான சில volume மதிப்புகளைச் சரிபார்த்தல்
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volume':<10} {'Margin':<15} {'% of Balance':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # கணக்கீட்டுக்கான விலை
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ Account Balance-ஐப் பெறுதல்

```python
summary = await account.account_summary()
```

இந்த நிலையில்:

* தற்போதைய account balance பெறப்படுகிறது
* risk-ஐக் கணக்கிடுவதற்கான அடிப்படையாக அது பயன்படுகிறது

இது trading-உடன் தொடர்பில்லாத ஆதாரத் தரவு.

---

### 2️⃣ Risk சதவீதத்தை பண மதிப்பாக மாற்றுதல்

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

எடுத்துக்காட்டு:

* balance = $10,000
* risk = 2%
* இந்த எடுத்துக்காட்டின் மார்ஜின் வரம்பு = $200

இந்தக் கணக்கீட்டை உங்கள் நிரலே செய்கிறது.

---

### 3️⃣ கற்பனையான Trade-ஐ உருவாக்குதல்

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

புரிந்துகொள்ள வேண்டியவை:

* trade **திறக்கப்படுவதில்லை**
* parameters கணக்கீட்டிற்காக மட்டுமே பயன்படுத்தப்படுகின்றன
* `open_price` ஒரு நிபந்தனை மதிப்பாக இருக்கலாம்

இந்த request உண்மையான செயல்பாட்டை அல்ல, திட்டமிட்ட trade-ஐ விவரிக்கிறது.

---

### 4️⃣ தேவையான Margin-ஐக் கணக்கிடுதல்

```python
result = await account.order_calc_margin(request)
```

இந்த நிலையில்:

* server margin-ஐக் கணக்கிடுகிறது
* account அமைப்புகள், symbol மற்றும் order வகை கணக்கில் எடுத்துக்கொள்ளப்படுகின்றன
* `result.margin` என்ற ஒற்றை எண் திரும்புகிறது

இந்தச் செயல்முறையில் account நிலை மாறாது.

---

### 5️⃣ ஏற்றுக்கொள்ளக்கூடிய Risk-உடன் ஒப்பிடுதல்

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

இங்கு user code:

* கணக்கிட்ட மார்ஜினை நிர்ணயித்த மார்ஜின் வரம்புடன் ஒப்பிடுகிறது
* இந்த volume ஏற்றதா என முடிவு செய்கிறது

இந்தப் படியில் API பங்கேற்காது.

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`order_calc_margin()`**:

* server பக்கத்தில் margin-ஐக் கணக்கிடுகிறது
* எதையும் திறப்பதில்லை
* account-ஐப் பாதிப்பதில்லை

**பயனர் code**:

* risk-ஐ வரையறுக்கிறது
* volume-களைத் தேர்ந்தெடுக்கிறது
* முடிவை விளக்குகிறது
* trading முடிவுகளை எடுக்கிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு பாதுகாப்பான, சரியான முறையைக் காட்டுகிறது:

> **வர்த்தகத்தைத் திட்டமிடுதல் → மார்ஜினைக் கணக்கிடுதல் → வரம்புடன் ஒப்பிடுதல் → முடிவெடுத்தல்**

`order_calc_margin()` திட்டமிடும் கட்டத்திற்காகவே உருவாக்கப்பட்டது; trade-ஐத் திறப்பதற்கு **முன்** பயன்படுத்த வேண்டும், பிறகு அல்ல.

Account நிலையை ஆபத்துக்குள்ளாக்காமல் தகவலறிந்த முடிவுகளை எடுக்க இது உதவுகிறது.
