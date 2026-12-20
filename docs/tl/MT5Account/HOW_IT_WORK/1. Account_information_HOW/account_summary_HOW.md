## account_summary — Paano gumagana

---

## 📌 Pangkalahatang-ideya

Ipinapakita ng halimbawang ito kung paano kunin ang **buod ng trading account** gamit ang low-level async method na `account_summary()`.

Hindi tulad ng mga `account_info_*` na nagbabalik ng isang value lang, ginagamit ang `account_summary()` kapag **maraming kaugnay na parameter ng account** ang kailangan mo nang sabay-sabay.

**Isang request** lang ang isinasagawa ng method at nagbabalik ng object na may na-collect nang data ng estado ng account.

---

## Method Signature

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Mga puntos:

* Ang method ay async at dapat tawagin gamit ang `await`
* Ang `deadline` at `cancellation_event` ang nagkokontrol sa oras ng pagpapatakbo
* Hindi tumatanggap ng `property_id` ang method dahil **set ng value** ang ibinabalik, hindi isang field lang

---

## 🧩 Halimbawa ng code — Pagsusuri ng trading risk

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Calculate risk factors
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Risk score
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Check current losses
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Risk Assessment: {risk}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  Balance: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

Sa halimbawang ito, ginagamit ang `account_summary()` para makuha ang kasalukuyang estado ng account at pagkatapos ay tasahin ang antas ng trading risk.

---

## 🟢 Detalyadong paliwanag

---

### 1️⃣ Pagkuha ng data ng account summary

```python
summary = await account.account_summary()
```

Sa hakbang na ito, isang async call ang isinasagawa.

* Hinihiling ng method ang buong estado ng account
* Ang resulta ay object na `summary`
* Hindi na kailangan ng paulit-ulit na API call para basahin ang bawat field

Pagkatapos ng linyang ito, available na nang lokal ang lahat ng kailangang data.

---

### 2️⃣ Pagkuha ng value mula sa summary

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

Walang komunikasyon sa server dito.

* Regular na Python object ang `summary`
* Mga attribute ang mga field
* Pagbasa ng field ay lokal na operasyon

Bawat linya ay kumukuha lang ng kailangang parameter mula sa snapshot na nakuha na.

---

### 3️⃣ Unang pagtatasa ng risk ayon sa leverage

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

Magsisimula ang application logic para sa risk assessment.

* Leverage value lang ang ginagamit
* May tinukoy na threshold
* Napipili ang batayang antas ng risk

Bahagi ng logic ng user ang mga threshold na ito; hindi ito kaugnay ng operasyon ng API.

---

### 4️⃣ Karagdagang suri sa kasalukuyang lugi

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

May pangalawang suri na nagpapatibay o nagtataas ng risk.

* Inihahambing ang equity sa balance
* Kapag lumampas ang lugi sa threshold, itinataas ang risk

Karaniwang paghahambing lang ng numerong walang espesyal na patakaran mula sa API.

---

### 5️⃣ Output at pagbalik ng resulta

```python
print(f"Risk Assessment: {risk}")
...
return risk
```

Sa dulo ng function:

* Naka-print ang huling risk assessment
* Nagbabalik ng string na antas ng risk

Ang susunod na gagawin sa resulta ay nasa calling code na.

---

## Buod

Ginagamit ang `account_summary()` bilang pinagkukunan ng **snapshot ng estado ng account**.

Isang API call ang nagbabalik ng set ng kaugnay na parameter; pagkatapos ay lokal na tumatakbo ang lahat ng analysis at decision logic nang walang karagdagang request sa server.