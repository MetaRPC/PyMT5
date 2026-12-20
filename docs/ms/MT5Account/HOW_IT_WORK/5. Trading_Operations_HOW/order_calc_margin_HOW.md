## order_calc_margin — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah peringkat rendah `order_calc_margin()` untuk **menganggarkan saiz posisi yang boleh diterima berdasarkan risiko yang ditentukan**.

Penting: dalam contoh ini **tiada operasi dagangan dilakukan**. Kaedah ini digunakan semata-mata untuk pengiraan — sebagai kalkulator, bukan sebagai tindakan.

Tugas utama contoh:

> memahami volum posisi yang boleh dibuka tanpa melebihi risiko akaun yang ditentukan.

---

## Tandatangan Kaedah

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

Perkara utama:

* kaedah ini tak segerak
* tidak membuka dagangan
* tidak menempah dana
* tidak mengubah keadaan akaun
* mengembalikan hanya nilai margin yang dikira

---

## 🧩 Contoh Kod — Penentuan saiz posisi berasaskan risiko

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Kira saiz posisi berdasarkan peratusan risiko"""

    # Dapatkan maklumat ringkasan akaun
    summary = await account.account_summary()

    # Risiko maksimum yang boleh diterima dalam wang
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Penentuan saiz posisi berasaskan risiko untuk {symbol}:")
    print(f"  Baki akaun: ${summary.account_balance:,.2f}")
    print(f"  Risiko: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Semak beberapa volum yang mungkin
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volum':<10} {'Margin':<15} {'% Baki':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # harga yang dikira
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Mendapatkan Baki Akaun

```python
summary = await account.account_summary()
```

Pada langkah ini:

* baki akaun semasa diperoleh
* ia digunakan sebagai asas untuk pengiraan risiko

Ini ialah data sumber, tidak berkaitan dengan dagangan.

---

### 2️⃣ Menukar Risiko daripada Peratusan kepada Wang

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

Contoh:

* baki = $10,000
* risiko = 2%
* risiko yang boleh diterima = $200

Ini ialah **logik perniagaan pengguna tulen**, bukan sebahagian daripada API.

---

### 3️⃣ Membentuk Dagangan Hipotetikal

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

Penting untuk difahami:

* dagangan **tidak dibuka**
* parameter digunakan hanya untuk pengiraan
* `open_price` boleh menjadi nilai bersyarat

Permintaan menerangkan operasi yang *dirancang*, bukan operasi sebenar.

---

### 4️⃣ Mengira Margin yang Diperlukan

```python
result = await account.order_calc_margin(request)
```

Pada langkah ini:

* pelayan mengira margin
* tetapan akaun, simbol, dan jenis order diambil kira
* satu nombor tunggal dikembalikan — `result.margin`

Tiada keadaan akaun diubah dalam proses ini.

---

### 5️⃣ Membandingkan dengan Risiko yang Boleh Diterima

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

Di sini kod pengguna:

* membandingkan margin yang dikira dengan risiko yang boleh diterima
* membuat keputusan sama ada volum ini boleh diterima

API tidak mengambil bahagian dalam langkah ini.

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`order_calc_margin()`**:

* melakukan pengiraan margin di sisi pelayan
* tidak membuka apa-apa
* tidak mempengaruhi akaun

**Kod pengguna**:

* mentakrifkan risiko
* memilih volum
* mentafsir hasil
* membuat keputusan dagangan

---

## Ringkasan

Contoh ini menggambarkan corak yang selamat dan betul:

> **rancang dagangan → kira margin → nilai risiko → buat keputusan**

Kaedah `order_calc_margin()` bertujuan tepat untuk peringkat perancangan dan harus digunakan **sebelum membuka dagangan**, bukan selepasnya.

Ia membolehkan membuat keputusan yang bermaklumat tanpa membahayakan keadaan akaun.
