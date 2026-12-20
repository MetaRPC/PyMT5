## positions_total — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបប្រើវិធី async កម្រិតទាប `positions_total()` ដើម្បីយក **ចំនួនទីតាំងបើកបច្ចុប្បន្ន** លើគណនី ហើយប្រៀបធៀបនឹងតម្លៃគោលដៅដែលកំណត់។

សេណារីយ៉ូនេះធម្មតាសម្រាប់គ្រប់គ្រងហានិភ័យ និងគ្រប់គ្រងស្ថានភាពជួញដូរ៖

* កំណត់ចំនួនទីតាំងអតិបរមា
* រក្សាចំនួនការជួញដូរដែលកំណត់
* គ្រប់គ្រងការផ្ទុកលើសរបស់គណនី

វិធីនេះប្រើតែជាប្រភពស្ថានភាពពិត។

---

## ហត្ថលេខាវិធី

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**ចំណុចសំខាន់៖**

* វិធីនេះជា async ហើយហៅដោយ `await`
* មិនទទួលតម្រង ឬប៉ារ៉ាម៉ែត្រ
* ត្រឡប់ **តែចំនួនទីតាំងបើក**
* មិនពិនិត្យ ឬប្រៀបធៀប

---

## 🧩 ឧទាហរណ៍កូដ — ប្រៀបធៀបចំនួនទីតាំងនឹងតម្លៃគោលដៅ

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

ឧទាហរណ៍នេះបង្ហាញការពិនិត្យជាក់ស្តែងនៃស្ថានភាពជួញដូរ ធៀបនឹងដែនកំណត់។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ យកចំនួនទីតាំងបច្ចុប្បន្ន

```python
data = await account.positions_total()
current = data.total_positions
```

នៅជំហាននេះ៖

* ធ្វើសំណើ async តែមួយ
* ម៉ាស៊ីនមេត្រឡប់ចំនួនទីតាំង **បើក**
* គ្មានព័ត៌មានបន្ថែមត្រឡប់មក

វិធីនេះត្រឡប់ស្ថានភាពបច្ចុប្បន្ន មិនមែនប្រវត្តិ។

---

### 2️⃣ ប្រៀបធៀបនឹងតម្លៃគោលដៅ

```python
difference = current - target_positions
```

កូដអ្នកចាប់ផ្តើមនៅទីនេះ៖

* គណនាគម្លាតពីតម្លៃគោលដៅ
* តម្លៃវិជ្ជមានមានន័យថាលើសដែនកំណត់
* តម្លៃអវិជ្ជមានមានន័យថាទីតាំងមិនគ្រប់

---

### 3️⃣ កំណត់ស្ថានភាព

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

ស្ថានភាពកំណត់ដោយអ្នកប្រើសុទ្ធ៖

* `exact` — ចំនួនបច្ចុប្បន្នត្រូវនឹងគោលដៅ
* `above` — ទីតាំងច្រើនជាងត្រូវការ
* `below` — ទីតាំងតិចជាងត្រូវការ

API មិនបកស្រាយលទ្ធផល។

---

### 4️⃣ ប្រតិកម្មនឹងលទ្ធផល

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

នៅជំហាននេះ៖

* មានការសម្រេច
* មានការកត់ត្រា
* បើចាំបាច់ ការសម្រេចជួញដូរអាចនៅទីនេះ (បិទ / បើកទីតាំង)

---

### 5️⃣ ត្រឡប់លទ្ធផលសរុប

```python
return result
```

អនុគមន៍ត្រឡប់រចនាសម្ព័ន្ធដែលមានស្ថានភាពបកស្រាយរួច។

---

## តួនាទីវិធីកម្រិតទាប

ព្រំដែនទំនួលខុសត្រូវច្បាស់៖

**`positions_total()`**៖

* ត្រឡប់តែចំនួនទីតាំងបើក
* មិនដឹងថាគោលដៅ ឬដែនកំណត់មានន័យអ្វី
* មិនសម្រេច

**កូដអ្នកប្រើ**៖

* កំណត់តម្លៃគោលដៅ
* ប្រៀបធៀបស្ថានភាពបច្ចុប្បន្ននឹងគោលដៅ
* បកស្រាយលទ្ធផល
* ធ្វើសកម្មភាពបន្ត

---

## សង្ខេប

ឧទាហរណ៍នេះបង្ហាញលំនាំគ្រប់គ្រងស្ថានភាពសាមញ្ញ តែសំខាន់៖

> **យកតម្លៃបច្ចុប្បន្ន → ប្រៀបធៀបនឹងគោលដៅ → សម្រេច**

វិធី `positions_total()` ផ្តល់ស្ថានភាពគណនីពិត ចំណែកការគ្រប់គ្រងទាំងអស់នៅខាងអ្នកប្រើ។
