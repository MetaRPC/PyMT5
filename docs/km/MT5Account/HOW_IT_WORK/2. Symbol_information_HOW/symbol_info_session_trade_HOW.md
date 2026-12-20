## symbol_info_session_trade — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបកំណត់ **ថាការជួញដូរត្រូវបានអនុញ្ញាតសម្រាប់ symbol នៅពេលនេះឬអត់** ដោយប្រើវិធី async កម្រិតទាប `symbol_info_session_trade()`។

ខុសពី session តម្លៃ session ជួញដូរឆ្លើយសំណួរផ្សេង៖

> *តើអ្នកអាច **បើក និងបិទការជួញដូរ** សម្រាប់ symbol នេះឥឡូវបានទេ?*

នេះជាការពិនិត្យសុវត្ថិភាពធម្មតា មុនដាក់ order។

---

## ហត្ថលេខាវិធី

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ចំណុចសំខាន់៖

* វិធីនេះជា async ហើយហៅជាមួយ `await`
* `symbol` — ឈ្មោះ symbol ជួញដូរ
* `day_of_week` — ថ្ងៃក្នុងសប្តាហ៍ដែលត្រូវពិនិត្យ session ជួញដូរ
* `session_index` — index របស់ session ជួញដូរក្នុងថ្ងៃ (រាប់ចាប់ពី `0`)
* វិធីនេះត្រឡប់ object ដែលមានម៉ោងចាប់ផ្តើម និងបញ្ចប់ session ជួញដូរ

---

## 🧩 ឧទាហរណ៍កូដ — ពិនិត្យថាការជួញដូរអនុញ្ញាតឥឡូវ

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # Sunday
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

ក្នុងឧទាហរណ៍នេះ វិធីនេះប្រើដើម្បីពិនិត្យ **session ជួញដូរតែមួយ** នៅពេលបច្ចុប្បន្ន។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ កំណត់ថ្ងៃបច្ចុប្បន្នក្នុងសប្តាហ៍

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

នៅទីនេះ ទិន្នន័យត្រូវបានរៀបសម្រាប់ការហៅ API។

* `datetime.weekday()` ត្រឡប់លេខពី `0` (ចន្ទ) ដល់ `6` (អាទិត្យ)
* enum `DayOfWeek` ក្នុង MT5 ប្រើ៖

  * `0` — អាទិត្យ
  * `1` — ចន្ទ
  * …

កូដបំប្លែងតម្លៃទៅទម្រង់ដែលវិធី `symbol_info_session_trade()` រំពឹង។

---

### 2️⃣ ស្នើ Session ជួញដូរ

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

នៅជំហាននេះ មានការហៅ async មួយ។

វិធីនេះឆ្លើយសំណួរ៖

> *តើមាន session ជួញដូរ index 0 សម្រាប់ symbol នេះនៅថ្ងៃនេះទេ?*

បើ session មាន៖

* object ដែលមានម៉ោងចាប់ផ្តើម និងបញ្ចប់ការជួញដូរត្រូវបានត្រឡប់

បើ session មិនមាន៖

* server ត្រឡប់កំហុស
* ការគ្រប់គ្រងទៅដល់ប្លុក `except`

---

### 3️⃣ បំប្លែងម៉ោងបច្ចុប្បន្នទៅទម្រង់ API

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

ម៉ោង session ជួញដូរត្រឡប់មកជា **ចំនួនវិនាទីពីដើមថ្ងៃ**។

ដើម្បីប្រៀបធៀបម៉ោងបច្ចុប្បន្នជាមួយព្រំ session ឱ្យត្រឹមត្រូវ វាត្រូវបានបំប្លែងទៅទម្រង់ដដែល។

---

### 4️⃣ ពិនិត្យថាស្ថិតក្នុងចន្លោះម៉ោង

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

នេះជាការពិនិត្យសំខាន់ក្នុងឧទាហរណ៍។

* បើម៉ោងបច្ចុប្បន្នស្ថិតក្នុង session ជួញដូរ
* ការជួញដូរចាត់ទុកថាត្រូវបានអនុញ្ញាត

បើម៉ោងបច្ចុប្បន្ននៅក្រៅចន្លោះ — ការជួញដូរបិទ។

---

### 5️⃣ ដោះស្រាយពេលគ្មាន Session ជួញដូរ

```python
except Exception:
    return False
```

បើ៖

* session ជួញដូរមិនមាន
* ថ្ងៃនោះមិនជួញដូរ
* index របស់ session មិនមាន

អនុគមន៍ត្រឡប់ `False`។

ការគ្មាន session ជួញដូរចាត់ទុកជាស្ថានភាពធម្មតា។

---

## សង្ខេប

ក្នុងឧទាហរណ៍នេះ `symbol_info_session_trade()` ប្រើដើម្បីពិនិត្យថាការជួញដូរត្រូវបានអនុញ្ញាតសម្រាប់ symbol នៅពេលបច្ចុប្បន្នឬអត់។

វិធីនេះត្រឡប់ព្រំម៉ោងនៃ session ជួញដូរតែមួយ ឯការកំណត់ម៉ោងបច្ចុប្បន្ន ការប្រៀបធៀប និងការអានលទ្ធផល ធ្វើនៅខាងកូដអ្នកប្រើ។
