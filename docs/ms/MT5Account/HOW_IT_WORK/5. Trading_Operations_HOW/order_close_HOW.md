## order_close — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah peringkat rendah `order_close()` untuk **benar-benar menutup posisi dagangan yang sudah terbuka**.

Tidak seperti kaedah pengiraan dan pengesahan, `order_close()` memulakan **operasi dagangan sebenar** yang:

* mengubah keadaan akaun
* menutup posisi
* mengunci hasil kewangan

Kaedah ini digunakan apabila posisi sudah wujud dan `ticket`-nya diketahui.

---

## Tandatangan Kaedah

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

Perkara utama:

* kaedah ini tak segerak
* melaksanakan operasi dagangan
* berfungsi dengan ticket tertentu
* mengembalikan hasil pelaksanaan

---

## 🧩 Contoh Kod — Menutup keseluruhan posisi

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = tutup posisi sepenuhnya
    slippage=20      # slippage maksimum yang boleh diterima
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] Posisi ditutup")
else:
    print(f"[FAILED] Kod: {result.returned_code}")
    print(f"Penerangan: {result.returned_code_description}")
```

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Menentukan Ticket Posisi

```python
ticket=123456
```

Ticket mengenal pasti posisi secara unik:

* kaedah tidak mencari posisi secara automatik
* tidak menyemak kewujudannya terlebih dahulu
* tanggungjawab bagi ketepatan ticket terletak pada pengguna

Jika ticket tidak betul — pelayan akan mengembalikan ralat.

---

### 2️⃣ Penutupan Posisi Penuh melalui `volume = 0`

```python
volume=0
```

Ciri parameter:

* `0` bermaksud **tutup posisi sepenuhnya**
* pelayan menentukan sendiri volum posisi semasa
* tidak perlu mengetahui saiz sebenar

Jika anda menentukan `volume > 0`, **penutupan separa** akan dilaksanakan.

---

### 3️⃣ Kawalan Slippage

```python
slippage=20
```

Parameter ini menetapkan:

* sisihan harga maksimum yang boleh diterima
* perlindungan terhadap pelaksanaan yang tidak menguntungkan
* kekangan dagangan, bukan logik API

Jika harga bergerak melebihi julat yang boleh diterima — penutupan mungkin ditolak.

---

### 4️⃣ Melaksanakan Operasi Dagangan

```python
result = await account.order_close(request)
```

Pada peringkat ini:

* satu arahan dagangan dihantar ke pelayan
* percubaan untuk menutup posisi pada pasaran berlaku
* keadaan akaun mungkin berubah

Ini ialah **operasi tidak selamat** dalam erti kata ia mempengaruhi hasil dagangan.

---

### 5️⃣ Menyemak Hasil Pelaksanaan

```python
result.returned_code
```

Kod pulangan menentukan hasil operasi:

* `10009` — pelaksanaan berjaya
* sebarang nilai lain — penolakan

Selain itu, penerangan teks bagi sebab penolakan dikembalikan.

Menyemak hasil ialah sebahagian wajib daripada penggunaan kaedah yang betul.

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`order_close()`**:

* menghantar arahan tutup posisi
* cuba melaksanakannya pada pelayan
* mengembalikan hasil teknikal

**Kod pengguna**:

* memilih posisi untuk ditutup
* menentukan volum penutupan
* menetapkan slippage yang boleh diterima
* menganalisis hasil
* membuat keputusan selanjutnya

---

## Ringkasan

Kaedah `order_close()` digunakan untuk **penutupan posisi yang eksplisit dan terkawal**.

Corak penggunaan yang betul:

> **bentuk permintaan → hantar → semak hasil → bertindak selanjutnya**

Ini ialah blok binaan asas untuk sistem dagangan automatik, pengurusan risiko, dan strategi keluar pasaran.
