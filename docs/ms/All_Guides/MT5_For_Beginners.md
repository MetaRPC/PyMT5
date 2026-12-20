# MT5 untuk Pemula: Langkah Pertama Anda dalam Dagangan

Selamat datang! Panduan ini direka untuk pemula lengkap yang tidak pernah bekerja dengan MetaTrader 5 atau dagangan. Kami akan membimbing anda melalui segala yang perlu anda ketahui untuk bermula.

---

## Apakah itu MetaTrader 5 (MT5)?

**MetaTrader 5** ialah platform dagangan berkuasa yang digunakan oleh jutaan pedagang di seluruh dunia. Ia membolehkan anda:

- Berdagang forex, saham, komoditi, dan mata wang kripto
- Menganalisis pasaran dengan carta dan penunjuk
- Melaksanakan strategi dagangan automatik
- Memantau posisi anda secara masa nyata

Fikirkan MT5 sebagai "kokpit" anda untuk mengakses pasaran kewangan. PyMT5 membolehkan anda mengawal kokpit ini secara berprogram menggunakan Python.

---

## Akaun Demo lwn Live: Mulakan dengan Selamat

### Mengapa mulakan dengan akaun demo?

**Akaun demo** ialah akaun latihan bebas risiko dengan wang maya. Kami **sangat mengesyorkan** bermula dengan demo atas beberapa sebab:

- ✅ **Sifar risiko** - berlatih dengan dana maya (biasanya $10,000 - $100,000)
- ✅ **Keadaan pasaran sebenar** - harga langsung dan kelakuan pasaran
- ✅ **Pelajari platform** - fahami cara MT5 berfungsi sebelum merisikokan wang sebenar
- ✅ **Uji kod anda** - sempurna untuk membangun dan menguji aplikasi PyMT5 anda

### Akaun Live

**Akaun live** menggunakan wang sebenar anda. Hanya beralih ke dagangan live apabila anda:

- Memahami cara MT5 berfungsi
- Telah menguji strategi anda dengan menyeluruh pada demo
- Menyedari risiko yang terlibat

---

## Permulaan Pantas: Mencipta Akaun Demo

Anda boleh mendapatkan akaun demo MT5 dengan dua cara — **serta-merta untuk $1** melalui MetaRPC Explorer, atau **percuma** dengan mencipta satu dalam terminal MT5 (laluan langkah demi langkah di bawah).

### ⚡ Terpantas — satu klik pada mrpc.pro ($1)

**[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (taman permainan API langsung) mewujudkan akaun demo serta-merta — tiada pemasangan terminal:

1. Buka **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (log masuk dahulu). **Kunci API** anda sudah dipaparkan di bahagian atas (*Active* · **Copy key**).
2. **Pelayan demo ditetapkan kepada `MetaQuotes-Demo`**. Klik **Open demo account ($1)**. **$1 dicaj kepada baki MetaRPC anda** (akaun yang memegang kunci API anda) — *bukan* kepada broker.
3. Demo dicipta **serta-merta** dengan **login / kata laluan / pelayan** sedia — anda bahkan boleh menjalankan panggilan API sebenar terus pada halaman itu (kunci dilampirkan secara automatik).

Salin **login / kata laluan / pelayan** demo dan terus ke [Bermula](GETTING_STARTED.md) untuk menyambung dari Python.

### 🖥️ Percuma — cipta demo dalam terminal MT5

Laluan tanpa kos: cipta akaun demo MetaQuotes terus melalui aplikasi terminal MT5. Selebihnya bahagian ini membimbingnya langkah demi langkah.

### Langkah 1️⃣: Muat Turun dan Pasang Terminal MT5

1. Lawati laman web rasmi MetaTrader: [https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. Muat turun versi untuk sistem pengendalian anda (Windows/Mac/Linux)

3. Pasang aplikasi

---

### Langkah 2️⃣: Lancarkan MT5 dan Cari Panel Navigator

Apabila anda membuka aplikasi MetaTrader 5, anda biasanya akan melihat tetingkap popup yang menawarkan untuk:

- Mendaftar untuk komuniti MQL

- Membuka akaun baharu atau log masuk ke akaun sedia ada

Jika popup ini tidak muncul secara automatik, anda perlu mencari panel **Navigator**.

![Lokasi Panel Navigator](../Guide_Images/1.%20NAV.png)


**Mencari Panel Navigator:**

Panel **Navigator** biasanya terletak di **sebelah kiri** skrin, di bawah panel **Market Watch**.

**Di dalam panel Navigator** anda akan melihat beberapa bahagian:

- Accounts
- Subscriptions
- Indicators
- Expert Advisors
- Dan lain-lain

---

### Langkah 3️⃣: Membuka Akaun Demo Baharu

1. Dalam panel **Navigator**, cari bahagian **Accounts**
2. **Klik kanan** pada "Accounts"
3. Pilih **"Open an account"** dari menu konteks

Ini akan membuka panel carian pelayan broker.

---

### Langkah 4️⃣: Pilih Pelayan Demo MetaQuotes

Dalam tetingkap carian broker, anda akan melihat senarai pelayan MT5 yang tersedia.

**Untuk akaun demo pertama anda, kami akan menggunakan pilihan yang paling ringkas:**

- Cari **"MetaQuotes-Demo"** atau **"MetaQuotes Ltd"** dalam senarai
- Ini ialah pelayan demo standard yang disediakan oleh pembangun MetaTrader
- Jika anda tidak melihatnya serta-merta, guna medan carian di bahagian atas untuk mencarinya

**Pilih pelayan MetaQuotes** dan klik **Next**.

![Pemilihan Pelayan MetaQuotes](../Guide_Images/2.%20META.png)

---

### Langkah 5️⃣: Pemilihan Jenis Akaun

Pada skrin seterusnya, anda akan mempunyai pilihan:

- **Open a new demo account** (pilihan atas)
- Log masuk ke akaun sedia ada (demo atau live)

**Pilih "Open a new demo account"** dan klik **Next**.

![Buka Akaun Demo Baharu](../Guide_Images/3.%20OPEN.png)


---

### Langkah 6️⃣: Isi Maklumat Peribadi Anda

Kini anda akan melihat borang yang meminta butiran anda:

- **Name**: Nama pertama anda
- **Last Name**: Nama keluarga anda
- **Email**: Alamat e-mel anda
- **Phone**: Pilihan (boleh dilangkau untuk demo)
- **Account Type**: Pilih tetapan akaun pilihan anda
- **Deposit**: Jumlah maya (cth., $10,000)
- **Leverage**: 1:100 ialah titik permulaan yang baik
- **Currency**: USD, EUR, dll.

**Tandakan kotak** untuk bersetuju dengan terma dan syarat, kemudian klik **Next**.

![Borang Maklumat Peribadi](../Guide_Images/4.%20creator.png)

---

### Langkah 7️⃣: Simpan Kelayakan Akaun Anda

MT5 kini akan mencipta akaun demo anda dan memaparkan kelayakan anda:

**Kelayakan penting yang dipaparkan:**

- **Login**: Nombor akaun anda (cth., 591129415)
- **Password**: Kata laluan master anda untuk dagangan
- **Investor Password**: Kata laluan baca sahaja (untuk pemantauan)
- **Server**: Nama pelayan (cth., "MetaQuotes-Demo")

**⚠️ SANGAT PENTING**: **Simpan kelayakan ini dengan segera!** Anda akan memerlukannya untuk:

- Log masuk semula ke MT5
- Mengkonfigurasi PyMT5 dalam `examples/0_common/settings.json`

Klik **Finish** untuk melengkapkan penciptaan akaun.

![Kelayakan Akaun](../Guide_Images/5.%20OKK.png)

---

### Langkah 8️⃣: Konfigurasi PyMT5 dengan Kelayakan Anda

Kini setelah anda mempunyai akaun demo MT5, anda perlu mengkonfigurasi PyMT5 untuk menyambung kepadanya.

1. Buka projek PyMT5 anda
2. Navigasi ke **`examples/0_common/settings.json`**
3. Isi kelayakan yang baru anda simpan:


```json
{
  "user": 591129415,
  "password": "YourPasswordHere",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

**Nota penting:**

- **user**: Gantikan dengan nombor login anda
- **password**: Gantikan dengan kata laluan anda
- **mt_cluster**: Guna nama pelayan tepat dari MT5 (cth., "MetaQuotes-Demo")
- **host, port, grpc_server**: Disediakan oleh pasukan MetaRPC (biarkan seadanya)
- **api_key**: Kunci MetaRPC anda; `"TRIAL"` berfungsi untuk mencubanya (atau tetapkan `MRPC_API_KEY` sebaliknya)

---

### Langkah 9️⃣: Sahkan Sambungan MT5

Kembali ke terminal MT5:

1. MT5 sepatutnya log masuk anda secara automatik ke akaun demo baharu anda
2. Semak **penjuru kanan bawah** tetingkap terminal - anda sepatutnya melihat:
   - **Penunjuk sambungan hijau** (bermaksud disambung ke pelayan)
   - **Baki akaun anda** (cth., $10,000)

**Anda kini bersedia untuk menguji!**

---

### Langkah 🔟: Mula Menguji PyMT5

Dengan akaun demo MT5 anda dicipta dan `settings.json` dikonfigurasi, anda boleh mula menjalankan contoh:

```bash
# Navigasi ke folder examples
cd examples

# Jalankan contoh pertama anda
python main.py 1

# Atau jalankan secara interaktif
python main.py
```

Apabila operasi dagangan berlaku, baki akaun demo anda akan meningkat atau menurun dengan sewajarnya. **Bereksperimen dengan bebas** - ia wang maya, jadi tiada risiko!

Semua dagangan yang dilaksanakan oleh PyMT5 akan muncul dalam terminal MT5 anda secara masa nyata.

---

## 💡 Konsep Dagangan Teras

Sebelum anda mengautomasi apa-apa, inilah beberapa idea yang membuatkan selebihnya dokumen itu masuk akal.

### Perkataan tentang wang

| Istilah | Dalam satu baris |
| ---- | ----------- |
| **Balance** | Wang anda yang telah selesai (tiada dagangan terbuka dikira). |
| **Equity** | Baki **campur** keuntungan/kerugian dagangan yang anda buka sekarang. |
| **Margin** | Wang "dirizab" semasa dagangan terbuka. |
| **Free margin** | Apa yang tinggal untuk membuka dagangan baharu. |

Apabila anda membuka dagangan, Equity bergerak tick demi tick. Apabila anda menutupnya, hasil itu terlipat ke dalam baki. Dalam PyMT5 ini ialah `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()` dan `sugar.get_free_margin()`.

### Membeli dan menjual

* **Buy** (go long) — anda untung jika harga **naik**.
* **Sell** (go short) — anda untung jika harga **turun**.

Anda berdagang dalam **lots** (volume). `0.01` ialah micro lot — saiz tipikal terkecil, sempurna untuk belajar.

Dua cara untuk masuk:

* **Market order** — isi **sekarang** pada harga semasa (`sugar.buy_market` / `sugar.sell_market`).
* **Pending order** — tunggu harga. **LIMIT** menunggu harga yang lebih baik; **STOP** menunggu penembusan (`sugar.buy_limit` / `sugar.sell_stop`, …).

### Melindungi dagangan

* **Stop-Loss (SL)** — auto-tutup jika harga bergerak menentang anda sebanyak itu. Mengehadkan kerugian.
* **Take-Profit (TP)** — auto-tutup sebaik sahaja anda mencapai sasaran anda.

Tetapkannya sebagai harga, atau biarkan SDK mengiranya daripada jarak **pip**:

```python
# stop 20-pip, sasaran 40-pip, saiz ditentukan secara automatik (risiko 1% daripada baki)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Orders, positions, deals

Ini mengelirukan pendatang baharu, jadi ingat:

* **Order** ialah *arahan*.
* **Position** ialah *dagangan terbuka* yang terhasil.
* **Deal** ialah setiap *pelaksanaan* (fill) yang membina satu posisi.

Pada MT5 ini adalah perkara yang **berasingan** (tidak seperti MT4). Market BUY yang filled memberi anda **posisi**, dikenal pasti oleh **ticket** — nombor yang dikembalikan oleh `buy_market()` dan diterima oleh `close_position(ticket)`.

---

## 🧩 Memahami Jenis Kata Laluan MT5

MT5 menggunakan **dua jenis kata laluan** untuk keselamatan dan fleksibiliti:

### Master Password (Kata Laluan Utama)

- **Akses penuh** ke akaun dagangan anda
- Boleh buka/tutup dagangan, deposit/keluarkan dana, tukar tetapan
- **Ini ialah kata laluan yang anda cipta** semasa pendaftaran akaun
- Guna kata laluan ini untuk:
  - Dagangan (termasuk aplikasi PyMT5)
  - Menukar tetapan akaun
  - Mengeluarkan dana (akaun live)

### Investor Password (Kata Laluan Baca Sahaja)

- **Akses lihat sahaja** ke akaun anda
- Boleh melihat dagangan, baki, sejarah - **tetapi tidak boleh berdagang**
- Berguna untuk:
  - Berkongsi prestasi dagangan anda dengan orang lain (pelabur, rakan)
  - Memantau akaun anda tanpa risiko
  - Alat audit dan analitik

**Cara mendapatkan kata laluan investor anda:**

1. Dalam MT5, pergi ke **Tools → Options**
2. Pilih tab **Server**
3. Klik **Change** di sebelah "Investor Password"
4. Tetapkan kata laluan investor baharu

---

## Memilih Broker (Pilihan)

Walaupun anda boleh menggunakan pelayan demo MetaQuotes untuk latihan, anda mungkin mahu memilih broker tertentu untuk:

- Dagangan live kemudian
- Keadaan demo yang lebih baik (spread, instrumen)
- Sokongan serantau tertentu

### Broker MT5 Popular:

**Nota**: Ini bukan nasihat kewangan. Sentiasa lakukan penyelidikan anda sendiri sebelum memilih broker.

- **IC Markets** - Popular untuk forex dan spread rendah
- **Pepperstone** - Dikawal selia dengan baik, mesra pemula
- **OANDA** - Reputasi kukuh, menerima pelanggan AS
- **XM** - Pembukaan akaun mudah, banyak jenis akaun
- **RoboForex** - Baik untuk dagangan automatik
- **FxPro** - Keadaan dagangan demo yang cemerlang (digunakan dalam contoh PyMT5)

### Apa yang perlu dicari:

- ✅ **Pengawalseliaan** - Semak jika dikawal selia oleh FCA, ASIC, CySEC, dll.

- ✅ **Sokongan MT5** - Pastikan mereka menawarkan MT5 (bukan hanya MT4).

- ✅ **Akaun Demo** - Demo percuma tanpa luput (walaupun akaun demo biasanya bertahan 30 hari, kemudian menjadi tidak aktif).

- ✅ **Spread yang Baik** - Spread yang lebih rendah = kos dagangan yang lebih rendah.

- ✅ **Sokongan Pelanggan** - Sokongan yang responsif dalam bahasa anda.

---

## Apa Seterusnya?

Kini setelah anda mempunyai akaun demo dan memahami asasnya, anda bersedia untuk:

### 1. Menyediakan PyMT5

Ikuti panduan bermula utama kami untuk menyambung PyMT5 ke akaun MT5 anda:

👉 **[Bermula dengan PyMT5](GETTING_STARTED.md)**

### 2. Memahami Seni Bina API

PyMT5 dibina dalam **tiga tahap**, dari peringkat rendah ke peringkat tinggi. Anda boleh memilih di mana untuk bermula bergantung pada keperluan anda:

#### Tahap 1: MT5Account (Asas gRPC Peringkat Rendah)
👉 **[Gambaran Keseluruhan MT5Account](../MT5Account/MT5Account.Master.Overview.md)**

- **Panggilan gRPC langsung** ke terminal MT5
- **Asas kepada segalanya** - semua tahap lain menggunakan ini secara dalaman
- Kawalan dan fleksibiliti maksimum
- Terbaik untuk: Pengguna lanjutan yang memerlukan kawalan terperinci

#### Tahap 2: MT5Service (Pembalut Mudah)
👉 **[Gambaran Keseluruhan MT5Service](../MT5Service/MT5Service.Overview.md)**

- **Kaedah pembalut** ke atas panggilan gRPC MT5Account
- Pengendalian error dan penghuraian respons yang dipermudah
- Lebih mudah untuk digunakan berbanding gRPC mentah
- Terbaik untuk: Kebanyakan senario dagangan biasa

#### Tahap 3: MT5Sugar (Pembantu Peringkat Tinggi)
👉 **[Gambaran Keseluruhan API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- **Syntactic sugar** dan kaedah kemudahan
- Operasi boleh dirantai, tetapan lalai pintar
- Paling intuitif dan mesra pemula
- Terbaik untuk: Prototaip pantas dan strategi ringkas

---

## Peringatan Penting

### 🛡️ Keselamatan

- **Jangan sekali-kali kongsi kata laluan master anda** dengan sesiapa
- Guna kata laluan investor untuk alat pemantauan/analitik
- Simpan kelayakan anda dengan selamat (guna pengurus kata laluan)

### 📊 Pengurusan Risiko

- Akaun demo adalah **bebas risiko**, tetapi bentukkan tabiat yang baik:
  - Sentiasa guna Stop Loss
  - Jangan risikokan lebih daripada 1-2% setiap dagangan
  - Fahami pengiraan penentuan saiz posisi

### 🧪 Pengujian

- Uji semua kod PyMT5 anda **pada demo dahulu**
- Sahkan strategi selama berminggu-minggu/berbulan-bulan, bukan berhari-hari
- Dagangan kertas (demo) tidak menjamin hasil live

### 📚 Pendidikan

- Dagangan mempunyai keluk pembelajaran yang curam
- Fokus pada belajar, bukan memperoleh
- Pertimbangkan kursus, buku, dan komuniti

---

## Perintah Python yang Berguna

### Pemasangan

```bash
# Pasang pakej PyMT5 dengan semua kebergantungan
pip install MetaRpcMT5
```

### Menjalankan Contoh

```bash
# Navigasi ke folder examples dahulu
cd examples

# Pilihan 1: Jalankan contoh tertentu mengikut nombor
python main.py 1

# Pilihan 2: Menu interaktif
python main.py

# Pilihan 3: Jalankan fail contoh secara langsung
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### Menyemak Persekitaran

```bash
# Sahkan versi Python (memerlukan 3.8+)
python --version
```

---

**Bersedia untuk mula mengekod?** Pergi ke [Bermula](GETTING_STARTED.md) untuk menyambung PyMT5 ke akaun MT5 anda!

**Semoga berjaya dengan perjalanan dagangan anda! 🚀**
