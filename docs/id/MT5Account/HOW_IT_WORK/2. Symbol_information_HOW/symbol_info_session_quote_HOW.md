## symbol_info_session_quote — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini mendemonstrasikan cara mengambil **sesi kuotasi** untuk sebuah simbol trading menggunakan metode asynchronous tingkat rendah `symbol_info_session_quote()`.

Metode ini digunakan untuk menentukan **pada jam berapa terminal mempublikasikan kuotasi** untuk simbol tertentu pada hari tertentu dalam seminggu.

Penting:

* Ini berkaitan dengan *kuotasi*, bukan ketersediaan trading
* Sesi dapat berbeda menurut hari dalam seminggu
* Satu hari dapat memiliki beberapa sesi

---

## Method Signature

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* Metode ini bersifat asynchronous dan harus dipanggil dengan `await`
* `symbol` — nama simbol trading (misalnya, `"EURUSD"`)
* `day_of_week` — hari tertentu dalam seminggu
* `session_index` — indeks sesi dalam hari tersebut (penomoran dimulai dari `0`)
* Metode mengembalikan sebuah objek dengan waktu mulai dan selesai sesi

---

## 🧩 Contoh Kode — Mendapatkan Semua Sesi Kuotasi Mingguan

```python
days = {
    market_info_pb2.SUNDAY: "Minggu",
    market_info_pb2.MONDAY: "Senin",
    market_info_pb2.TUESDAY: "Selasa",
    market_info_pb2.WEDNESDAY: "Rabu",
    market_info_pb2.THURSDAY: "Kamis",
    market_info_pb2.FRIDAY: "Jumat",
    market_info_pb2.SATURDAY: "Sabtu"
}

print("EURUSD Sesi Kuotasi:")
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
        print(f"  {day_name:10s} Tidak ada sesi")
```

Dalam contoh ini, **sesi kuotasi pertama (`session_index = 0`)** diminta untuk setiap hari dalam seminggu.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Iterasi Melalui Hari dalam Seminggu

```python
for day_enum, day_name in days.items():
```

Kode secara berurutan beriterasi melalui semua hari dalam seminggu.

* `day_enum` digunakan saat memanggil API
* `day_name` digunakan hanya untuk output yang terformat

Setiap hari diproses secara independen.

---

### 2️⃣ Meminta Sesi Kuotasi

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

Pada langkah ini, satu panggilan asynchronous dieksekusi.

Metode menjawab pertanyaan:

> *Apakah ada sesi kuotasi dengan indeks 0 untuk simbol ini pada hari ini?*

Jika sesi ada:

* Sebuah objek dengan waktu mulai dan selesai dikembalikan

Jika tidak ada sesi:

* Server mengembalikan sebuah error
* Kontrol berpindah ke `except`

---

### 3️⃣ Format Waktu Sesi

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

Waktu mulai dan selesai sesi dikembalikan sebagai **jumlah detik dari awal hari**.

Konversi ke format `HH:MM` dilakukan sepenuhnya di sisi kode pengguna.

API hanya mengembalikan nilai waktu mentah.

---

### 4️⃣ Menampilkan Informasi Sesi

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

Jika sesi ada:

* Hari dalam seminggu ditampilkan
* Interval kuotasi ditampilkan

Ini murni representasi visual dari data.

---

### 5️⃣ Menangani Sesi yang Tidak Ada

```python
except Exception:
    print(f"  {day_name:10s} Tidak ada sesi")
```

Jika tidak ada sesi kuotasi dengan indeks `0` untuk hari yang diberikan:

* Exception ditangkap
* Pesan `Tidak ada sesi` ditampilkan

Ketiadaan sesi diperlakukan sebagai situasi normal.

---

## Ringkasan

Dalam contoh ini, `symbol_info_session_quote()` digunakan untuk mengambil informasi tentang sesi kuotasi untuk sebuah simbol trading.

Metode mengembalikan waktu mulai dan selesai untuk satu sesi pada hari dalam seminggu dan indeks yang ditentukan, dan semua logika untuk iterasi melalui hari, memformat waktu, dan menangani sesi yang tidak ada tetap berada di sisi kode pengguna.
