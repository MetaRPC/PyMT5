## symbol_info_session_quote — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara mendapatkan **sesi sebut harga** bagi simbol dagangan menggunakan kaedah tak segerak peringkat rendah `symbol_info_session_quote()`.

Kaedah ini digunakan untuk menentukan **pada jam berapa terminal menerbitkan sebut harga** bagi simbol tertentu pada hari tertentu dalam seminggu.

Penting:

* Ini berkaitan dengan *sebut harga*, bukan ketersediaan dagangan
* Sesi mungkin berbeza mengikut hari dalam seminggu
* Satu hari boleh mempunyai berbilang sesi

---

## Tandatangan Kaedah

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* Kaedah ini tak segerak dan mesti dipanggil dengan `await`
* `symbol` — nama simbol dagangan (contohnya, `"EURUSD"`)
* `day_of_week` — hari tertentu dalam seminggu
* `session_index` — indeks sesi dalam hari (penomboran bermula dari `0`)
* Kaedah ini mengembalikan objek dengan masa mula dan tamat sesi

---

## 🧩 Contoh Kod — Mendapatkan Semua Sesi Sebut Harga Mingguan

```python
days = {
    market_info_pb2.SUNDAY: "Ahad",
    market_info_pb2.MONDAY: "Isnin",
    market_info_pb2.TUESDAY: "Selasa",
    market_info_pb2.WEDNESDAY: "Rabu",
    market_info_pb2.THURSDAY: "Khamis",
    market_info_pb2.FRIDAY: "Jumaat",
    market_info_pb2.SATURDAY: "Sabtu"
}

print("Sesi Sebut Harga EURUSD:")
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
        print(f"  {day_name:10s} Tiada sesi")
```

Dalam contoh ini, **sesi sebut harga pertama (`session_index = 0`)** diminta untuk setiap hari dalam seminggu.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Mengulang Melalui Hari dalam Seminggu

```python
for day_enum, day_name in days.items():
```

Kod mengulang secara berurutan melalui semua hari dalam seminggu.

* `day_enum` digunakan apabila memanggil API
* `day_name` digunakan hanya untuk output berformat

Setiap hari diproses secara bebas.

---

### 2️⃣ Meminta Sesi Sebut Harga

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

Pada langkah ini, satu panggilan tak segerak dilaksanakan.

Kaedah menjawab soalan:

> *Adakah terdapat sesi sebut harga dengan indeks 0 bagi simbol ini pada hari ini?*

Jika sesi wujud:

* Satu objek dengan masa mula dan tamat dikembalikan

Jika tiada sesi:

* Pelayan mengembalikan ralat
* Kawalan beralih kepada `except`

---

### 3️⃣ Format Masa Sesi

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

Masa mula dan tamat sesi dikembalikan sebagai **bilangan saat dari permulaan hari**.

Penukaran kepada format `HH:MM` dilakukan sepenuhnya di sisi kod pengguna.

API mengembalikan hanya nilai masa mentah.

---

### 4️⃣ Memaparkan Maklumat Sesi

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

Jika sesi wujud:

* Hari dalam seminggu dipaparkan
* Selang sebut harga dipaparkan

Ini semata-mata perwakilan visual data.

---

### 5️⃣ Mengendalikan Sesi yang Tiada

```python
except Exception:
    print(f"  {day_name:10s} Tiada sesi")
```

Jika tiada sesi sebut harga dengan indeks `0` untuk hari tersebut:

* Pengecualian ditangkap
* Mesej `Tiada sesi` dipaparkan

Ketiadaan sesi dianggap sebagai keadaan biasa.

---

## Ringkasan

Dalam contoh ini, `symbol_info_session_quote()` digunakan untuk mendapatkan maklumat tentang sesi sebut harga bagi simbol dagangan.

Kaedah ini mengembalikan masa mula dan tamat bagi satu sesi untuk hari dalam seminggu dan indeks yang ditentukan, dan semua logik untuk mengulang melalui hari, memformat masa, dan mengendalikan sesi yang tiada kekal di sisi kod pengguna.
