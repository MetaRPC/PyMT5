## account_info_string — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបយក **លក្ខណៈ string របស់គណនីជួញដូរ** ដោយប្រើវិធី async កម្រិតទាប `account_info_string()`។

វិធីនេះប្រើដើម្បីស្នើតម្លៃដែល MetaTrader តំណាងជា string៖ ឈ្មោះ server, ឈ្មោះគណនី, រូបិយប័ណ្ណដាក់ប្រាក់ និងប៉ារ៉ាម៉ែត្រអក្សរផ្សេងទៀត។

វិធីនេះដំណើរការ **សំណើតែមួយ** ហើយត្រឡប់ **តម្លៃ string តែមួយ (`str`)**។

---

## ហត្ថលេខាវិធី

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

ចំណុចសំខាន់៖

* វិធីនេះជា async ហើយត្រូវហៅជាមួយ `await`
* `property_id` បញ្ជាក់ **លក្ខណៈ string ណា** ដែលត្រូវស្នើ
* `deadline` និង `cancellation_event` គ្រប់គ្រងរយៈពេលដំណើរការ
* លទ្ធផលត្រឡប់ជា string Python ធម្មតា (`str`)

---

## 🧩 ឧទាហរណ៍ — ផ្ទៀងការភ្ជាប់ server

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Connected to {server}, expected {expected_server}")
        return False

    print(f"[OK] Confirmed: Connected to {server}")
    return True
```

ក្នុងឧទាហរណ៍នេះ `account_info_string()` ប្រើដើម្បីយកឈ្មោះ server រួចផ្ទៀងថាគណនីបានភ្ជាប់ទៅបរិស្ថានជួញដូរដែលរំពឹង។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ ស្នើលក្ខណៈ string

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

នៅជំហាននេះ ស្នើលក្ខណៈ string តែមួយរបស់គណនី។

* `ACCOUNT_SERVER` បញ្ជាក់ **តម្លៃណាដែលត្រូវយក**
* វិធីរង់ចាំចម្លើយជា async
* លទ្ធផលជា string Python ធម្មតា

អ្វីដែលមិនកើតឡើងនៅទីនេះ៖

* មិនផ្ទៀងខ្លឹមសារ string
* មិនបម្លែងអក្សរធំតូច
* មិនបកស្រាយតម្លៃ

វិធីគ្រាន់តែត្រឡប់តម្លៃអក្សរដែលបានពី terminal។

---

### 2️⃣ ធ្វើការជាមួយ string ដែលបានយក

```python
if server.lower() != expected_server.lower():
```

បន្ទាប់ពីទទួលតម្លៃ កូដអ្នកចាប់ផ្តើម។

ក្នុងឧទាហរណ៍នេះ៖

* `server` — ឈ្មោះ server ពិតដែលបានពី terminal
* `expected_server` — ឈ្មោះ server ដែលអ្នក ឬយុទ្ធសាស្ត្ររំពឹង

បម្លែងតម្លៃទាំងពីរជាអក្សរតូច ដើម្បីឱ្យការប្រៀបធៀបមិនគិតអក្សរធំតូច។

---

### 3️⃣ ប្រតិកម្មចំពោះលទ្ធផលផ្ទៀង

```python
print(f"[WARNING] Connected to {server}, expected {expected_server}")
return False
```

បើ server មិនត្រូវគ្នា៖

* បង្ហាញការព្រមាន
* អនុគមន៍ត្រឡប់ `False`

នេះជាការសម្រេចដោយចេតនាក្នុងកូដកម្មវិធី។ វិធី `account_info_string()` ខ្លួនឯង៖

* មិនដឹងថា server ណាដែលចាត់ទុកថាត្រឹមត្រូវ
* មិនសម្រេចអំពីសុពលភាពនៃការភ្ជាប់

---

```python
print(f"[OK] Confirmed: Connected to {server}")
return True
```

បើ server ត្រូវគ្នា៖

* បង្ហាញការបញ្ជាក់
* អនុគមន៍ត្រឡប់ `True`

---

## សង្ខេប

ក្នុងឧទាហរណ៍នេះ `account_info_string()` ប្រើជាប្រភពសាមញ្ញនៃប៉ារ៉ាម៉ែត្រ string គណនី។

វិធីត្រឡប់តម្លៃ string តែមួយ ចំណែកការផ្ទៀង និងប្រតិកម្មចំពោះលទ្ធផលស្ថិតក្នុងកូដដែលហៅទាំងស្រុង។
