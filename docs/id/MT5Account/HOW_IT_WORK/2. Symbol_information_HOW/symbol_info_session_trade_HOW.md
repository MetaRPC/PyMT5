## symbol_info_session_trade — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menentukan **apakah trading diizinkan untuk sebuah simbol pada saat ini** menggunakan metode asynchronous tingkat rendah `symbol_info_session_trade()`.

Tidak seperti sesi kuotasi, sesi trading menjawab pertanyaan yang berbeda:

> *Dapatkah Anda **membuka dan menutup trade** untuk simbol ini sekarang?*

Ini adalah pemeriksaan keamanan yang khas digunakan sebelum mengirim order.

---

## Method Signature

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* Metode ini bersifat asynchronous dan dipanggil dengan `await`
* `symbol` — nama simbol trading
* `day_of_week` — hari dalam seminggu yang sesi tradingnya akan diperiksa
* `session_index` — indeks sesi trading dalam hari tersebut (dinomori dari `0`)
* Metode mengembalikan sebuah objek dengan waktu mulai dan selesai sesi trading

---

## 🧩 Contoh Kode — Memeriksa apakah trading diizinkan sekarang

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # Minggu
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

Dalam contoh ini, metode digunakan untuk memeriksa **satu sesi trading** pada saat ini.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Menentukan Hari dalam Seminggu Saat Ini

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

Di sini, data disiapkan untuk panggilan API.

* `datetime.weekday()` mengembalikan angka dari `0` (Senin) hingga `6` (Minggu)
* Enum `DayOfWeek` di MT5 menggunakan:

  * `0` — Minggu
  * `1` — Senin
  * …

Kode mengonversi nilai ke format yang diharapkan oleh metode `symbol_info_session_trade()`.

---

### 2️⃣ Meminta Sesi Trading

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

Pada langkah ini, satu panggilan asynchronous dilakukan.

Metode menjawab pertanyaan:

> *Apakah ada sesi trading dengan indeks 0 untuk simbol ini pada hari ini?*

Jika sesi ada:

* sebuah objek dengan waktu mulai dan selesai trading dikembalikan

Jika sesi tidak ada:

* server mengembalikan sebuah error
* kontrol berpindah ke blok `except`

---

### 3️⃣ Mengonversi Waktu Saat Ini ke Format API

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

Waktu sesi trading dikembalikan sebagai **jumlah detik dari awal hari**.

Untuk membandingkan waktu saat ini dengan batas sesi secara benar, waktu tersebut dikonversi ke format yang sama.

---

### 4️⃣ Memeriksa Kecocokan Interval Waktu

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

Ini adalah pemeriksaan utama dalam contoh.

* jika waktu saat ini berada di dalam sesi trading
* trading dianggap diizinkan

Jika waktu saat ini berada di luar interval — trading ditutup.

---

### 5️⃣ Menangani Ketiadaan Sesi Trading

```python
except Exception:
    return False
```

Jika:

* sesi trading tidak ada
* harinya adalah hari non-trading
* indeks sesi tidak ada

Fungsi mengembalikan `False`.

Ketiadaan sesi trading diperlakukan sebagai situasi normal.

---

## Ringkasan

Dalam contoh ini, `symbol_info_session_trade()` digunakan untuk memeriksa apakah trading diizinkan untuk simbol pada saat ini.

Metode mengembalikan batas waktu dari satu sesi trading, sementara semua logika untuk menentukan waktu saat ini, perbandingan, dan interpretasi hasil dilakukan di sisi kode pengguna.
