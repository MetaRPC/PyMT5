## order_check — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode tingkat rendah `order_check()` untuk **memverifikasi apakah permintaan trade dapat dieksekusi** sebelum benar-benar mengirimnya ke server.

Metode ini digunakan pada tahap *validasi pra-trade* dan menjawab pertanyaan kunci:

> "Akankah server menerima trade seperti itu sekarang di bawah kondisi saat ini?"

Penting: `order_check()` **tidak membuka trade** dan **tidak mengubah keadaan akun**. Metode ini digunakan secara eksklusif untuk verifikasi.

---

## Method Signature

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

Poin utama:

* metode ini bersifat asynchronous
* menerima permintaan trade yang hampir lengkap
* melakukan validasi di sisi server
* tidak membuat order dan tidak mencadangkan dana

---

## 🧩 Contoh Kode — Memeriksa beberapa volume

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Memeriksa volume untuk EURUSD BUY:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Free: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Melakukan Iterasi Melalui Volume Potensial

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

Di sini kode pengguna:

* mendefinisikan kemungkinan ukuran posisi
* tidak mengetahui sebelumnya mana yang dapat diterima
* menggunakan `order_check()` sebagai alat verifikasi

---

### 2️⃣ Membentuk Permintaan Trade

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

Penting:

* struktur permintaan cocok dengan order nyata
* semua parameter yang sangat penting diatur
* ini adalah trade yang *direncanakan*, bukan trade aktual

---

### 3️⃣ Validasi Order di Sisi Server

```python
result = await account.order_check(request)
```

Pada tahap ini server memeriksa:

* kebenaran parameter
* kecukupan dana
* pembatasan trading broker
* kondisi pasar saat ini
* kemungkinan eksekusi (filling, deviation)

Tidak ada perubahan keadaan akun yang terjadi.

---

### 4️⃣ Menganalisis Hasil Validasi

```python
result.mql_trade_check_result.returned_code
```

Interpretasi:

* `0` — order dapat dieksekusi
* nilai bukan nol — order akan ditolak

Yang juga dikembalikan:

* margin yang dihitung
* free margin setelah trade
* komentar teks yang menjelaskan alasan penolakan

---

### 5️⃣ Mengidentifikasi Rentang Volume yang Dapat Diterima

Dengan melakukan iterasi melalui volume, kode pengguna:

* menemukan volume maksimum yang dapat diterima
* melihat di mana penolakan dimulai
* mendapatkan alasan pasti dari pembatasan

Ini adalah tahap akhir sebelum trading aktual.

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`order_check()`**:

* memvalidasi permintaan trade di server
* mengembalikan hasil validasi teknis
* tidak membuat keputusan trading

**Kode pengguna**:

* membentuk parameter trade
* melakukan iterasi melalui volume
* menginterpretasikan hasil
* memutuskan apakah akan mengirim order

---

## Ringkasan

Contoh ini mengilustrasikan langkah aman terakhir sebelum trading:

> **periksa keterlaksanaan → analisis hasil → buat keputusan**

Metode `order_check()` dirancang untuk validasi pra-trade yang ketat dan harus digunakan **sebelum `order_send()`**, terutama saat memilih volume secara dinamis dan dalam trading otomatis.
