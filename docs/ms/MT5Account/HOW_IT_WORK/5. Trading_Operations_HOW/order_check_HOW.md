## order_check — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah peringkat rendah `order_check()` untuk **mengesahkan kebolehlaksanaan permintaan dagangan** sebelum benar-benar menghantarnya ke pelayan.

Kaedah ini digunakan pada peringkat *pengesahan pra-dagangan* dan menjawab satu soalan utama:

> "Adakah pelayan akan menerima dagangan sedemikian sekarang di bawah keadaan semasa?"

Penting: `order_check()` **tidak membuka dagangan** dan **tidak mengubah keadaan akaun**. Ia digunakan semata-mata untuk pengesahan.

---

## Tandatangan Kaedah

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

Perkara utama:

* kaedah ini tak segerak
* menerima permintaan dagangan yang hampir lengkap
* melakukan pengesahan di sisi pelayan
* tidak mencipta order dan tidak menempah dana

---

## 🧩 Contoh Kod — Menyemak berbilang volum

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Menyemak volum untuk EURUSD BUY:")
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
                f"Bebas: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Mengulang Melalui Volum Berpotensi

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

Di sini kod pengguna:

* mentakrifkan saiz posisi yang mungkin
* tidak tahu lebih awal yang mana boleh diterima
* menggunakan `order_check()` sebagai alat pengesahan

---

### 2️⃣ Membentuk Permintaan Dagangan

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

Penting:

* struktur permintaan sepadan dengan order sebenar
* semua parameter yang amat penting ditetapkan
* ini ialah dagangan yang *dirancang*, bukan dagangan sebenar

---

### 3️⃣ Pengesahan Order di Sisi Pelayan

```python
result = await account.order_check(request)
```

Pada peringkat ini pelayan menyemak:

* ketepatan parameter
* kecukupan dana
* sekatan dagangan broker
* keadaan pasaran semasa
* kemungkinan pelaksanaan (filling, deviation)

Tiada perubahan keadaan akaun berlaku.

---

### 4️⃣ Menganalisis Hasil Pengesahan

```python
result.mql_trade_check_result.returned_code
```

Tafsiran:

* `0` — order boleh dilaksanakan
* nilai bukan sifar — order akan ditolak

Selain itu dikembalikan:

* margin yang dikira
* margin bebas selepas dagangan
* komen teks yang menerangkan sebab penolakan

---

### 5️⃣ Mengenal Pasti Julat Volum yang Boleh Diterima

Dengan mengulang melalui volum, kod pengguna:

* mencari volum maksimum yang boleh diterima
* melihat di mana penolakan bermula
* mendapat sebab tepat bagi had tersebut

Ini ialah peringkat akhir sebelum dagangan sebenar.

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`order_check()`**:

* mengesahkan permintaan dagangan pada pelayan
* mengembalikan hasil pengesahan teknikal
* tidak membuat keputusan dagangan

**Kod pengguna**:

* membentuk parameter dagangan
* mengulang melalui volum
* mentafsir hasil
* memutuskan sama ada untuk menghantar order

---

## Ringkasan

Contoh ini menggambarkan langkah selamat terakhir sebelum berdagang:

> **semak kebolehlaksanaan → analisis hasil → buat keputusan**

Kaedah `order_check()` direka untuk pengesahan pra-dagangan yang ketat dan harus digunakan **sebelum `order_send()`**, terutamanya apabila memilih volum secara dinamik dan dalam dagangan automatik.
