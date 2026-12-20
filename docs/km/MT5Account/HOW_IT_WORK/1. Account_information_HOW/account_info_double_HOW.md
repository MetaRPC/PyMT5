## account_info_double — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបយក **លក្ខណៈលេខជាក់លាក់របស់គណនី** ដោយប្រើវិធី async កម្រិតទាប `account_info_double()`។

វិធីនេះសម្រាប់ស្នើ **តម្លៃគណនីតែមួយ** ដែលរក្សាទុកជាចំនួនទសភាគ (ឧ. balance, equity, កម្រិត margin)។

វាធ្វើ **សំណើតែមួយ** ហើយត្រឡប់ **តម្លៃតែមួយប្រភេទ `float`**។

វិធីនេះមិនធ្វើការបូកសរុប ការផ្ទៀង ឬការសម្រេចជួញដូរទេ។

និយាយឱ្យខ្លី៖

> វិធីនេះគ្រាន់តែសុំ *"លក្ខណៈលេខគណនីនេះ"*
> ហើយត្រឡប់លទ្ធផលជា `float` Python ធម្មតា។

---

## ហត្ថលេខាវិធី

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**ចំណុចសំខាន់៖**

* វិធីនេះជា **async** ហើយត្រូវហៅជាមួយ `await`។
* `property_id` បញ្ជាក់ **លក្ខណៈគណនីណា** ដែលត្រូវស្នើ។
* `deadline` និង `cancellation_event` គ្រប់គ្រង **រយៈពេលដំណើរការការហៅ**។
* តម្លៃត្រឡប់ជា **`float` Python ធម្មតា**។

---

## 🧩 ឧទាហរណ៍ — ពិនិត្យកម្រិត margin មុនជួញដូរ

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Margin Level: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% is below minimum {min_level:.2f}%"
        )

    return True
```

ក្នុងឧទាហរណ៍នេះ `account_info_double()` ប្រើជា **ធាតុមូលដ្ឋាន** សម្រាប់ការពិនិត្យសុវត្ថិភាពសាមញ្ញ មុនពេលបើកការជួញដូរ។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ ការហៅវិធី

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

បន្ទាត់នេះធ្វើ **សំណើតែមួយ** សម្រាប់លក្ខណៈលេខគណនីតែមួយ។

* `ACCOUNT_MARGIN_LEVEL` បញ្ជាក់ **តម្លៃណាដែលត្រូវយក**
* វិធីរង់ចាំចម្លើយពី terminal ជា async
* ពេលដំណើរការបានសម្រេច វាត្រឡប់ `float`

នៅដំណាក់កាលនេះ៖

* មិនមានការផ្ទៀង
* មិនមានការបកស្រាយតម្លៃ
* លេខត្រឡប់ដូចដែល terminal ផ្តល់

---

### 2️⃣ ធ្វើការជាមួយតម្លៃត្រឡប់

```python
print(f"Margin Level: {margin_level:.2f}%")
```

តម្លៃត្រឡប់ជា **លេខ Python ធម្មតា**។

* គ្មាន object protobuf
* គ្មាន object ជាប់គ្នា
* មិនចាំបាច់ញែកទិន្នន័យបន្ថែម

តម្លៃប្រើបានភ្លាមក្នុងការគណនា ការកត់ត្រា ឬលក្ខខណ្ឌ។

---

### 3️⃣ សរសេរការសម្រេចក្នុងកូដ

```python
if margin_level < min_level:
    raise ValueError(...)
```

បន្ទាប់ពីទទួលតម្លៃលេខ **កូដធម្មតារបស់អ្នក** ចាប់ផ្តើម។

ក្នុងឧទាហរណ៍នេះ៖

* `margin_level` ជាតម្លៃដែលត្រឡប់ពី `account_info_double()`
* `min_level` ជាកម្រិតកំណត់ពីយុទ្ធសាស្ត្រ ឬការគ្រប់គ្រងហានិភ័យ

កូដគ្រាន់តែប្រៀបធៀបលេខពីរ រួចសម្រេច៖

* បើកម្រិត margin ទាបជាងកម្រិតដែលទទួលបាន — ការដំណើរការផ្អាក
* បើលក្ខខណ្ឌគ្រប់ — អនុគមន៍បញ្ចប់ដោយជោគជ័យ

សំខាន់ត្រូវយល់ព្រំដែនទំនួលខុសត្រូវ៖

* `account_info_double()` **ត្រឡប់តែលេខ**
* ការប្រៀបធៀប ការបកស្រាយ និងប្រតិកម្មចំពោះតម្លៃ **មិនមែនផ្នែកនៃ API ទេ**

វិធីកម្រិតទាបប្រើបែបនេះ — ជាប្រភពទិន្នន័យ ដែលអ្នកសរសេរយុទ្ធសាស្ត្រផ្ទាល់ខ្លួនពីលើ។

---

## វាធ្វើអ្វី

* ស្នើ **លក្ខណៈលេខគណនីតែមួយ**
* ធ្វើ **ការហៅ async តែមួយ**
* ត្រឡប់ **តម្លៃតែមួយប្រភេទ `float`**

ករណីប្រើធម្មតា៖

* ពិនិត្យ balance
* តាមដាន equity
* គ្រប់គ្រង margin និង margin ទំនេរ
* លក្ខខណ្ឌគ្រប់គ្រងហានិភ័យ

---

## សង្ខេប

* `account_info_double()` ជា **វិធីយកតម្លៃកម្រិតទាប** សម្រាប់លក្ខណៈលេខគណនី។
* វាយក **លក្ខណៈតែមួយ** ក្នុងមួយការហៅ។
* វិធីត្រឡប់ **`float` Python ស្អាត** រួចប្រើបានភ្លាម។
* ការសម្រេចទាំងអស់នៅខាងកូដដែលហៅ។
