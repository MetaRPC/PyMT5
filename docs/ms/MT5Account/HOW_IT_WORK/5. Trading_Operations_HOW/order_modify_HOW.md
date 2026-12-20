## order_modify — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah peringkat rendah `order_modify()` untuk **mengubah suai parameter bagi order yang sudah wujud**, khususnya — **menukar harga masuk bagi pending order**.

Penting untuk difahami:

* order **sudah wujud**
* ia mempunyai `ticket`
* kaedah **tidak mencipta order baharu**
* kaedah **tidak membuka posisi**

Ia digunakan apabila anda perlu menyesuaikan order yang telah diletakkan sebelum ini dengan situasi pasaran semasa.

---

## Tandatangan Kaedah

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

Perkara utama:

* kaedah ini tak segerak
* melaksanakan tindakan dagangan sebenar
* berfungsi dengan order sedia ada mengikut `ticket`
* mengubah suai **hanya parameter yang dinyatakan secara eksplisit**

---

## 🧩 Contoh Kod — Mengubah suai harga pending order

```python
# Dapatkan harga instrumen semasa
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# Kira harga baharu (15 pips di bawah pasaran)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Bentuk permintaan pengubahsuaian order
request = OrderModifyRequest(
    ticket=789012,      # ticket pending order sedia ada
    stop_loss=0,        # SL tidak diubah
    take_profit=0,      # TP tidak diubah
    price=new_price     # harga masuk baharu
)

result = await account.order_modify(request)
```

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Mendapatkan Harga Pasaran Semasa

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

Pada langkah ini:

* tick terakhir bagi simbol diminta
* harga Bid semasa digunakan
* API mengembalikan hanya data pasaran, tanpa logik dagangan

Harga digunakan sebagai asas untuk mengira harga order baharu.

---

### 2️⃣ Mengira Harga Baharu untuk Pending Order

```python
new_price = current_bid - (15 * pip_size)
```

Ini ialah logik dagangan pengguna:

* order dialihkan di bawah harga semasa
* senario biasa untuk BUY LIMIT
* jumlah peralihan (15 pips) ditetapkan oleh strategi

API tidak mengambil bahagian dalam langkah ini.

---

### 3️⃣ Membentuk OrderModifyRequest

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

Perkara utama:

* `ticket` — pengecam order yang diubah suai
* **hanya parameter `price` yang diubah**
* parameter SL dan TP ditunjukkan secara eksplisit sebagai tidak berubah

Kaedah `order_modify()` tidak membuat andaian dan tidak mengubah parameter yang tidak dihantar.

---

### 4️⃣ Menghantar Arahan Pengubahsuaian

```python
result = await account.order_modify(request)
```

Pada peringkat ini:

* satu arahan dagangan dihantar ke pelayan
* pelayan menyemak kesahihan harga baharu
* sekatan broker dan peraturan dagangan diambil kira

Order sama ada diubah suai atau operasi ditolak.

---

### 5️⃣ Hasil Operasi

Balasan mengandungi:

* kod pelaksanaan operasi
* penerangan hasil
* maklumat order yang dikemas kini

Hasil **mesti disemak** oleh kod pengguna.

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`order_modify()`**:

* menerima permintaan pengubahsuaian order
* cuba menggunakan perubahan pada pelayan
* mengembalikan hasil teknikal
* tidak mengira logik dagangan

**Kod pengguna**:

* memutuskan bila dan mengapa untuk menukar order
* mengira harga baharu
* memilih parameter untuk diubah suai
* menganalisis hasil operasi

---

## Ringkasan

Kaedah `order_modify()` digunakan untuk **pengubahsuaian parameter order sedia ada yang tepat**.

Corak penggunaan yang betul:

> **dapatkan data pasaran → kira parameter baharu → hantar pengubahsuaian → semak hasil**

Ia ialah alat utama untuk pengurusan dinamik pending order dalam strategi dagangan automatik.
