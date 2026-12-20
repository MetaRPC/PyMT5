## order_close — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode tingkat rendah `order_close()` untuk **benar-benar menutup posisi trading yang sudah terbuka**.

Tidak seperti metode perhitungan dan validasi, `order_close()` memulai **operasi trading aktual** yang:

* mengubah keadaan akun
* menutup posisi
* mengunci hasil finansial

Metode ini digunakan ketika sebuah posisi sudah ada dan `ticket`-nya diketahui.

---

## Method Signature

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

Poin utama:

* metode ini bersifat asynchronous
* mengeksekusi operasi trading
* bekerja dengan ticket tertentu
* mengembalikan hasil eksekusi

---

## 🧩 Contoh Kode — Menutup seluruh posisi

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = tutup posisi sepenuhnya
    slippage=20      # slippage maksimum yang dapat diterima
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] Posisi ditutup")
else:
    print(f"[FAILED] Kode: {result.returned_code}")
    print(f"Deskripsi: {result.returned_code_description}")
```

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Menentukan Ticket Posisi

```python
ticket=123456
```

Ticket mengidentifikasi posisi secara unik:

* metode tidak mencari posisi secara otomatis
* tidak memeriksa keberadaannya terlebih dahulu
* tanggung jawab atas kebenaran ticket berada pada pengguna

Jika ticket salah — server akan mengembalikan sebuah error.

---

### 2️⃣ Penutupan Posisi Penuh melalui `volume = 0`

```python
volume=0
```

Fitur parameter:

* `0` berarti **tutup posisi sepenuhnya**
* server menentukan sendiri volume posisi saat ini
* tidak perlu mengetahui ukuran aktual

Jika Anda menentukan `volume > 0`, maka **penutupan sebagian** akan dieksekusi.

---

### 3️⃣ Kontrol Slippage

```python
slippage=20
```

Parameter ini mengatur:

* deviasi harga maksimum yang dapat diterima
* perlindungan terhadap eksekusi yang tidak menguntungkan
* batasan trading, bukan logika API

Jika harga bergerak melampaui rentang yang dapat diterima — penutupan dapat ditolak.

---

### 4️⃣ Mengeksekusi Operasi Trading

```python
result = await account.order_close(request)
```

Pada tahap ini:

* sebuah perintah trading dikirim ke server
* upaya menutup posisi di pasar terjadi
* keadaan akun dapat berubah

Ini adalah **operasi yang tidak aman** dalam artian memengaruhi hasil trading.

---

### 5️⃣ Memeriksa Hasil Eksekusi

```python
result.returned_code
```

Return code menentukan hasil operasi:

* `10009` — eksekusi berhasil
* nilai lainnya — penolakan

Selain itu, deskripsi teks dari alasan penolakan dikembalikan.

Memeriksa hasil adalah bagian wajib dari penggunaan metode yang benar.

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`order_close()`**:

* mengirim perintah penutupan posisi
* berupaya mengeksekusinya di server
* mengembalikan hasil teknis

**Kode pengguna**:

* memilih posisi yang akan ditutup
* menentukan volume penutupan
* mengatur slippage yang dapat diterima
* menganalisis hasil
* membuat keputusan lebih lanjut

---

## Ringkasan

Metode `order_close()` digunakan untuk **penutupan posisi yang eksplisit dan terkontrol**.

Pola penggunaan yang benar:

> **bentuk permintaan → kirim → periksa hasil → bertindak lebih lanjut**

Ini adalah blok pembangun dasar untuk sistem trading otomatis, manajemen risiko, dan strategi keluar pasar.
