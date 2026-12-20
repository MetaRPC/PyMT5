## order_calc_profit — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah peringkat rendah `order_calc_profit()` untuk **mengira potensi keuntungan atau kerugian sebelum melaksanakan dagangan**.

Penting: dalam contoh ini **tiada operasi dagangan dilakukan**. Kaedah ini digunakan semata-mata untuk pengiraan — sebagai kalkulator, bukan sebagai tindakan.

Tugas utama contoh:

> mengira nisbah risiko/ganjaran untuk menilai daya maju dagangan sebelum membuka posisi.

---

## Tandatangan Kaedah

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Perkara utama:

* kaedah ini tak segerak
* tidak membuka dagangan
* tidak menempah dana
* tidak mengubah keadaan akaun
* mengembalikan hanya nilai keuntungan/kerugian yang dikira

---

## 🧩 Contoh Kod — Pengiraan Risiko/Ganjaran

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
        stop_loss = 1.09950  # SL 50 pips
        take_profit = 1.10100  # TP 100 pips

        # Kira potensi kerugian (mencapai SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Kira potensi keuntungan (mencapai TP)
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

        print(f"[ANALISIS RISIKO/GANJARAN]")
        print(f"  Masuk: {entry}")
        print(f"  SL: {stop_loss} (Risiko: ${risk:.2f})")
        print(f"  TP: {take_profit} (Ganjaran: ${reward:.2f})")
        print(f"  Nisbah R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Sambungan dan Persediaan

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

* instance MT5Account dicipta dengan kelayakan sambungan
* sambungan ke terminal MetaTrader 5 ditubuhkan melalui gRPC
* simbol carta asas ditentukan untuk pemulaan

Ini ialah prosedur sambungan standard yang diperlukan sebelum sebarang operasi.

---

### 2️⃣ Mentakrifkan Parameter Dagangan

```python
entry = 1.10000
stop_loss = 1.09950  # SL 50 pips
take_profit = 1.10100  # TP 100 pips
```

Di sini:

* harga masuk ditakrifkan (harga pembukaan yang dirancang)
* tahap stop loss ditetapkan 50 pips di bawah masuk
* tahap take profit ditetapkan 100 pips di atas masuk

Ini ialah **nilai hipotetikal** untuk tujuan perancangan. Tiada dagangan dibuka lagi.

---

### 3️⃣ Mengira Potensi Kerugian (Risiko)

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

Penting untuk difahami:

* dagangan **tidak dibuka**
* kita mengira apa yang akan berlaku jika stop loss dicapai
* `open_price=entry` dan `close_price=stop_loss` mensimulasikan senario kes terburuk
* `abs()` digunakan kerana kerugian mengembalikan nilai negatif

Permintaan menerangkan operasi yang *dirancang*, bukan operasi sebenar.

---

### 4️⃣ Mengira Potensi Keuntungan (Ganjaran)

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

* pelayan mengira keuntungan jika take profit dicapai
* parameter dagangan yang sama (simbol, volum, jenis order)
* hanya `close_price` berbeza — kini ia ialah tahap take profit
* hasilnya ialah nilai positif yang mewakili perolehan berpotensi

Tiada keadaan akaun diubah dalam proses ini.

---

### 5️⃣ Mengira Nisbah Risiko/Ganjaran

```python
rr_ratio = reward / risk
```

Di sini kod pengguna:

* membahagikan potensi ganjaran dengan potensi risiko
* menghasilkan nisbah Risiko/Ganjaran
* contoh: jika ganjaran=$100 dan risiko=$50, R:R = 2.0 (atau 1:2)

API tidak mengambil bahagian dalam langkah ini — ia ialah logik perniagaan tulen.

---

### 6️⃣ Memaparkan Hasil

```python
print(f"[ANALISIS RISIKO/GANJARAN]")
print(f"  Masuk: {entry}")
print(f"  SL: {stop_loss} (Risiko: ${risk:.2f})")
print(f"  TP: {take_profit} (Ganjaran: ${reward:.2f})")
print(f"  Nisbah R:R: 1:{rr_ratio:.2f}")
```

Contoh output:

```
[ANALISIS RISIKO/GANJARAN]
  Masuk: 1.1
  SL: 1.0995 (Risiko: $50.00)
  TP: 1.101 (Ganjaran: $100.00)
  Nisbah R:R: 1:2.00
```

Ini menunjukkan kepada pedagang bahawa untuk setiap $1 yang dirisikokan, mereka boleh memperoleh $2 — nisbah risiko/ganjaran 1:2 yang menguntungkan.

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`order_calc_profit()`**:

* melakukan pengiraan keuntungan di sisi pelayan
* mengambil kira sifat simbol, saiz lot, dan pergerakan harga
* tidak membuka apa-apa
* tidak mempengaruhi akaun

**Kod pengguna**:

* mentakrifkan tahap masuk, stop loss, dan take profit
* membuat dua pengiraan (risiko dan ganjaran)
* mentafsir hasil
* membuat keputusan dagangan berdasarkan nisbah R:R

---

## Ringkasan

Contoh ini menggambarkan corak dagangan profesional:

> **rancang dagangan → kira risiko → kira ganjaran → nilai nisbah → buat keputusan**

Kaedah `order_calc_profit()` bertujuan tepat untuk peringkat perancangan dan harus digunakan **sebelum membuka dagangan**, bukan selepasnya.

Ia membolehkan membuat keputusan yang bermaklumat tanpa membahayakan keadaan akaun.

**Kes penggunaan biasa:**

* Mengira nisbah risiko/ganjaran sebelum memasuki dagangan
* Menentukan sama ada persediaan dagangan memenuhi peraturan dagangan anda (cth., minimum 1:2 R:R)
* Mengira nilai pip untuk saiz lot yang berbeza
* Membandingkan keberuntungan merentasi simbol yang berbeza
* Merancang strategi keluar berdasarkan keuntungan/kerugian yang dijangka
