## account_info_integer — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara mengambil **properti integer akun** menggunakan metode asynchronous tingkat rendah `account_info_integer()`.

Metode ini digunakan untuk meminta nilai yang direpresentasikan di MetaTrader sebagai integer: apakah trading diizinkan, besaran leverage, login akun, trade mode, dan flag atau parameter lainnya.

Tidak seperti `account_info_double()`, metode ini selalu mengembalikan sebuah **integer (`int`)**.

---

## Method Signature

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Poin Utama:**

* Metode ini bersifat asynchronous dan dipanggil dengan `await`.
* `property_id` menentukan **properti integer mana** dari akun yang diminta.
* `deadline` dan `cancellation_event` mengontrol waktu eksekusi panggilan.
* Hasilnya dikembalikan sebagai `int` Python biasa.

---

## 🧩 Contoh Kode — Pra-validasi Akun Sebelum Trading

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Periksa: apakah trading diizinkan pada akun
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Trading dinonaktifkan pada akun ini")
        return False

    # Periksa: apakah leverage dikonfigurasi dengan benar
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Pengaturan leverage tidak valid")
        return False

    print(f"[OK] Akun siap untuk trading (Leverage: 1:{leverage})")
    return True
```

Dalam contoh ini, `account_info_integer()` digunakan sebagai sumber **flag dan parameter** yang diperlukan untuk validasi dasar kesiapan akun untuk trading.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Memeriksa Izin Trading

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

Di sini, sebuah permintaan dibuat untuk satu properti integer akun — sebuah flag yang menunjukkan apakah trading diizinkan.

* metode melakukan panggilan asynchronous
* nilai kembalian adalah integer (`int`)

Dalam praktiknya, nilai ini digunakan sebagai flag boolean:

* `0` — trading dinonaktifkan
* nilai bukan nol — trading diizinkan

Metode itu sendiri **tidak menginterpretasikan** nilai ini — ia hanya mengembalikan sebuah angka.

---

### 2️⃣ Menggunakan Nilai dalam Logika Aplikasi

```python
if not trade_allowed:
    print("[ERROR] Trading dinonaktifkan pada akun ini")
    return False
```

Pada tahap ini, logika pengguna biasa dimulai:

* nilai yang diterima dari `account_info_integer()` digunakan dalam sebuah kondisi
* ketika trading dinonaktifkan, eksekusi fungsi dihentikan

Keputusan ini sepenuhnya **di luar tanggung jawab API tingkat rendah**.

---

### 3️⃣ Memeriksa Leverage

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

Di sini, panggilan kedua ke metode yang sama dilakukan, tetapi dengan `property_id` yang berbeda.

Penting:

* setiap panggilan meminta **tepat satu properti**
* metode tidak men-cache nilai
* setiap nilai diambil secara independen

---

### 4️⃣ Menerapkan Pemeriksaan

```python
if leverage < 1:
    print("[ERROR] Pengaturan leverage tidak valid")
    return False
```

Nilai yang diterima digunakan secara langsung:

* dibandingkan dengan ambang batas yang diharapkan
* ketika nilai salah, eksekusi dihentikan

Seperti pada kasus sebelumnya:

* metode tidak mengetahui leverage mana yang dianggap dapat diterima
* interpretasi nilai adalah tanggung jawab kode pemanggil

---

## Ringkasan

Dalam contoh ini, `account_info_integer()` digunakan sebagai sumber sederhana parameter integer akun.

Metode ini dipanggil beberapa kali dengan `property_id` yang berbeda, dan semua logika pengambilan keputusan dibangun di atas nilai yang dikembalikan.

Pendekatan ini memungkinkan:

* memisahkan pengambilan data dari interpretasi
* menggunakan kembali API tingkat rendah dalam strategi yang berbeda
* mengontrol perilaku logika trading secara eksplisit
