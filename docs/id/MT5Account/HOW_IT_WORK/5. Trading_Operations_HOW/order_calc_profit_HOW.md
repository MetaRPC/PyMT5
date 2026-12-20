## order_calc_profit — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode tingkat rendah `order_calc_profit()` untuk **menghitung potensi keuntungan atau kerugian sebelum mengeksekusi trade**.

Penting: dalam contoh ini **tidak ada operasi trading yang dilakukan**. Metode digunakan secara eksklusif untuk perhitungan — sebagai kalkulator, bukan sebagai tindakan.

Tugas utama contoh ini:

> menghitung rasio risk/reward untuk menilai kelayakan trade sebelum membuka posisi.

---

## Method Signature

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Poin utama:

* metode ini bersifat asynchronous
* tidak membuka trade
* tidak mencadangkan dana
* tidak mengubah keadaan akun
* hanya mengembalikan nilai keuntungan/kerugian yang dihitung

---

## 🧩 Contoh Kode — Perhitungan Risk/Reward

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        entry = 1.10000
        stop_loss = 1.09950  # 50 pips SL
        take_profit = 1.10100  # 100 pips TP

        # Menghitung potensi kerugian (saat SL tersentuh)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Menghitung potensi keuntungan (saat TP tersentuh)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[ANALISIS RISIKO/IMBALAN]")
        print(f"  Masuk: {entry}")
        print(f"  SL: {stop_loss} (Risiko: ${risk:.2f})")
        print(f"  TP: {take_profit} (Imbalan: ${reward:.2f})")
        print(f"  Rasio R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Koneksi dan Penyiapan

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

Pada langkah ini:

* instance MT5Account dibuat dengan kredensial koneksi
* koneksi ke terminal MetaTrader 5 dibangun melalui gRPC
* simbol grafik dasar ditentukan untuk inisialisasi

Ini adalah prosedur koneksi standar yang diperlukan sebelum operasi apa pun.

---

### 2️⃣ Mendefinisikan Parameter Trade

```python
entry = 1.10000
stop_loss = 1.09950  # 50 pips SL
take_profit = 1.10100  # 100 pips TP
```

Di sini:

* harga masuk didefinisikan (harga pembukaan yang direncanakan)
* level stop loss ditetapkan 50 pips di bawah harga masuk
* level take profit ditetapkan 100 pips di atas harga masuk

Ini adalah **nilai hipotetis** untuk tujuan perencanaan. Belum ada trade yang dibuka.

---

### 3️⃣ Menghitung Potensi Kerugian (Risiko)

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

Penting untuk dipahami:

* trade **tidak dibuka**
* kita menghitung apa yang akan terjadi jika stop loss tersentuh
* `open_price=entry` dan `close_price=stop_loss` mensimulasikan skenario terburuk
* `abs()` digunakan karena kerugian mengembalikan nilai negatif

Permintaan menjelaskan operasi yang *direncanakan*, bukan operasi nyata.

---

### 4️⃣ Menghitung Potensi Keuntungan (Imbalan)

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

Pada langkah ini:

* server menghitung keuntungan jika take profit tersentuh
* parameter trade yang sama (simbol, volume, order type)
* hanya `close_price` yang berbeda — sekarang ini adalah level take profit
* hasilnya adalah nilai positif yang merepresentasikan potensi perolehan

Tidak ada keadaan akun yang diubah dalam prosesnya.

---

### 5️⃣ Menghitung Rasio Risk/Reward

```python
rr_ratio = reward / risk
```

Di sini kode pengguna:

* membagi potensi imbalan dengan potensi risiko
* menghasilkan rasio Risk/Reward
* contoh: jika reward=$100 dan risk=$50, R:R = 2.0 (atau 1:2)

API tidak berpartisipasi dalam langkah ini — ini murni logika bisnis.

---

### 6️⃣ Menampilkan Hasil

```python
print(f"[ANALISIS RISIKO/IMBALAN]")
print(f"  Masuk: {entry}")
print(f"  SL: {stop_loss} (Risiko: ${risk:.2f})")
print(f"  TP: {take_profit} (Imbalan: ${reward:.2f})")
print(f"  Rasio R:R: 1:{rr_ratio:.2f}")
```

Contoh output:

```
[ANALISIS RISIKO/IMBALAN]
  Masuk: 1.1
  SL: 1.0995 (Risiko: $50.00)
  TP: 1.101 (Imbalan: $100.00)
  Rasio R:R: 1:2.00
```

Ini menunjukkan kepada trader bahwa untuk setiap $1 yang dipertaruhkan, mereka dapat memperoleh $2 — rasio risk/reward 1:2 yang menguntungkan.

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`order_calc_profit()`**:

* melakukan perhitungan keuntungan di sisi server
* memperhitungkan properti simbol, ukuran lot, dan pergerakan harga
* tidak membuka apa pun
* tidak memengaruhi akun

**Kode pengguna**:

* mendefinisikan level entry, stop loss, dan take profit
* melakukan dua perhitungan (risiko dan imbalan)
* menginterpretasikan hasil
* membuat keputusan trading berdasarkan rasio R:R

---

## Ringkasan

Contoh ini mengilustrasikan pola trading profesional:

> **rencanakan trade → hitung risiko → hitung imbalan → nilai rasio → buat keputusan**

Metode `order_calc_profit()` ditujukan khusus untuk tahap perencanaan dan harus digunakan **sebelum membuka trade**, bukan sesudahnya.

Metode ini memungkinkan pengambilan keputusan yang tepat tanpa mempertaruhkan keadaan akun.

**Kasus penggunaan umum:**

* Menghitung rasio risk/reward sebelum memasuki trade
* Menentukan apakah setup trade memenuhi aturan trading Anda (misalnya, minimum R:R 1:2)
* Menghitung nilai pip untuk ukuran lot yang berbeda
* Membandingkan profitabilitas di berbagai simbol
* Merencanakan strategi keluar berdasarkan ekspektasi keuntungan/kerugian
