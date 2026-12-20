# Dapatkan Parameter Simbol Komprehensif

> **Permintaan:** ambil semua parameter simbol sekaligus (DIREKOMENDASIKAN untuk mendapatkan banyak properti secara efisien).

**Informasi API:**

* **Low-level API:** `MT5Account.symbol_params_many(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.AccountHelper`
* **Definisi proto:** `SymbolParamsMany` (didefinisikan di `mt5-term-api-account-helper.proto`)

### RPC

* **Layanan:** `mt5_term_api.AccountHelper`
* **Metode:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Klien low-level (generated):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 Hal-hal pokok

* **Apa ini.** Dapatkan parameter simbol komprehensif dalam satu panggilan (100+ field: harga, spread, margin, swap, volume).
* **Mengapa Anda membutuhkannya.** Metode paling efisien untuk mendapatkan banyak properti simbol - satu panggilan alih-alih puluhan panggilan `symbol_info_*`.
* **Kapan menggunakannya.** Gunakan ini untuk mendapatkan informasi simbol lengkap. Gunakan `symbol_info_*` hanya untuk properti spesifik tunggal.

---

## 🎯 Tujuan

Gunakan untuk mengambil data simbol secara efisien:

* Dapatkan semua parameter simbol dalam satu panggilan yang efisien
* Ambil data untuk satu simbol tertentu atau semua simbol
* Bangun tabel perbandingan simbol yang komprehensif
* Hitung biaya trading dan margin secara efisien
* Filter dan urutkan simbol berdasarkan berbagai kriteria
* Lakukan paginasi pada daftar simbol yang besar
* Hindari beberapa panggilan RPC untuk simbol yang sama

---

## 📚 Tutorial

Untuk penjelasan rinci baris demi baris dengan contoh, lihat:
**-> [symbol_params_many - Cara kerjanya](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Signature Metode

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Pesan permintaan:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Pesan balasan:**

```protobuf
message SymbolParamsManyReply {
  oneof response {
    SymbolParamsManyData data = 1;
    Error error = 2;
  }
}

message SymbolParamsManyData {
  repeated SymbolParameters symbol_infos = 1;
  int32 symbols_total = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Struktur SymbolParameters:**

Pesan `SymbolParameters` berisi **116 field** yang dikelompokkan berdasarkan kategori:

**1. Data Harga (9 field)**

- `bid`, `ask`, `last` - Harga saat ini
- `bid_high`, `bid_low` - Rentang harga bid
- `ask_high`, `ask_low` - Rentang harga ask
- `last_high`, `last_low` - Rentang harga last

**2. Data Volume (10 field)**

- `volume`, `volume_high`, `volume_low` - Volume dalam lots
- `volume_real`, `volume_high_real`, `volume_low_real` - Volume nyata
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - Batasan volume

**3. Spread & Presisi (4 field)**

- `spread` - Spread saat ini dalam points
- `spread_float` - Flag spread mengambang
- `digits` - Digit desimal
- `point` - Nilai point

**4. Parameter Kontrak & Trade (10 field)**

- `trade_contract_size` - Ukuran kontrak
- `trade_tick_size` - Ukuran tick
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - Nilai tick

- `trade_accrued_interest` - Bunga akrual
- `trade_face_value` - Nilai nominal
- `trade_liquidity_rate` - Tingkat likuiditas
- `trade_stops_level`, `trade_freeze_level` - Level stop

**5. Persyaratan Margin (4 field)**

- `margin_initial`, `margin_maintenance` - Margin awal dan pemeliharaan
- `margin_hedged` - Margin hedged
- `margin_hedged_use_leg` - Gunakan leg untuk margin hedged

**6. Data Swap (11 field)**

- `swap_long`, `swap_short` - Swap long/short
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - Swap harian
- `swap_mode` - Mode perhitungan swap
- `swap_rollover_3days` - Hari swap tripel

**7. Statistik Sesi (14 field)**

- `session_volume`, `session_turnover`, `session_interest` - Total sesi
- `session_buy_orders_volume`, `session_sell_orders_volume` - Volume order
- `session_open`, `session_close`, `session_aw` - Harga sesi
- `session_price_settlement` - Harga settlement
- `session_price_limit_min`, `session_price_limit_max` - Batas harga
- `session_deals` - Jumlah Deal
- `session_buy_orders`, `session_sell_orders` - Jumlah order

**8. Data Opsi (3 field)**

- `option_strike` - Harga strike
- `option_mode` - Mode opsi
- `option_right` - Hak opsi (call/put)

**9. Greeks & Penetapan Harga (8 field)**

- `price_theoretical` - Harga teoretis
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Greeks
- `price_sensitivity` - Sensitivitas harga

**10. Statistik Pasar (2 field)**

- `price_change` - Perubahan harga
- `price_volatility` - Volatilitas

**11. Timestamp (8 field)**

- `time`, `time_msc` - Waktu pembaruan terakhir (timezone server broker)
- `start_time` - Waktu mulai trading
- `expiration_time` - Waktu kedaluwarsa
- `time_utc`, `time_msc_utc` - Waktu pembaruan terakhir dalam UTC
- `start_time_utc`, `expiration_time_utc` - Waktu mulai trading / kedaluwarsa dalam UTC

**12. Mode Trading (9 field)**

- `trade_calc_mode` - Mode perhitungan
- `trade_mode` - Mode trading
- `trade_exe_mode` - Mode eksekusi
- `expiration_mode` - Mode kedaluwarsa order
- `filling_mode` - Mode pengisian order
- `order_mode` - Mode order
- `order_gtc_mode` - Mode GTC
- `chart_mode` - Mode chart
- `ticks_book_depth` - Kedalaman book

**13. Identifier & Deskripsi (11 field)**

- `name` - Nama simbol
- `sym_description` - Deskripsi simbol (catatan: nama field adalah `sym_description` bukan `description`)
- `path` - Path simbol
- `currency_base`, `currency_profit`, `currency_margin` - Mata uang
- `isin` - Kode ISIN
- `basis` - Basis
- `category` - Kategori
- `page` - Halaman
- `formula` - Formula

**14. Klasifikasi (6 field)**

- `sector`, `sector_name` - Sektor
- `industry`, `industry_name` - Industri
- `country` - Negara
- `bank` - Bank

**15. Tampilan & Status (6 field)**

- `exist` - Simbol ada
- `select` - Simbol dipilih
- `visible` - Simbol terlihat
- `subscription_delay` - Penundaan langganan
- `background_color` - Warna latar belakang
- `custom` - Data kustom

**16. Exchange (1 field)**

- `exchange` - Nama exchange

**Total: 116 field** menyediakan informasi simbol komprehensif dalam satu panggilan yang efisien.

---

## 🔽 Input

| Parameter     | Type                                              | Description                                                     |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (wajib)                 | Objek request dengan parameter filter/paginasi                  |
| `deadline`    | `datetime` (opsional)                             | Deadline untuk panggilan gRPC (datetime UTC)                    |
| `cancellation_event` | `asyncio.Event` (opsional)                 | Event untuk membatalkan operasi                                 |

### Field Request:

| Field           | Type                                | Description                                      |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (opsional)                 | Filter berdasarkan nama simbol (hilangkan atau kosong = semua simbol) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (opsional) | Urutan pengurutan untuk hasil           |
| `page_number`   | `int32` (opsional)                  | Nomor halaman untuk paginasi (berbasis 0, default 0) |
| `items_per_page`| `int32` (opsional)                  | Item per halaman (0 atau hilangkan = semua item) |

---

## ⬆️ Output

| Field          | Type                        | Python Type              | Description                              |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | Daftar objek parameter simbol         |
| `symbols_total`| `int32`                     | `int`                    | Jumlah total simbol                  |
| `page_number`  | `int32` (opsional)          | `int`                    | Nomor halaman saat ini                      |
| `items_per_page`| `int32` (opsional)         | `int`                    | Item per halaman                           |

**Nilai kembalian:** Metode mengembalikan objek `SymbolParamsManyData` dengan daftar parameter simbol dan info paginasi.

---

## 🧱 Enum terkait (dari proto)

> **Catatan:** Semua enum diakses dari modul `mt5_term_api_account_helper_pb2`. Metode ini menggunakan **14 enum** dengan **231 total konstanta**.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (parameter request)

| Constant | Value | Description |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | Nama simbol menaik (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | Nama simbol menurun (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | Indeks MQL menaik |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | Indeks MQL menurun |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (untuk field `chart_mode`)

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Bar berdasarkan harga Bid |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Bar berdasarkan harga Last |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (untuk field `filling_mode`)

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - isi sepenuhnya atau batalkan |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - isi volume yang tersedia |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Mode eksekusi Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - tempatkan order di book |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (untuk field `industry`)

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | Tidak terdefinisi |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | Input Pertanian |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | Aluminium |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | Material Bangunan |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | Bahan Kimia |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | Batu Bara Kokas |
| `BMT5_INDUSTRY_COPPER` | 6 | Tembaga |
| `BMT5_INDUSTRY_GOLD` | 7 | Emas |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | Kayu & Kayu Olahan |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | Logam Industri |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | Logam Mulia |
| `BMT5_INDUSTRY_PAPER` | 11 | Kertas |
| `BMT5_INDUSTRY_SILVER` | 12 | Perak |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Bahan Kimia Khusus |
| `BMT5_INDUSTRY_STEEL` | 14 | Baja |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | Periklanan |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | Penyiaran |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | Gaming & Multimedia |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | Hiburan |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | Konten Internet |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | Penerbitan |
| `BMT5_INDUSTRY_TELECOM` | 21 | Telekomunikasi |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | Manufaktur Pakaian |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | Ritel Pakaian |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | Produsen Otomotif |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | Suku Cadang Otomotif |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | Dealer Otomotif |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | Toko Serba Ada |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | Alas Kaki & Aksesori |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | Perabotan |
| `BMT5_INDUSTRY_GAMBLING` | 30 | Perjudian |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | Ritel Perbaikan Rumah |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | Ritel Internet |
| `BMT5_INDUSTRY_LEISURE` | 33 | Rekreasi |
| `BMT5_INDUSTRY_LODGING` | 34 | Penginapan |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | Barang Mewah |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | Pengemasan & Kontainer |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | Layanan Pribadi |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | Kendaraan Rekreasi |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | Konstruksi Perumahan |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | Resor & Kasino |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | Restoran |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | Ritel Khusus |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | Manufaktur Tekstil |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | Layanan Perjalanan |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | Minuman - Pembuat Bir |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | Minuman - Non-Alkohol |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | Minuman - Kilang Anggur |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | Pembuat Gula-gula |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | Toko Diskon |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | Pendidikan & Pelatihan |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | Produk Pertanian |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | Distribusi Makanan |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | Toko Kelontong |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | Produk Rumah Tangga |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | Makanan Kemasan |
| `BMT5_INDUSTRY_TOBACCO` | 56 | Tembakau |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | Pengeboran Minyak & Gas |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | Minyak & Gas E&P |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | Peralatan Minyak & Gas |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | Minyak & Gas Terintegrasi |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | Minyak & Gas Midstream |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | Penyulingan Minyak & Gas |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | Batu Bara Termal |
| `BMT5_INDUSTRY_URANIUM` | 64 | Uranium |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Exchange Traded Fund |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | Manajemen Aset |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | Bank - Terdiversifikasi |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | Bank - Regional |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | Pasar Modal |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Closed-End Fund - Utang |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Closed-End Fund - Ekuitas |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Closed-End Fund - Asing |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | Layanan Kredit |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | Konglomerat Keuangan |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | Data & Bursa Keuangan |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | Broker Asuransi |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | Asuransi - Terdiversifikasi |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | Asuransi - Jiwa |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | Asuransi - Properti & Kecelakaan |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | Asuransi - Reasuransi |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | Asuransi - Khusus |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | Pembiayaan Hipotek |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Perusahaan Cangkang |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | Bioteknologi |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | Diagnostik & Riset |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | Produsen Obat - Umum |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | Produsen Obat - Khusus |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | Rencana Layanan Kesehatan |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | Layanan Informasi Kesehatan |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | Fasilitas Perawatan Medis |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | Perangkat Medis |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | Distribusi Medis |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | Instrumen & Perlengkapan Medis |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | Pengecer Farmasi |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | Dirgantara & Pertahanan |
| `BMT5_INDUSTRY_AIRLINES` | 96 | Maskapai Penerbangan |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | Bandara & Layanan Udara |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | Produk & Peralatan Bangunan |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | Peralatan & Perlengkapan Bisnis |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | Konglomerat |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | Layanan Konsultasi |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | Peralatan & Suku Cadang Listrik |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | Teknik & Konstruksi |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | Mesin Pertanian & Berat |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | Distribusi Industri |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | Operasi Infrastruktur |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | Layanan Pengangkutan & Logistik |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | Pelayaran Laut |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | Fabrikasi Logam |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | Kontrol Polusi & Pengolahan |
| `BMT5_INDUSTRY_RAILROADS` | 111 | Kereta Api |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | Layanan Penyewaan & Leasing |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | Layanan Keamanan & Perlindungan |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | Layanan Bisnis Khusus |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | Mesin Industri Khusus |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | Layanan Penempatan & Ketenagakerjaan |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | Perkakas & Aksesori |
| `BMT5_INDUSTRY_TRUCKING` | 118 | Angkutan Truk |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | Manajemen Limbah |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | Real Estat - Pengembangan |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | Real Estat - Terdiversifikasi |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | Layanan Real Estat |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - Terdiversifikasi |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - Fasilitas Layanan Kesehatan |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - Hotel & Motel |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - Industri |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - Hipotek |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - Perkantoran |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - Perumahan |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - Ritel |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - Khusus |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | Peralatan Komunikasi |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | Perangkat Keras Komputer |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | Elektronik Konsumen |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | Komponen Elektronik |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | Distribusi Elektronik & Komputer |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | Layanan Teknologi Informasi |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | Instrumen Ilmiah & Teknis |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | Peralatan & Material Semikonduktor |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | Semikonduktor |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | Perangkat Lunak - Aplikasi |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | Perangkat Lunak - Infrastruktur |
| `BMT5_INDUSTRY_SOLAR` | 143 | Surya |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | Utilitas - Terdiversifikasi |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | Utilitas - Produsen Listrik Independen |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | Utilitas - Terbarukan |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | Utilitas - Listrik Teregulasi |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | Utilitas - Gas Teregulasi |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | Utilitas - Air Teregulasi |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Utilitas Pertama (penanda rentang) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Utilitas Terakhir (penanda rentang) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (untuk field `option_mode`)

**Konstanta Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Opsi Eropa - eksekusi hanya saat kedaluwarsa |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Opsi Amerika - eksekusi kapan saja |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (untuk field `option_right`)

**Konstanta Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Opsi call - hak untuk membeli |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Opsi put - hak untuk menjual |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (untuk field `order_gtc_mode`)

**Konstanta Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Order Good Till Cancelled diizinkan |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Hanya order harian |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Harian tidak termasuk stop |

### `BMT5_ENUM_ORDER_TYPE` (untuk field `order_mode`)

**Konstanta Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Order Market Buy |
| `BMT5_ORDER_TYPE_SELL` | 1 | Order Market Sell |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Order tertunda Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Order tertunda Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Order tertunda Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Order tertunda Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Order tertunda Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Order tertunda Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Order Close By |

### `BMT5_ENUM_SYMBOL_SECTOR` (untuk field `sector`)

**Konstanta Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | Sektor tidak terdefinisi |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | Material Dasar |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | Layanan Komunikasi |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | Konsumen Siklis |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | Konsumen Defensif |
| `BMT5_SECTOR_CURRENCY` | 5 | Mata uang |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | Mata uang kripto |
| `BMT5_SECTOR_ENERGY` | 7 | Energi |
| `BMT5_SECTOR_FINANCIAL` | 8 | Keuangan |
| `BMT5_SECTOR_HEALTHCARE` | 9 | Layanan Kesehatan |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | Industri |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | Real Estat |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | Teknologi |
| `BMT5_SECTOR_UTILITIES` | 13 | Utilitas |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (untuk field `swap_mode`)

**Konstanta Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | Tidak ada swap |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Swap dalam points |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Swap dalam mata uang dasar simbol |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Swap dalam mata uang margin |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Swap dalam mata uang deposit |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Swap dalam mata uang keuntungan |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | Bunga tahunan dari harga saat ini |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | Bunga tahunan dari harga open |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | Buka ulang berdasarkan harga saat ini |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Buka ulang berdasarkan harga Bid |

### `BMT5_ENUM_DAY_OF_WEEK` (untuk field `swap_rollover_3days`)

**Konstanta Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | Minggu |
| `BMT5_MONDAY` | 1 | Senin |
| `BMT5_TUESDAY` | 2 | Selasa |
| `BMT5_WEDNESDAY` | 3 | Rabu |
| `BMT5_THURSDAY` | 4 | Kamis |
| `BMT5_FRIDAY` | 5 | Jumat |
| `BMT5_SATURDAY` | 6 | Sabtu |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (untuk field `trade_calc_mode`)

**Konstanta Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Mode Forex |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex tanpa leverage |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | Indeks CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD leverage |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | Saham bursa |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Futures bursa |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | Futures FORTS |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | Obligasi bursa |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | Saham MOEX |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | Obligasi MOEX |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | Jaminan layanan |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (untuk field `trade_exe_mode`)

**Konstanta Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Eksekusi berdasarkan request |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | Eksekusi instan |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | Eksekusi market |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | Eksekusi bursa |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (untuk field `trade_mode`)

**Konstanta Python:**

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | Trade dinonaktifkan |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | Hanya long diizinkan |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | Hanya short diizinkan |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | Hanya close |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | Mode trade penuh |

---

## 🧩 Catatan & Tips

* **Koneksi ulang otomatis:** Perlindungan bawaan terhadap error gRPC sementara dengan koneksi ulang otomatis melalui `execute_with_reconnect`.
* **Timeout default:** Jika `deadline` bernilai `None`, metode akan menunggu tanpa batas waktu (atau hingga timeout server).
* **Metode DIREKOMENDASIKAN:** Ini adalah cara paling efisien untuk mendapatkan data simbol - satu panggilan mengembalikan 100+ field.
* **Performa:** Mendapatkan semua parameter dalam satu panggilan jauh lebih cepat daripada beberapa panggilan `symbol_info_*`.
* **Konstruksi request:** Buat objek `SymbolParamsManyRequest` dan atur field yang diinginkan.
* **Query simbol tunggal:** Atur `symbol_name` di request untuk mendapatkan data satu simbol tertentu.
* **Query semua simbol:** Biarkan `symbol_name` kosong untuk mendapatkan semua simbol.
* **Paginasi:** Gunakan `page_number` dan `items_per_page` untuk daftar simbol besar guna mengontrol ukuran payload.
* **Urutan pengurutan:** Gunakan `sort_type` untuk mengontrol pengurutan hasil (alfabetis atau berdasarkan indeks MQL).
* **Akses field:** Akses field langsung dari objek `SymbolParameters` (mis., `info.bid`, `info.spread`).
* **Data komprehensif:** Setiap `SymbolParameters` berisi 112 field termasuk harga, volume, margin, swap, waktu sesi, dll.
* **Nilai nol:** Beberapa field mungkin bernilai nol jika tidak berlaku untuk tipe simbol.

---

## 🔗 Contoh Penggunaan

### 1) Dapatkan semua parameter untuk satu simbol (DIREKOMENDASIKAN)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Buat request untuk simbol tunggal
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Dapatkan semua parameter EURUSD
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Simbol: {info.name}")
    print(f"Deskripsi: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"Digit: {info.digits}")
    print(f"Ukuran Kontrak: {info.trade_contract_size}")
    print(f"Nilai Tick: {info.trade_tick_value}")
    print(f"Volume Min: {info.volume_min}")
    print(f"Volume Max: {info.volume_max}")
    print(f"Step Volume: {info.volume_step}")
    print(f"Swap Long: {info.swap_long}")
    print(f"Swap Short: {info.swap_short}")
```

### 2) Dapatkan semua simbol dengan paginasi

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Buat request dengan paginasi
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# Dapatkan halaman pertama
data = await account.symbol_params_many(request)

print(f"Total simbol: {data.symbols_total}")
print(f"Diambil: {len(data.symbol_infos)} simbol pada halaman {data.page_number}")
print(f"Item per halaman: {data.items_per_page}")

# Tampilkan 10 simbol pertama
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) Iterasi melalui semua halaman

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Ambil semua simbol menggunakan paginasi"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Buat request untuk halaman saat ini
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Dapatkan halaman
        data = await account.symbol_params_many(request)

        # Tambahkan simbol ke daftar
        all_symbols.extend(data.symbol_infos)

        print(f"Halaman {page_number}: Diambil {len(data.symbol_infos)} simbol")

        # Periksa apakah kita sudah mendapatkan semua simbol
        if len(all_symbols) >= data.symbols_total:
            break

        # Periksa apakah halaman ini kosong
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Total simbol yang diambil: {len(all_symbols)}")
    return all_symbols

# Penggunaan
symbols = await get_all_symbols(account)
```

### 4) Bandingkan spread antar simbol

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Dapatkan semua simbol
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Urutkan berdasarkan spread (terendah dulu)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Simbol dengan spread terendah:")
print(f"{'Simbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) Temukan simbol yang dapat ditradingkan dengan kriteria tertentu

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Dapatkan semua simbol
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Filter berdasarkan kriteria
tradeable = []
for info in data.symbol_infos:
    # Periksa apakah simbol memenuhi kriteria trading
    if (info.spread < 50 and
        info.volume_min <= 0.01 and
        info.volume_max >= 1.0 and
        info.trade_contract_size > 0):

        tradeable.append({
            'name': info.name,
            'spread': info.spread,
            'min_volume': info.volume_min,
            'max_volume': info.volume_max,
            'contract_size': info.trade_contract_size
        })

print(f"Ditemukan {len(tradeable)} simbol yang dapat ditradingkan:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) Bangun tabel perbandingan simbol

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Dapatkan simbol tertentu
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  Nilai Tick: {info.trade_tick_value}")
        print(f"  Ukuran Kontrak: {info.trade_contract_size}")
        print(f"  Volume Min/Max: {info.volume_min} / {info.volume_max}")
        print(f"  Swap Long/Short: {info.swap_long} / {info.swap_short}")
        print(f"  Margin Awal: {info.margin_initial}")
```

### 7) Dapatkan simbol dengan timeout

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Buat request
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Atur deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

try:
    data = await account.symbol_params_many(
        request,
        deadline=deadline
    )

    if data.symbol_infos:
        info = data.symbol_infos[0]
        print(f"{info.name}: Bid={info.bid}, Ask={info.ask}")

except Exception as e:
    print(f"Timeout atau error: {e}")
```

### 8) Hitung biaya trading dari parameter simbol

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Hitung biaya spread dan persyaratan margin"""

    # Dapatkan parameter simbol
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Simbol {symbol} tidak ditemukan")
        return

    info = data.symbol_infos[0]

    # Hitung biaya spread
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Persyaratan margin
    margin_initial = info.margin_initial

    print(f"\n{symbol} Biaya Trading (Volume: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  Biaya Spread: ${spread_cost:.2f}")
    print(f"  Margin Awal: ${margin_initial:.2f}")
    print(f"  Nilai Tick: ${tick_value:.2f}")
    print(f"  Ukuran Kontrak: {info.trade_contract_size}")
    print(f"  Mata Uang: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# Penggunaan
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 Lihat juga

* [symbol_info_double](./symbol_info_double.md) - Dapatkan properti double tunggal
* [symbol_info_integer](./symbol_info_integer.md) - Dapatkan properti integer tunggal
* [symbol_info_string](./symbol_info_string.md) - Dapatkan properti string tunggal
* [symbol_info_tick](./symbol_info_tick.md) - Dapatkan data tick saat ini
* [symbol_name](./symbol_name.md) - Dapatkan nama simbol berdasarkan indeks
