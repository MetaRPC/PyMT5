## symbol_info_session_quote — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបយក **session តម្លៃ** សម្រាប់ symbol ជួញដូរ ដោយប្រើវិធី async កម្រិតទាប `symbol_info_session_quote()`។

វិធីនេះប្រើដើម្បីកំណត់ **ម៉ោងណាដែល terminal ផ្សាយតម្លៃ** សម្រាប់ symbol ជាក់លាក់ នៅថ្ងៃជាក់លាក់ក្នុងសប្តាហ៍។

សំខាន់៖

* នេះនិយាយអំពី *តម្លៃ* មិនមែនភាពអាចជួញដូរ
* session អាចខុសគ្នាតាមថ្ងៃក្នុងសប្តាហ៍
* ថ្ងៃមួយអាចមាន session ច្រើន

---

## ហត្ថលេខាវិធី

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ចំណុចសំខាន់៖

* វិធីនេះជា async ហើយត្រូវហៅជាមួយ `await`
* `symbol` — ឈ្មោះ symbol ជួញដូរ (ឧ. `"EURUSD"`)
* `day_of_week` — ថ្ងៃជាក់លាក់ក្នុងសប្តាហ៍
* `session_index` — index របស់ session ក្នុងថ្ងៃ (រាប់ចាប់ពី `0`)
* វិធីនេះត្រឡប់ object ដែលមានម៉ោងចាប់ផ្តើម និងបញ្ចប់ session

---

## 🧩 ឧទាហរណ៍កូដ — យក Session តម្លៃពេញសប្តាហ៍

```python
days = {
    market_info_pb2.SUNDAY: "Sunday",
    market_info_pb2.MONDAY: "Monday",
    market_info_pb2.TUESDAY: "Tuesday",
    market_info_pb2.WEDNESDAY: "Wednesday",
    market_info_pb2.THURSDAY: "Thursday",
    market_info_pb2.FRIDAY: "Friday",
    market_info_pb2.SATURDAY: "Saturday"
}

print("EURUSD Quote Sessions:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} No session")
```

ក្នុងឧទាហរណ៍នេះ **session តម្លៃទីមួយ (`session_index = 0`)** ត្រូវបានស្នើសម្រាប់ថ្ងៃនីមួយៗក្នុងសប្តាហ៍។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ ដើរតាមថ្ងៃក្នុងសប្តាហ៍

```python
for day_enum, day_name in days.items():
```

កូដដើរតាមថ្ងៃទាំងអស់ក្នុងសប្តាហ៍ ម្តងមួយតាមលំដាប់។

* `day_enum` ប្រើពេលហៅ API
* `day_name` ប្រើតែសម្រាប់ទិន្នផលដែលរៀបរួច

ថ្ងៃនីមួយៗត្រូវបានដំណើរការឯករាជ្យ។

---

### 2️⃣ ស្នើ Session តម្លៃ

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

នៅជំហាននេះ មានការហៅ async មួយ។

វិធីនេះឆ្លើយសំណួរ៖

> *តើមាន session តម្លៃ index 0 សម្រាប់ symbol នេះនៅថ្ងៃនេះទេ?*

បើ session មាន៖

* object ដែលមានម៉ោងចាប់ផ្តើម និងបញ្ចប់ត្រូវបានត្រឡប់

បើគ្មាន session៖

* server ត្រឡប់កំហុស
* ការគ្រប់គ្រងទៅដល់ `except`

---

### 3️⃣ ទម្រង់ម៉ោង Session

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

ម៉ោងចាប់ផ្តើម និងបញ្ចប់ session ត្រឡប់មកជា **ចំនួនវិនាទីពីដើមថ្ងៃ**។

ការបំប្លែងទៅទម្រង់ `HH:MM` ធ្វើទាំងស្រុងនៅខាងកូដអ្នកប្រើ។

API ត្រឡប់តែតម្លៃម៉ោងឆៅ។

---

### 4️⃣ បង្ហាញព័ត៌មាន Session

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

បើ session មាន៖

* ថ្ងៃក្នុងសប្តាហ៍ត្រូវបានបង្ហាញ
* ចន្លោះពេលតម្លៃត្រូវបានបង្ហាញ

នេះគ្រាន់តែជាការបង្ហាញទិន្នន័យឱ្យឃើញ។

---

### 5️⃣ ដោះស្រាយពេលគ្មាន Session

```python
except Exception:
    print(f"  {day_name:10s} No session")
```

បើគ្មាន session តម្លៃ index `0` សម្រាប់ថ្ងៃនោះ៖

* exception ត្រូវបានចាប់
* សារ `No session` ត្រូវបានបង្ហាញ

ការគ្មាន session ចាត់ទុកជាស្ថានភាពធម្មតា។

---

## សង្ខេប

ក្នុងឧទាហរណ៍នេះ `symbol_info_session_quote()` ប្រើដើម្បីយកព័ត៌មាន session តម្លៃសម្រាប់ symbol ជួញដូរ។

វិធីនេះត្រឡប់ម៉ោងចាប់ផ្តើម និងបញ្ចប់សម្រាប់ session មួយ តាមថ្ងៃក្នុងសប្តាហ៍ និង index ដែលជ្រើស ហើយការដើរតាមថ្ងៃ រៀបទម្រង់ម៉ោង និងដោះស្រាយ session ដែលបាត់ ទាំងអស់នៅខាងកូដអ្នកប្រើ។
