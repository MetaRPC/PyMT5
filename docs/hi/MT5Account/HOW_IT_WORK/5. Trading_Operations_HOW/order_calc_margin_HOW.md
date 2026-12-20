## order_calc_margin — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण बताता है कि low-level method `order_calc_margin()` से तय risk के आधार पर **उचित position size का अनुमान** कैसे लगाएँ।

ध्यान दें: इस उदाहरण में **कोई trading operation नहीं किया जाता**। Method केवल calculation के लिए है — calculator की तरह, कोई कार्रवाई करने के लिए नहीं।

इस उदाहरण का मुख्य उद्देश्य:

> यह समझना कि तय account risk से आगे बढ़े बिना कितने volume की position खोली जा सकती है।

---

## Method का signature

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

मुख्य बातें:

* Method asynchronous है
* Trades नहीं खोलता
* Funds reserve नहीं करता
* Account state नहीं बदलता
* केवल calculated margin value लौटाता है

---

## 🧩 Code Example — Risk के आधार पर position size तय करना

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """risk प्रतिशत के आधार पर position size की गणना करें।"""

    # Account summary की जानकारी लें
    summary = await account.account_summary()

    # रकम में अधिकतम स्वीकार्य risk
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"{symbol} के लिए risk के आधार पर position size:")
    print(f"  खाते का balance: ${summary.account_balance:,.2f}")
    print(f"  जोखिम: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # कई संभावित volumes जाँचें
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'मात्रा':<10} {'मार्जिन':<15} {'बैलेंस का %':<15}")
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

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ Account balance प्राप्त करना

```python
summary = await account.account_summary()
```

इस चरण में:

* मौजूदा account balance लिया जाता है
* इसे risk calculation का आधार बनाया जाता है

यह source data है, trading operation नहीं।

---

### 2️⃣ Risk के प्रतिशत को रकम में बदलना

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

उदाहरण:

* Balance = $10,000
* Risk = 2%
* स्वीकार्य risk = $200

यह **पूरी तरह user business logic** है, API का हिस्सा नहीं।

---

### 3️⃣ काल्पनिक trade तैयार करना

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

ध्यान दें:

* Trade **खोला नहीं जाता**
* Parameters केवल calculation के लिए हैं
* `open_price` अनुमानित value हो सकती है

यह request *नियोजित* operation का विवरण है, वास्तविक operation का नहीं।

---

### 4️⃣ ज़रूरी margin की गणना

```python
result = await account.order_calc_margin(request)
```

इस चरण में:

* Server margin की गणना करता है
* Account settings, symbol और order type को ध्यान में रखा जाता है
* एक number लौटाया जाता है — `result.margin`

इस दौरान account state नहीं बदलती।

---

### 5️⃣ स्वीकार्य risk से तुलना

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

यहाँ आपका code:

* Calculated margin की तुलना स्वीकार्य risk से करता है
* तय करता है कि यह volume स्वीकार्य है या नहीं

API इस चरण में शामिल नहीं होती।

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`order_calc_margin()`**:

* Server side पर margin की गणना करता है
* कुछ भी नहीं खोलता
* Account पर असर नहीं डालता

**आपका code**:

* Risk तय करता है
* Volumes चुनता है
* Result का अर्थ निकालता है
* Trading के फैसले लेता है

---

## Summary

यह उदाहरण सुरक्षित और सही तरीका दिखाता है:

> **trade की योजना बनाएँ → margin निकालें → risk का आकलन करें → फैसला लें**

`order_calc_margin()` method योजना बनाने के चरण के लिए है; इसे trade खोलने **से पहले** इस्तेमाल करें, बाद में नहीं।

इससे account state को जोखिम में डाले बिना सोच-समझकर फैसले लिए जा सकते हैं।
