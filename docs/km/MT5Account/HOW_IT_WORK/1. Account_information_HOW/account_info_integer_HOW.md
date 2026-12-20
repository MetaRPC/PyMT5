## account_info_integer — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបយក **លក្ខណៈ integer របស់គណនី** ដោយប្រើវិធី async កម្រិតទាប `account_info_integer()`។

វិធីនេះប្រើដើម្បីស្នើតម្លៃដែល MetaTrader តំណាងជា integer៖ ជួញដូរអនុញ្ញាតឬអត់ ទំហំ leverage, login គណនី, trade mode និង flag ឬប៉ារ៉ាម៉ែត្រផ្សេងទៀត។

ខុសពី `account_info_double()` វិធីនេះតែងតែត្រឡប់ **integer (`int`)**។

---

## ហត្ថលេខាវិធី

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**ចំណុចសំខាន់៖**

* វិធីនេះជា async ហើយហៅជាមួយ `await`។
* `property_id` បញ្ជាក់ **លក្ខណៈ integer ណា** របស់គណនីដែលត្រូវស្នើ។
* `deadline` និង `cancellation_event` គ្រប់គ្រងរយៈពេលដំណើរការការហៅ។
* លទ្ធផលត្រឡប់ជា `int` Python ធម្មតា។

---

## 🧩 ឧទាហរណ៍ — ផ្ទៀងគណនីមុនជួញដូរ

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Check: is trading allowed on the account
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Trading is disabled on this account")
        return False

    # Check: is leverage configured correctly
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Invalid leverage setting")
        return False

    print(f"[OK] Account ready to trade (Leverage: 1:{leverage})")
    return True
```

ក្នុងឧទាហរណ៍នេះ `account_info_integer()` ប្រើជាប្រភព **flag និងប៉ារ៉ាម៉ែត្រ** ដែលត្រូវការសម្រាប់ផ្ទៀងមូលដ្ឋានថាគណនីរួចរាល់សម្រាប់ជួញដូរ។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ ពិនិត្យសិទ្ធិជួញដូរ

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

នៅទីនេះ មានសំណើសម្រាប់លក្ខណៈ integer គណនីតែមួយ — flag ដែលបង្ហាញថាជួញដូរអនុញ្ញាតឬអត់។

* វិធីធ្វើការហៅ async
* តម្លៃត្រឡប់ជា integer (`int`)

ក្នុងការអនុវត្ត តម្លៃនេះប្រើជា flag `bool`៖

* `0` — ជួញដូរត្រូវបានបិទ
* តម្លៃមិនសូន្យ — ជួញដូរអនុញ្ញាត

វិធីខ្លួនឯង **មិនបកស្រាយ** តម្លៃនេះទេ — វាត្រឡប់តែលេខ។

---

### 2️⃣ ប្រើតម្លៃក្នុងកូដអ្នក

```python
if not trade_allowed:
    print("[ERROR] Trading is disabled on this account")
    return False
```

នៅដំណាក់កាលនេះ កូដធម្មតារបស់អ្នកចាប់ផ្តើម៖

* តម្លៃដែលបានពី `account_info_integer()` ប្រើក្នុងលក្ខខណ្ឌ
* ពេលជួញដូរត្រូវបានបិទ ការដំណើរការអនុគមន៍ឈប់

ការសម្រេចនេះ **នៅក្រៅទំនួលខុសត្រូវនៃ API កម្រិតទាប** ទាំងស្រុង។

---

### 3️⃣ ពិនិត្យ leverage

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

នៅទីនេះ មានការហៅទីពីរទៅវិធីដដែល ប៉ុន្តែជាមួយ `property_id` ផ្សេង។

សំខាន់៖

* ការហៅនីមួយៗស្នើ **លក្ខណៈតែមួយ**
* វិធីមិនរក្សាទុកតម្លៃ
* យកតម្លៃនីមួយៗដាច់ពីគ្នា

---

### 4️⃣ អនុវត្តការពិនិត្យ

```python
if leverage < 1:
    print("[ERROR] Invalid leverage setting")
    return False
```

តម្លៃដែលបានទទួលប្រើផ្ទាល់៖

* ប្រៀបធៀបជាមួយកម្រិតកំណត់ដែលរំពឹង
* ពេលតម្លៃមិនត្រឹមត្រូវ ការដំណើរការផ្អាក

ដូចករណីមុន៖

* វិធីមិនដឹងថា leverage ណាដែលចាត់ទុកថាទទួលយកបាន
* ការបកស្រាយតម្លៃជាទំនួលខុសត្រូវរបស់កូដដែលហៅ

---

## សង្ខេប

ក្នុងឧទាហរណ៍នេះ `account_info_integer()` ប្រើជាប្រភពសាមញ្ញនៃប៉ារ៉ាម៉ែត្រ integer គណនី។

ហៅវិធីច្រើនដង ជាមួយ `property_id` ផ្សេងៗ ហើយការសម្រេចទាំងអស់ស្ថិតលើតម្លៃដែលត្រឡប់។

វិធីនេះអនុញ្ញាតឱ្យ៖

* បំបែកការយកទិន្នន័យចេញពីការបកស្រាយ
* ប្រើ API កម្រិតទាបឡើងវិញក្នុងយុទ្ធសាស្ត្រផ្សេងៗ
* គ្រប់គ្រងការសម្រេចជួញដូរឱ្យច្បាស់
