## account_summary — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण दिखाता है कि low-level asynchronous method `account_summary()` से **trading account का सारांश** कैसे प्राप्त करें।

`account_info_*` methods एक खास value लौटाते हैं, जबकि `account_summary()` से **एक साथ कई संबंधित account parameters** मिलते हैं।

यह method **एक request** करता है और account state का पहले से संकलित data एक object के रूप में लौटाता है।

---

## Method Signature

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call करना ज़रूरी है
* `deadline` और `cancellation_event` parameters execution का समय नियंत्रित करते हैं
* यह method `property_id` नहीं लेता, क्योंकि यह एक field के बजाय **कई values का set** लौटाता है

---

## 🧩 Trading risk का आकलन करने का उदाहरण

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Risk factors की गणना करें
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Risk score निकालें
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # मौजूदा losses जाँचें
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"जोखिम का आकलन: {risk}")
    print(f"  leverage: 1:{leverage}")
    print(f"  balance: ${balance:.2f}")
    print(f"  equity: ${equity:.2f}")

    return risk
```

इस उदाहरण में `account_summary()` से account की मौजूदा स्थिति लेकर trading risk का स्तर आँका जाता है।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ Account summary data प्राप्त करना

```python
summary = await account.account_summary()
```

इस चरण में एक asynchronous call किया जाता है।

* Method account की पूरी मौजूदा स्थिति माँगता है
* नतीजा `summary` object होता है
* अलग-अलग fields पढ़ने के लिए बार-बार API calls करने की ज़रूरत नहीं होती

इस पंक्ति के बाद ज़रूरी data local रूप से उपलब्ध होता है।

---

### 2️⃣ Summary से values निकालना

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

इस चरण में server से कोई communication नहीं होता।

* `summary` सामान्य Python object है
* Values को attributes के रूप में पढ़ा जा सकता है
* Fields पढ़ना local operation है

हर पंक्ति पहले से प्राप्त account state snapshot से ज़रूरी parameter निकालती है।

---

### 3️⃣ Leverage के आधार पर शुरुआती risk assessment

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

Risk assessment के लिए application logic शुरू होता है।

* केवल leverage value इस्तेमाल होती है
* Threshold values तय की जाती हैं
* शुरुआती risk level चुना जाता है

ये thresholds application के logic का हिस्सा हैं; इनका API के काम करने के तरीके से संबंध नहीं है।

---

### 4️⃣ मौजूदा losses की अतिरिक्त जाँच

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

दूसरी जाँच शुरुआती assessment को पूरा करती है।

* मौजूदा equity की तुलना balance से की जाती है
* Losses तय threshold से अधिक हों तो risk level बढ़ा दिया जाता है

यहाँ बिना किसी विशेष नियम के सामान्य arithmetic comparison किया जाता है।

---

### 5️⃣ Output और result लौटाना

```python
print(f"जोखिम का आकलन: {risk}")
...
return risk
```

Function के अंत में:

* अंतिम risk assessment दिखाया जाता है
* Risk level की string value लौटाई जाती है

इस नतीजे का आगे क्या करना है, यह call करने वाला code तय करता है।

---

## सारांश

इस उदाहरण में `account_summary()` से **account state का snapshot** लिया जाता है।

एक API call संबंधित parameters का set लौटाता है। इसके बाद अतिरिक्त server requests के बिना, सारा analysis और निर्णय लेने का logic local रूप से चलता है।
