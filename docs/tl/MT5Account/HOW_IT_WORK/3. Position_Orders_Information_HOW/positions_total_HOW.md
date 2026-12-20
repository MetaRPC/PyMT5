## positions_total — Paano ito gumagana

---

## 📌 Pangkalahatang-ideya

Ipinapakita ng halimbawang ito kung paano gamitin ang low-level asynchronous na method na `positions_total()` para kunin ang **kasalukuyang bilang ng bukas na posisyon** sa account at ikinumpara ito sa tinukoy na target value.

Karaniwang gamit ito sa risk management at kontrol ng trading state:

* limitasyon sa maximum na bilang ng posisyon
* pagpapanatili ng partikular na bilang ng trade
* pag-control sa overload ng account

Ginagamit lang ang method bilang pinagkukunan ng aktwal na state.

---

## Method Signature

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Mahahalagang punto:

* asynchronous ang method at tinatawag gamit ang `await`
* hindi tumatanggap ng filter o parameter
* nagbabalik ng **bilang lang ng bukas na posisyon**
* hindi gumagawa ng check o paghahambing

---

## 🧩 Halimbawa ng code — Paghahambing ng bilang ng posisyon sa target

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Exactly at target: {current} positions")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} above target ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} below target ({current}/{target_positions})")

    return result
```

Ipinapakita ng halimbawang ito ang praktikal na pag-check ng trading state laban sa tinukoy na limit.

---

## 🟢 Detalyadong paliwanag

---

### 1️⃣ Pagkuha ng kasalukuyang bilang ng posisyon

```python
data = await account.positions_total()
current = data.total_positions
```

Sa hakbang na ito:

* isang asynchronous request ang isinasagawa
* ibinabalik ng server ang bilang ng **bukas** na posisyon
* walang karagdagang impormasyon na ipinapadala

Ibinabalik ng method ang kasalukuyang state, hindi ang history.

---

### 2️⃣ Paghahambing sa target value

```python
difference = current - target_positions
```

Dito nagsisimula ang user logic:

* kinakalkula ang paglihis mula sa target
* positibong value — lumampas sa limit
* negatibong value — kulang ang posisyon

---

### 3️⃣ Pagbuo ng status

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

Ganap na tinutukoy ng user ang status:

* `exact` — tumutugma ang bilang sa target
* `above` — mas maraming posisyon kaysa kailangan
* `below` — mas kaunting posisyon kaysa kinakailangan

Hindi iniinterpret ng API ang resulta.

---

### 4️⃣ Reaksyon sa resulta

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

Sa hakbang na ito:

* gumagawa ng desisyon
* nagma-log
* kung kailangan, maaaring nandito ang trading logic (isara / magbukas ng posisyon)

---

### 5️⃣ Pagbalik ng pinagsama-samang resulta

```python
return result
```

Ibinabalik ng function ang structure na may na-interpret nang state.

---

## Papel ng low-level na method

Malinaw na hangganan ng responsibilidad:

**`positions_total()`**:

* bilang lang ng bukas na posisyon ang ibinabalik
* hindi alam ang ibig sabihin ng "target" o "limit"
* hindi gumagawa ng desisyon

**User code**:

* nagtatakda ng target value
* ikinukumpara ang kasalukuyang state sa target
* iniinterpret ang resulta
* gumagawa ng susunod na aksyon

---

## Buod

Ipinapakita ng halimbawang ito ang simple pero mahalagang pattern ng kontrol ng state:

> **kunin ang kasalukuyang value → ikinumpara sa target → gumawa ng desisyon**

Nagbibigay ang `positions_total()` ng aktwal na account state; ang lahat ng kontrol at pamamahala ay nasa panig ng user.