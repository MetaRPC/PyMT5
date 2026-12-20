## order_send — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah peringkat rendah `order_send()` untuk **benar-benar menghantar order dagangan** ke pelayan dengan pengendalian hasil dan logik percubaan semula.

Kaedah `order_send()` ialah titik utama bagi keseluruhan rantaian dagangan:

* pengiraan dan semakan dilakukan sebelumnya
* keadaan akaun mungkin berubah selepasnya

Di sinilah keputusan dagangan bertukar menjadi tindakan.

---

## Tandatangan Kaedah

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

Perkara utama:

* kaedah ini tak segerak
* melaksanakan operasi dagangan sebenar
* menghantar order ke pelayan
* mengembalikan hasil pelaksanaan

---

## 🧩 Contoh Kod — Order dengan logik percubaan semula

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
        print(f"[SUCCESS] Order dilaksanakan pada percubaan {attempt}")
        print(f"Dagangan: #{result.deal}, Harga: {result.price}")
        break
    else:
        print(f"[FAILED] Kod: {result.returned_code}")
        print(f"Sebab: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Membentuk Permintaan Dagangan

```python
request = OrderSendRequest(...)
```

Pada peringkat ini:

* satu order dagangan yang lengkap dibentuk
* semua parameter yang diperlukan ditentukan
* permintaan menerangkan sepenuhnya dagangan masa hadapan

Ini ialah objek yang sama yang digunakan dalam dagangan sebenar.

---

### 2️⃣ Menghantar Order ke Pelayan

```python
result = await account.order_send(request)
```

Pada setiap panggilan:

* permintaan dihantar ke pelayan dagangan
* pelayan cuba melaksanakan order
* hasil pelaksanaan dikembalikan

Penting: ketiadaan pengecualian **tidak bermaksud kejayaan**.

---

### 3️⃣ Menyemak Hasil Pelaksanaan

```python
result.returned_code
```

Kod pulangan menentukan hasil operasi:

* `10009` — order berjaya dilaksanakan
* sebarang nilai lain — penolakan

Selain itu, pelayan mengembalikan:

* nombor dagangan (`deal`)
* harga pelaksanaan (`price`)
* penerangan teks bagi sebab penolakan

---

### 4️⃣ Logik Percubaan Semula

```python
for attempt in range(...)
```

Logik percubaan semula dilaksanakan **sepenuhnya dalam kod pengguna**:

* API tidak mencuba semula secara automatik
* pengguna memutuskan berapa kali untuk mencuba
* satu jeda dikekalkan antara percubaan

Ini membolehkan penyesuaian dengan keadaan pasaran yang berubah.

---

### 5️⃣ Penamatan Gelung

Gelung ditamatkan:

* apabila order berjaya dilaksanakan
* atau selepas menghabiskan semua percubaan

Dalam kedua-dua kes, kod pengguna tahu dengan tepat hasil operasi.

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`order_send()`**:

* menghantar order dagangan
* cuba melaksanakannya pada pelayan
* mengembalikan hasil teknikal
* tidak menjamin kejayaan
* tidak mencuba semula percubaan

**Kod pengguna**:

* membentuk keputusan dagangan
* mentakrifkan strategi percubaan semula
* menganalisis hasil
* mengurus risiko penghantaran berulang

---

## Ringkasan

Kaedah `order_send()` ialah langkah akhir rantaian dagangan:

> **pengiraan → pengesahan → penghantaran → hasil**

Penggunaan yang betul sentiasa membayangkan:

* menyemak `returned_code`
* mengendalikan penolakan
* pengurusan sedar percubaan semula

Pendekatan ini menjadikan sistem dagangan teguh dan boleh diramal dalam keadaan pasaran sebenar.
