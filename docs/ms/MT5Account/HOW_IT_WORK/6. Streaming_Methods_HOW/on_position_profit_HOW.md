## on_position_profit — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah penstriman peringkat rendah `on_position_profit()` untuk **bertindak balas terhadap perubahan keuntungan posisi terbuka dalam masa nyata** dan melaksanakan tindakan dagangan automatik apabila syarat yang ditentukan dipenuhi.

Dalam kes ini, take-profit berlogik dilaksanakan:

> jika keuntungan posisi mencapai nilai yang ditentukan — posisi ditutup secara automatik.

Penting: ini **bukan TP di sisi pelayan**, tetapi logik pengguna yang dibina di atas strim kemas kini.

---

## Tandatangan Kaedah

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

Perkara utama:

* kaedah ini tak segerak dan menstrim (`async for`)
* berfungsi dari semasa ke semasa, bukan sebagai panggilan sekali sahaja
* mengembalikan **kemas kini**, bukan syot kilat keadaan yang lengkap
* tidak membuat keputusan dagangan

---

## 🧩 Contoh Kod — Take-profit automatik pada sasaran keuntungan

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Auto TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Posisi #{pos.ticket} ditutup")
            else:
                print(f"[FAILED] Kod: {result.returned_code}")
                print(f"Penerangan: {result.returned_code_description}")
```

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Melanggan Strim Kemas Kini Keuntungan

```python
async for update in account.on_position_profit(...):
```

Pada peringkat ini:

* satu langganan kepada kemas kini keuntungan dicipta
* pelayan menghantar data secara berkala
* gelung berjalan sehingga dihentikan secara eksplisit

Ini ialah **strim**, bukan permintaan biasa.

---

### 2️⃣ Selang Kemas Kini

```python
interval_ms=500
```

Parameter menetapkan:

* kekerapan tinjauan pelayan
* keseimbangan antara kesegaran dan beban

Kaedah tidak berfungsi "pada peristiwa pasaran", tetapi pada selang yang ditentukan.

---

### 3️⃣ Menapis Kemas Kini Kosong

```python
ignore_empty=True
```

Apabila didayakan:

* bingkai tanpa perubahan dilangkau
* kod pengguna menerima hanya peristiwa yang bermakna

Ini memudahkan pemprosesan dan mengurangkan hingar.

---

### 4️⃣ Bekerja Hanya dengan Posisi yang Berubah

```python
for pos in update.updated_positions:
```

Penting:

* bukan semua posisi datang dalam setiap kemas kini
* hanya yang keuntungannya telah berubah
* ini ialah corak dipacu peristiwa yang biasa

---

### 5️⃣ Menyemak Syarat Pengguna

```python
if pos.profit >= target_profit:
```

Di sini **logik perniagaan pengguna** dilaksanakan:

* API tidak tahu apa itu sasaran keuntungan
* API tidak membandingkan nilai
* API hanya melaporkan fakta

---

### 6️⃣ Memulakan Tindakan Dagangan

```python
result = await account.order_close(close_req)
```

Apabila syarat dipenuhi:

* satu arahan tutup posisi dihantar
* keadaan akaun mungkin berubah
* satu operasi dagangan sebenar dilaksanakan

---

### 7️⃣ Menyemak Hasil Penutupan

```python
if result.returned_code == 10009:
```

Walaupun penutupan automatik:

* tidak dianggap berjaya secara lalai
* memerlukan pengesahan hasil (kod 10009 = pelaksanaan berjaya)
* mungkin ditolak oleh pelayan

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`on_position_profit()`**:

* membekalkan strim kemas kini keuntungan
* tidak membuat keputusan
* tidak menutup posisi

**`order_close()`**:

* melaksanakan tindakan dagangan
* cuba menutup posisi
* mengembalikan hasil

**Kod pengguna**:

* menetapkan sasaran keuntungan
* membuat keputusan penutupan
* menghubungkan peristiwa dan tindakan

---

## Corak Seni Bina

Contoh ini menggambarkan corak asas:

> **strim → syarat → tindakan**

Atau dalam istilah strategi dagangan:

> **pemerhatian → pencetus → pelaksanaan**

---

## Ringkasan

Kaedah `on_position_profit()` direka untuk **kawalan keadaan posisi yang reaktif**.

Ia membolehkan membina strategi pengurusan tersuai:

* take-profit
* logik trailing
* keluar berasaskan risiko

sambil kekal secara ketat sebagai sumber data peringkat rendah, bukan mekanisme membuat keputusan.
