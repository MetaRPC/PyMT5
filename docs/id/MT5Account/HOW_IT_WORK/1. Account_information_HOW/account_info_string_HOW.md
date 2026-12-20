## account_info_string — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini mendemonstrasikan cara mengambil **properti string dari akun trading** menggunakan metode asynchronous tingkat rendah `account_info_string()`.

Metode ini digunakan untuk meminta nilai yang direpresentasikan sebagai string di MetaTrader: nama server, nama akun, mata uang deposit, dan parameter teks lainnya.

Metode ini mengeksekusi **satu permintaan** dan mengembalikan **satu nilai string (`str`)**.

---

## Method Signature

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

Poin utama:

* Metode ini bersifat asynchronous dan harus dipanggil dengan `await`
* `property_id` menentukan **properti string mana** yang diminta
* `deadline` dan `cancellation_event` mengontrol waktu eksekusi
* Hasilnya dikembalikan sebagai string Python biasa (`str`)

---

## 🧩 Contoh Kode — Memverifikasi Koneksi Server

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Terhubung ke {server}, diharapkan {expected_server}")
        return False

    print(f"[OK] Dikonfirmasi: Terhubung ke {server}")
    return True
```

Dalam contoh ini, `account_info_string()` digunakan untuk mengambil nama server dan selanjutnya memverifikasi bahwa akun terhubung ke lingkungan trading yang diharapkan.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Meminta Properti String

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

Pada langkah ini, satu properti string dari akun diminta.

* `ACCOUNT_SERVER` menentukan **nilai mana yang akan diambil**
* Metode secara asynchronous menunggu balasan
* Hasilnya adalah string Python biasa

Apa yang TIDAK terjadi di sini:

* Tidak ada validasi isi string
* Tidak ada normalisasi huruf besar/kecil
* Tidak ada interpretasi nilai

Metode cukup mengembalikan nilai teks yang diterima dari terminal.

---

### 2️⃣ Bekerja dengan String yang Diambil

```python
if server.lower() != expected_server.lower():
```

Setelah menerima nilai, logika aplikasi pengguna dimulai.

Dalam contoh ini:

* `server` — nama server sebenarnya yang diterima dari terminal
* `expected_server` — nama server yang diharapkan oleh pengguna atau strategi

Kedua nilai diubah menjadi huruf kecil sehingga perbandingan tidak peka terhadap huruf besar/kecil.

---

### 3️⃣ Bereaksi terhadap Hasil Verifikasi

```python
print(f"[WARNING] Terhubung ke {server}, diharapkan {expected_server}")
return False
```

Jika server tidak cocok:

* Sebuah peringatan dicetak
* Fungsi mengembalikan `False`

Ini adalah keputusan yang disengaja dalam kode aplikasi. Metode `account_info_string()` itu sendiri:

* Tidak mengetahui server mana yang dianggap benar
* Tidak membuat keputusan apa pun tentang keabsahan koneksi

---

```python
print(f"[OK] Dikonfirmasi: Terhubung ke {server}")
return True
```

Jika server cocok:

* Sebuah konfirmasi dicetak
* Fungsi mengembalikan `True`

---

## Ringkasan

Dalam contoh ini, `account_info_string()` digunakan sebagai sumber sederhana parameter string akun.

Metode ini mengembalikan satu nilai string, sementara semua logika verifikasi dan reaksi terhadap hasil sepenuhnya berada di dalam kode pemanggil.
