## order_send — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode tingkat rendah `order_send()` untuk **benar-benar mengirim order trading** ke server dengan penanganan hasil dan logika percobaan ulang.

Metode `order_send()` adalah titik kunci dari seluruh rantai trading:

* perhitungan dan pemeriksaan dilakukan sebelumnya
* keadaan akun dapat berubah setelahnya

Di sinilah keputusan trading berubah menjadi tindakan.

---

## Method Signature

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

Poin utama:

* metode ini bersifat asynchronous
* mengeksekusi operasi trading nyata
* mengirim order ke server
* mengembalikan hasil eksekusi

---

## 🧩 Contoh Kode — Order dengan logika percobaan ulang

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Order with retry",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[ATTEMPT {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESS] Order dieksekusi pada percobaan {attempt}")
        print(f"Deal: #{result.deal}, Harga: {result.price}")
        break
    else:
        print(f"[FAILED] Kode: {result.returned_code}")
        print(f"Alasan: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Membentuk Permintaan Trading

```python
request = OrderSendRequest(...)
```

Pada tahap ini:

* order trading yang lengkap dibentuk
* semua parameter yang diperlukan ditentukan
* permintaan sepenuhnya mendeskripsikan trade yang akan datang

Ini adalah objek yang sama yang digunakan dalam trading aktual.

---

### 2️⃣ Mengirim Order ke Server

```python
result = await account.order_send(request)
```

Pada setiap panggilan:

* permintaan dikirim ke server trading
* server berupaya mengeksekusi order
* hasil eksekusi dikembalikan

Penting: ketiadaan exception **tidak berarti sukses**.

---

### 3️⃣ Memeriksa Hasil Eksekusi

```python
result.returned_code
```

Return code menentukan hasil operasi:

* `10009` — order berhasil dieksekusi
* nilai lainnya — penolakan

Selain itu, server mengembalikan:

* nomor Deal (`deal`)
* harga eksekusi (`price`)
* deskripsi teks dari alasan penolakan

---

### 4️⃣ Logika Percobaan Ulang

```python
for attempt in range(...)
```

Logika percobaan ulang diimplementasikan **sepenuhnya dalam kode pengguna**:

* API tidak melakukan percobaan ulang secara otomatis
* pengguna memutuskan berapa kali mencoba
* jeda dipertahankan di antara percobaan

Ini memungkinkan adaptasi terhadap kondisi pasar yang berubah.

---

### 5️⃣ Penyelesaian Loop

Loop berhenti:

* pada eksekusi order yang berhasil
* atau setelah menghabiskan semua percobaan

Dalam kedua kasus, kode pengguna mengetahui dengan pasti hasil operasi.

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`order_send()`**:

* mengirim order trading
* berupaya mengeksekusinya di server
* mengembalikan hasil teknis
* tidak menjamin keberhasilan
* tidak mengulang percobaan

**Kode pengguna**:

* membentuk keputusan trading
* mendefinisikan strategi percobaan ulang
* menganalisis hasil
* mengelola risiko pengiriman berulang

---

## Ringkasan

Metode `order_send()` adalah langkah akhir dari rantai trading:

> **perhitungan → validasi → pengiriman → hasil**

Penggunaan yang benar selalu menyiratkan:

* memeriksa `returned_code`
* menangani penolakan
* pengelolaan percobaan ulang yang sadar

Pendekatan ini membuat sistem trading tangguh dan dapat diprediksi dalam kondisi pasar nyata.
