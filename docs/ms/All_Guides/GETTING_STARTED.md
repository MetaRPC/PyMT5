# Bermula dengan PyMT5

> **Persediaan Pantas & Gambaran Keseluruhan** - Mulakan automasi dagangan anda dengan PyMT5 (Python untuk MetaTrader 5) dalam beberapa minit.

---

## 🎯 Apakah itu PyMT5?

**PyMT5** ialah pustaka klien Python gred industri yang selamat jenis untuk berinteraksi dengan terminal **MetaTrader 5** melalui **gRPC** berprestasi tinggi. Ia menghapuskan pembalut DLL C++ yang rumit dan menyediakan dagangan berprogram yang langsung dan boleh dipercayai.

Ia disusun dalam **tiga lapisan** yang boleh anda gabungkan secara bebas:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — gRPC mentah, protobuf masuk/keluar, kawalan penuh.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — objek bertaip, argumen biasa.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — pembantu satu baris.

Lihat [Peta Projek](PROJECT_MAP.md) untuk cara ia bergabung.

### 🌟 Kelebihan Utama

-  **Daya Pemprosesan Tinggi**: Penstriman gRPC asli untuk tick harga sub-milisaat dan pelaksanaan dagangan.
-  **Seni Bina Tiga Lapisan**: gRPC peringkat rendah (`MT5Account`), kaedah pembalut bertaip (`MT5Service`), dan kemudahan peringkat tinggi (`MT5Sugar`).
-  **Sambungan Berdaya Tahan**: Sambung semula automatik, backoff eksponen, dan pemulihan saluran yang telus.
-  **Liputan Penuh**: API terminal MT5 yang lengkap — akaun, data pasaran, dagangan, dan penstriman masa nyata — merentas tiga lapisan.

---

## 📦 Pemasangan & muat turun

Dua cara untuk menggunakan PyMT5 — ambil **projek siap sedia kami**, atau ambil **hanya stub protobuf** dan bina klien anda sendiri.

### 1 · Ambil projek kami (disyorkan)

Keseluruhan yang kami bina: tiga lapisan (`MT5Sugar` / `MT5Service` / `MT5Account`), pembalut bertaip, dan stub yang dijana — semuanya disambung bersama. SDK tiga lapisan dihantar **bersama repositori**, jadi klonkannya dan pasang klien peringkat rendah dari `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # memasang MetaRpcMT5 (MT5Account + stub protobuf)
python examples/read_account.py     # larian pertama baca sahaja
```

Ini memberi anda `MT5Account` (peringkat rendah) dari pakej `MetaRpcMT5` yang dipasang, **ditambah** `MT5Service` dan `MT5Sugar` (lapisan pertengahan/tinggi dalam `src/pymt5/`) dan `examples/` yang boleh dijalankan.

> 🎓 **Baharu di sini? Mulakan dengan repo penuh (`git clone` di atas).** Itulah cara masuk yang terbaik: anda mendapat kesemua **tiga lapisan** bersebelahan (`MT5Account` → `MT5Service` → `MT5Sugar`) dan **contoh siap sedia yang ditulis pada setiap satunya** yang boleh anda jalankan dan baca. Pelajari SDK dengan cara ini dahulu — hanya setelah anda selesa barulah anda patut mempertimbangkan untuk membina sendiri daripada proto mentah (pilihan 2 di bawah).

> Kedua-dua ejaan import berfungsi: `from MetaRpcMT5 import MT5Account` dan `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Ambil hanya proto dan bina sendiri (gRPC mentah)

**Untuk penggunaan lanjutan — selepas anda mengenali SDK.** Langkau lapisan kami dan bercakap dengan gateway daripada stub yang dijana secara langsung. Stub dihantar dalam folder **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py`, dan para pembantu).

**Muat turun hanya folder `package/`** (bukan keseluruhan repo) — sebagai contoh:

```bash
# A) terpantas — ambil hanya subfolder (tiada sejarah git)
npx degit MetaRPC/PyMT5/package package

# B) git tulen — sparse-checkout hanya package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Kemudian pasang runtime gRPC + protobuf bersebelahannya:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

Sumber **`.proto`** mentah (untuk menjana semula stub bagi bahasa atau versi lain) terdapat pada **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **Stub bukan berdiri sendiri — ambil keseluruhan folder `package/MetaRpcMT5/`, bukan fail tunggal.** Setiap `*_pb2.py` saling mengimport adik-beradiknya dan subfolder `helpers/`. Laluan ini memberi anda **gRPC mentah tanpa SDK 3 lapisan** — lihat [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 Kunci API & Pengesahan

Menyambung ke titik akhir pengeluaran MetaRPC (`mt5.mrpc.pro:443`) memerlukan kunci API:

1. **Daftar**: Cipta akaun secara percuma di [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **Jana Kunci API**: Dalam papan pemuka Portal MetaRPC anda di [https://mrpc.pro/my](https://mrpc.pro/my), pergi ke **API Keys** untuk menjana dan menyalin token API peribadi anda.
3. **Konfigurasikan Sambungan**: Hantar kunci API / token anda bersama alamat pelayan (`mt5.mrpc.pro:443`) dalam tetapan sambungan anda — atau tetapkan pemboleh ubah persekitaran `MRPC_API_KEY` dan bukannya mengekodnya secara tetap.

> 💡 **`TRIAL` / tanpa kunci.** Belum ada akaun? Hantar nilai literal `TRIAL` sebagai kunci untuk menyambung bagi tinjauan pertama. Kunci anda sendiri — percuma daripada pendaftaran — adalah untuk penggunaan biasa.

Anda juga memerlukan akaun **demo** MT5 (login / kata laluan / pelayan, cth. `MetaQuotes-Demo`) — lihat [MT5 untuk Pemula](MT5_For_Beginners.md) untuk mencipta satu (satu klik untuk $1, atau percuma melalui terminal MT5).

### 🆔 Session ID adalah automatik

Anda tidak pernah memanggil `GetId` atau membekalkan pengepala `id`. Pada `Connect` / `ConnectEx` pelayan menjana GUID sesi terminal (`terminalInstanceGuid`) dan SDK melampirkannya — bersama `APIKey` anda — pada setiap permintaan dan stream kemudian secara automatik.

---

## 🔌 Sambung & baca akaun

Klien peringkat rendah adalah segala yang anda perlukan untuk menyambung dan membaca:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Baki: {summary.account_balance}, Equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 Dagangan pertama (demo)

Balut akaun dalam **Sugar** untuk dagangan satu baris pada akaun demo anda:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # posisi demo kecil
print("dibuka #", ticket)
await sugar.close_position(ticket)
```

Pembantu dagangan membangkitkan error apabila broker menolak — balut dalam `try/except`. Lihat [Kod Pulangan & model error](RETURN_CODES_REFERENCE.md).

---

## 🪜 Menurun satu lapisan

Sugar membalut Service, dan Service membalut Account — capai lapisan yang lebih rendah apabila anda memerlukan sesuatu yang tidak didedahkan oleh yang lebih tinggi:

```python
service = sugar.service          # MT5Service — objek bertaip
account = service.get_account()  # MT5Account — protobuf mentah

quote = await service.get_symbol_tick("EURUSD")   # tick bertaip → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # protobuf mentah *Data
```

---

## 🗺️ Peta Jalan Dokumentasi

Untuk memanfaatkan PyMT5 sepenuhnya, ikuti susunan bacaan yang dicadangkan ini:

1.  **[Projek Pertama Anda](Your_First_Project.md)** - Bina dan jalankan projek yang berfungsi dalam 10 minit.
2.  **[Peta Projek](PROJECT_MAP.md)** - Fahami 3 lapisan seni bina dan aliran interaksi.
3.  **[Glosari](GLOSSARY.md)** - Istilah penting MetaTrader 5 dan dagangan algoritma.
4.  **[MT5 untuk Pemula](MT5_For_Beginners.md)** - Panduan persediaan terminal dan akaun demo langkah demi langkah.
5.  **[Penstriman gRPC](GRPC_STREAM_MANAGEMENT.md)** - Langgan tick, dagangan, DOM, dan kemas kini posisi.
6.  **[Kod Pulangan](RETURN_CODES_REFERENCE.md)** - Rujukan lengkap kod pulangan broker dan gateway.
7.  **[Ekosistem SDK](SDK_Ecosystem.md)** - Bagaimana PyMT5 berpasangan dengan **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) untuk mencerminkan dagangan merentas akaun.
