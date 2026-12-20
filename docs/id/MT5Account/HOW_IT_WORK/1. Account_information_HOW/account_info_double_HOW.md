## account_info_double — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara mengambil **properti numerik akun tertentu** menggunakan metode asynchronous tingkat rendah `account_info_double()`.

Metode ini dirancang untuk meminta **tepat satu nilai akun** yang disimpan sebagai angka floating-point (misalnya, saldo, Equity, margin level).

Metode ini melakukan **satu permintaan** dan mengembalikan **satu nilai bertipe `float`**.

Metode ini tidak melakukan agregasi, validasi, atau logika trading apa pun.

Sederhananya:

> Metode ini cukup meminta *"berikan saya properti numerik akun ini"*
> dan mengembalikan hasilnya sebagai `float` Python biasa.

---

## Method Signature

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Poin Utama:**

* Metode ini bersifat **asynchronous** dan harus dipanggil dengan `await`.
* `property_id` menentukan **properti akun mana** yang diminta.
* `deadline` dan `cancellation_event` mengontrol **waktu eksekusi panggilan**.
* Nilai kembalian adalah **`float` Python biasa**.

---

## 🧩 Contoh Kode — Memeriksa Margin Level Sebelum Trading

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

Dalam contoh ini, `account_info_double()` digunakan sebagai **blok pembangun** untuk pemeriksaan keamanan sederhana sebelum membuka trade.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Pemanggilan Metode

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

Baris ini melakukan **satu permintaan** untuk satu properti numerik akun.

* `ACCOUNT_MARGIN_LEVEL` menentukan **nilai mana yang akan diambil**
* metode secara asynchronous menunggu balasan dari terminal
* setelah eksekusi berhasil, sebuah `float` dikembalikan

Pada tahap ini:

* tidak ada validasi yang dilakukan
* tidak ada interpretasi nilai yang terjadi
* angka dikembalikan persis seperti yang diberikan oleh terminal

---

### 2️⃣ Bekerja dengan Nilai Kembalian

```python
print(f"Margin Level: {margin_level:.2f}%")
```

Nilai kembalian adalah **angka Python biasa**.

* tidak ada objek protobuf
* tidak ada struktur bertingkat
* tidak diperlukan penguraian data tambahan

Nilai tersebut dapat langsung digunakan dalam perhitungan, log, atau kondisi.

---

### 3️⃣ Menerapkan Logika Bisnis

```python
if margin_level < min_level:
    raise ValueError(...)
```

Setelah menerima nilai numerik, **logika aplikasi pengguna biasa** dimulai.

Dalam contoh ini:

* `margin_level` adalah nilai yang dikembalikan dari `account_info_double()`
* `min_level` adalah ambang batas yang ditentukan oleh logika strategi atau manajemen risiko

Kode cukup membandingkan dua angka dan membuat keputusan:

* jika margin level di bawah batas yang dapat diterima — eksekusi dihentikan
* jika kondisi terpenuhi — fungsi selesai dengan sukses

Penting untuk memahami batas tanggung jawab:

* `account_info_double()` **hanya mengembalikan sebuah angka**
* perbandingan, interpretasi, dan reaksi terhadap nilai **bukan bagian dari API**

Inilah cara metode tingkat rendah dimaksudkan untuk digunakan — sebagai sumber data yang di atasnya logika strategi Anda sendiri dibangun.

---

## Apa yang Dilakukan Metode Ini

* Meminta **satu properti numerik akun**
* Melakukan **satu panggilan asynchronous**
* Mengembalikan **satu nilai bertipe `float`**

Kasus penggunaan umum:

* pemeriksaan saldo
* pemantauan Equity
* kontrol margin dan free margin
* kondisi manajemen risiko


---

## Ringkasan

* `account_info_double()` adalah **getter tingkat rendah** untuk properti numerik akun.
* Metode ini mengambil **tepat satu properti** per panggilan.
* Metode ini mengembalikan **`float` Python yang bersih**, siap digunakan.
* Semua logika pengambilan keputusan tetap berada di sisi kode pemanggil.
