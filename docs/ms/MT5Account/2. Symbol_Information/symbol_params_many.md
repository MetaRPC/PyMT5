# Dapatkan Parameter Simbol Menyeluruh

> **Permintaan:** dapatkan semua parameter simbol sekali gus (DISYORKAN untuk mendapatkan berbilang sifat dengan cekap).

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.symbol_params_many(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.AccountHelper`
* **Takrifan proto:** `SymbolParamsMany` (ditakrifkan dalam `mt5-term-api-account-helper.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.AccountHelper`
* **Kaedah:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Klien peringkat rendah (dijana):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 Hanya yang penting

* **Apa itu.** Dapatkan parameter simbol menyeluruh dalam satu panggilan (100+ medan: harga, spread, margin, swap, volume).
* **Mengapa anda perlukannya.** Kaedah paling cekap untuk mendapatkan berbilang sifat simbol - satu panggilan berbanding berpuluh panggilan `symbol_info_*`.
* **Bila hendak guna.** Gunakan ini untuk mendapatkan maklumat simbol lengkap. Gunakan `symbol_info_*` hanya untuk sifat tertentu tunggal.

---

## 🎯 Tujuan

Gunakannya untuk mendapatkan data simbol dengan cekap:

* Dapatkan semua parameter simbol dalam satu panggilan cekap
* Dapatkan data untuk satu simbol tertentu atau semua simbol
* Bina jadual perbandingan simbol menyeluruh
* Kira kos dagangan dan margin dengan cekap
* Tapis dan isih simbol mengikut pelbagai kriteria
* Penomboran halaman melalui senarai simbol yang besar
* Elakkan berbilang panggilan RPC untuk simbol yang sama

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang terperinci dengan contoh, lihat:
**-> [symbol_params_many - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Tandatangan Kaedah

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Mesej permintaan:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Mesej balasan:**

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

Mesej `SymbolParameters` mengandungi **116 medan** yang dikumpulkan mengikut kategori:

**1. Data Harga (9 medan)**

- `bid`, `ask`, `last` - Harga semasa
- `bid_high`, `bid_low` - Julat harga Bid
- `ask_high`, `ask_low` - Julat harga Ask
- `last_high`, `last_low` - Julat harga Last

**2. Data Volume (10 medan)**

- `volume`, `volume_high`, `volume_low` - Volume dalam lots
- `volume_real`, `volume_high_real`, `volume_low_real` - Volume sebenar
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - Kekangan volume

**3. Spread & Kejituan (4 medan)**

- `spread` - Spread semasa dalam points
- `spread_float` - Bendera floating spread
- `digits` - Digit perpuluhan
- `point` - Nilai point

**4. Parameter Kontrak & Dagangan (10 medan)**

- `trade_contract_size` - Saiz kontrak
- `trade_tick_size` - Saiz tick
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - Nilai tick

- `trade_accrued_interest` - Faedah terakru
- `trade_face_value` - Nilai muka
- `trade_liquidity_rate` - Kadar kecairan
- `trade_stops_level`, `trade_freeze_level` - Tahap stop

**5. Keperluan Margin (4 medan)**

- `margin_initial`, `margin_maintenance` - Margin awal dan penyelenggaraan
- `margin_hedged` - Margin hedged
- `margin_hedged_use_leg` - Guna leg untuk margin hedged

**6. Data Swap (11 medan)**

- `swap_long`, `swap_short` - Swap long/short
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - Swap harian
- `swap_mode` - Mod pengiraan swap
- `swap_rollover_3days` - Hari swap tiga kali ganda

**7. Statistik Sesi (14 medan)**

- `session_volume`, `session_turnover`, `session_interest` - Jumlah sesi
- `session_buy_orders_volume`, `session_sell_orders_volume` - Volume order
- `session_open`, `session_close`, `session_aw` - Harga sesi
- `session_price_settlement` - Harga penyelesaian
- `session_price_limit_min`, `session_price_limit_max` - Had harga
- `session_deals` - Bilangan dagangan
- `session_buy_orders`, `session_sell_orders` - Kiraan order

**8. Data Opsyen (3 medan)**

- `option_strike` - Harga strike
- `option_mode` - Mod opsyen
- `option_right` - Hak opsyen (call/put)

**9. Greeks & Penentuan Harga (8 medan)**

- `price_theoretical` - Harga teori
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Greeks
- `price_sensitivity` - Kepekaan harga

**10. Statistik Pasaran (2 medan)**

- `price_change` - Perubahan harga
- `price_volatility` - Kemeruapan

**11. Cap Masa (8 medan)**

- `time`, `time_msc` - Masa kemas kini terakhir (zon masa pelayan broker)
- `start_time` - Masa mula dagangan
- `expiration_time` - Masa luput
- `time_utc`, `time_msc_utc` - Masa kemas kini terakhir dalam UTC
- `start_time_utc`, `expiration_time_utc` - Masa mula dagangan / luput dalam UTC

**12. Mod Dagangan (9 medan)**

- `trade_calc_mode` - Mod pengiraan
- `trade_mode` - Mod dagangan
- `trade_exe_mode` - Mod pelaksanaan
- `expiration_mode` - Mod luput order
- `filling_mode` - Mod filling order
- `order_mode` - Mod order
- `order_gtc_mode` - Mod GTC
- `chart_mode` - Mod carta
- `ticks_book_depth` - Kedalaman buku

**13. Pengecam & Keterangan (11 medan)**

- `name` - Nama simbol
- `sym_description` - Keterangan simbol (nota: nama medan ialah `sym_description` bukan `description`)
- `path` - Laluan simbol
- `currency_base`, `currency_profit`, `currency_margin` - Mata wang
- `isin` - Kod ISIN
- `basis` - Asas
- `category` - Kategori
- `page` - Halaman
- `formula` - Formula

**14. Pengelasan (6 medan)**

- `sector`, `sector_name` - Sektor
- `industry`, `industry_name` - Industri
- `country` - Negara
- `bank` - Bank

**15. Paparan & Status (6 medan)**

- `exist` - Simbol wujud
- `select` - Simbol dipilih
- `visible` - Simbol kelihatan
- `subscription_delay` - Kelewatan langganan
- `background_color` - Warna latar belakang
- `custom` - Data custom

**16. Exchange (1 medan)**

- `exchange` - Nama exchange

**Jumlah: 116 medan** yang menyediakan maklumat simbol menyeluruh dalam satu panggilan cekap.

---

## 🔽 Input

| Parameter     | Jenis                                             | Penerangan                                                     |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (diperlukan)            | Objek permintaan dengan parameter tapis/penomboran halaman      |
| `deadline`    | `datetime` (pilihan)                              | Deadline untuk panggilan gRPC (datetime UTC)                    |
| `cancellation_event` | `asyncio.Event` (pilihan)                  | Event untuk membatalkan operasi                                 |

### Medan Permintaan:

| Medan           | Jenis                               | Penerangan                                      |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (pilihan)                  | Tapis mengikut nama simbol (tinggalkan atau kosong = semua simbol) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (pilihan) | Susunan isih untuk keputusan            |
| `page_number`   | `int32` (pilihan)                   | Nombor halaman untuk penomboran halaman (berasaskan 0, lalai 0)  |
| `items_per_page`| `int32` (pilihan)                   | Item setiap halaman (0 atau tinggalkan = semua item)           |

---

## ⬆️ Output

| Medan          | Jenis                       | Jenis Python             | Penerangan                               |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | Senarai objek parameter simbol           |
| `symbols_total`| `int32`                     | `int`                    | Jumlah bilangan simbol                   |
| `page_number`  | `int32` (pilihan)           | `int`                    | Nombor halaman semasa                    |
| `items_per_page`| `int32` (pilihan)          | `int`                    | Item setiap halaman                      |

**Nilai pulangan:** Kaedah ini mengembalikan objek `SymbolParamsManyData` dengan senarai parameter simbol dan maklumat penomboran halaman.

---

## 🧱 Enum berkaitan (daripada proto)

> **Nota:** Semua enum diakses daripada modul `mt5_term_api_account_helper_pb2`. Kaedah ini menggunakan **14 enum** dengan **231 jumlah pemalar**.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (parameter permintaan)

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | Nama simbol menaik (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | Nama simbol menurun (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | Indeks MQL menaik |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | Indeks MQL menurun |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (untuk medan `chart_mode`)

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Bar berdasarkan harga Bid |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Bar berdasarkan harga Last |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (untuk medan `filling_mode`)

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - isi sepenuhnya atau batal |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - isi volume tersedia |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Mod pelaksanaan Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - letak order dalam buku |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (untuk medan `industry`)

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | Tidak ditakrifkan |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | Input Pertanian |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | Aluminium |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | Bahan Binaan |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | Bahan Kimia |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | Arang Batu Kok |
| `BMT5_INDUSTRY_COPPER` | 6 | Tembaga |
| `BMT5_INDUSTRY_GOLD` | 7 | Emas |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | Balak & Kayu |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | Logam Industri |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | Logam Berharga |
| `BMT5_INDUSTRY_PAPER` | 11 | Kertas |
| `BMT5_INDUSTRY_SILVER` | 12 | Perak |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Bahan Kimia Khusus |
| `BMT5_INDUSTRY_STEEL` | 14 | Keluli |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | Pengiklanan |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | Penyiaran |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | Permainan & Multimedia |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | Hiburan |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | Kandungan Internet |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | Penerbitan |
| `BMT5_INDUSTRY_TELECOM` | 21 | Telekomunikasi |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | Pembuatan Pakaian |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | Runcit Pakaian |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | Pengeluar Automotif |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | Alat Ganti Automotif |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | Pengedar Automotif |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | Gedung Serbaneka |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | Kasut & Aksesori |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | Perabot |
| `BMT5_INDUSTRY_GAMBLING` | 30 | Perjudian |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | Runcit Penambahbaikan Rumah |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | Runcit Internet |
| `BMT5_INDUSTRY_LEISURE` | 33 | Riadah |
| `BMT5_INDUSTRY_LODGING` | 34 | Penginapan |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | Barangan Mewah |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | Pembungkusan & Bekas |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | Perkhidmatan Peribadi |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | Kenderaan Rekreasi |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | Pembinaan Kediaman |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | Resort & Kasino |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | Restoran |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | Runcit Khusus |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | Pembuatan Tekstil |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | Perkhidmatan Pelancongan |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | Minuman - Pembancuh Bir |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | Minuman - Bukan Alkohol |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | Minuman - Kilang Wain |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | Pembuat Gula-gula |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | Kedai Diskaun |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | Pendidikan & Latihan |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | Produk Ladang |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | Pengedaran Makanan |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | Kedai Runcit |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | Produk Isi Rumah |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | Makanan Berbungkus |
| `BMT5_INDUSTRY_TOBACCO` | 56 | Tembakau |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | Penggerudian Minyak & Gas |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | Minyak & Gas E&P |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | Peralatan Minyak & Gas |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | Minyak & Gas Bersepadu |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | Minyak & Gas Midstream |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | Penapisan Minyak & Gas |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | Arang Batu Terma |
| `BMT5_INDUSTRY_URANIUM` | 64 | Uranium |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Exchange Traded Fund |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | Pengurusan Aset |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | Bank - Pelbagai |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | Bank - Serantau |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | Pasaran Modal |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Dana Hujung Tertutup - Hutang |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Dana Hujung Tertutup - Ekuiti |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Dana Hujung Tertutup - Asing |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | Perkhidmatan Kredit |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | Konglomerat Kewangan |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | Data Kewangan & Exchange |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | Broker Insurans |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | Insurans - Pelbagai |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | Insurans - Hayat |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | Insurans - Harta & Kemalangan |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | Insurans - Insurans Semula |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | Insurans - Khusus |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | Kewangan Gadai Janji |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Syarikat Dorman |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | Bioteknologi |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | Diagnostik & Penyelidikan |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | Pengeluar Ubat - Am |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | Pengeluar Ubat - Khusus |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | Pelan Penjagaan Kesihatan |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | Perkhidmatan Maklumat Kesihatan |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | Kemudahan Penjagaan Perubatan |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | Peranti Perubatan |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | Pengedaran Perubatan |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | Instrumen & Bekalan Perubatan |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | Peruncit Farmaseutikal |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | Aeroangkasa & Pertahanan |
| `BMT5_INDUSTRY_AIRLINES` | 96 | Syarikat Penerbangan |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | Lapangan Terbang & Perkhidmatan Udara |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | Produk & Peralatan Binaan |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | Peralatan & Bekalan Perniagaan |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | Konglomerat |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | Perkhidmatan Perundingan |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | Peralatan & Alat Ganti Elektrik |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | Kejuruteraan & Pembinaan |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | Jentera Ladang & Berat |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | Pengedaran Industri |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | Operasi Infrastruktur |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | Perkhidmatan Pengangkutan & Logistik |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | Perkapalan Maritim |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | Fabrikasi Logam |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | Kawalan Pencemaran & Rawatan |
| `BMT5_INDUSTRY_RAILROADS` | 111 | Keretapi |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | Perkhidmatan Sewaan & Pajakan |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | Perkhidmatan Keselamatan & Perlindungan |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | Perkhidmatan Perniagaan Khusus |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | Jentera Industri Khusus |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | Perkhidmatan Pengambilan & Pekerjaan |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | Alat & Aksesori |
| `BMT5_INDUSTRY_TRUCKING` | 118 | Pengangkutan Lori |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | Pengurusan Sisa |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | Hartanah - Pembangunan |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | Hartanah - Pelbagai |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | Perkhidmatan Hartanah |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - Pelbagai |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - Kemudahan Penjagaan Kesihatan |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - Hotel & Motel |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - Industri |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - Gadai Janji |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - Pejabat |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - Kediaman |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - Runcit |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - Khusus |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | Peralatan Komunikasi |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | Perkakasan Komputer |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | Elektronik Pengguna |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | Komponen Elektronik |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | Pengedaran Elektronik & Komputer |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | Perkhidmatan Teknologi Maklumat |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | Instrumen Saintifik & Teknikal |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | Peralatan & Bahan Semikonduktor |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | Semikonduktor |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | Perisian - Aplikasi |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | Perisian - Infrastruktur |
| `BMT5_INDUSTRY_SOLAR` | 143 | Solar |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | Utiliti - Pelbagai |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | Utiliti - Pengeluar Kuasa Bebas |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | Utiliti - Boleh Diperbaharui |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | Utiliti - Elektrik Terkawal |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | Utiliti - Gas Terkawal |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | Utiliti - Air Terkawal |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Utiliti Pertama (penanda julat) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Utiliti Terakhir (penanda julat) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (untuk medan `option_mode`)

**Pemalar Python:**

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Opsyen Eropah - laksana hanya pada masa luput |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Opsyen Amerika - laksana bila-bila masa |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (untuk medan `option_right`)

**Pemalar Python:**

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Opsyen Call - hak untuk membeli |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Opsyen Put - hak untuk menjual |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (untuk medan `order_gtc_mode`)

**Pemalar Python:**

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Order Good Till Cancelled dibenarkan |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Order harian sahaja |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Harian tidak termasuk stops |

### `BMT5_ENUM_ORDER_TYPE` (untuk medan `order_mode`)

**Pemalar Python:**

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Order market Buy |
| `BMT5_ORDER_TYPE_SELL` | 1 | Order market Sell |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Pending order Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Pending order Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Pending order Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Pending order Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Pending order Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Pending order Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Order Close By |

### `BMT5_ENUM_SYMBOL_SECTOR` (untuk medan `sector`)

**Pemalar Python:**

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | Sektor tidak ditakrifkan |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | Bahan Asas |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | Perkhidmatan Komunikasi |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | Pengguna Berkitar |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | Pengguna Defensif |
| `BMT5_SECTOR_CURRENCY` | 5 | Mata Wang |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | Mata Wang Kripto |
| `BMT5_SECTOR_ENERGY` | 7 | Tenaga |
| `BMT5_SECTOR_FINANCIAL` | 8 | Kewangan |
| `BMT5_SECTOR_HEALTHCARE` | 9 | Penjagaan Kesihatan |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | Perindustrian |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | Hartanah |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | Teknologi |
| `BMT5_SECTOR_UTILITIES` | 13 | Utiliti |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (untuk medan `swap_mode`)

**Pemalar Python:**

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | Tiada swap |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Swap dalam points |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Swap dalam mata wang base simbol |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Swap dalam mata wang margin |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Swap dalam mata wang deposit |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Swap dalam mata wang profit |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | Faedah tahunan dari harga semasa |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | Faedah tahunan dari harga buka |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | Buka semula mengikut harga semasa |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Buka semula mengikut harga Bid |

### `BMT5_ENUM_DAY_OF_WEEK` (untuk medan `swap_rollover_3days`)

**Pemalar Python:**

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | Ahad |
| `BMT5_MONDAY` | 1 | Isnin |
| `BMT5_TUESDAY` | 2 | Selasa |
| `BMT5_WEDNESDAY` | 3 | Rabu |
| `BMT5_THURSDAY` | 4 | Khamis |
| `BMT5_FRIDAY` | 5 | Jumaat |
| `BMT5_SATURDAY` | 6 | Sabtu |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (untuk medan `trade_calc_mode`)

**Pemalar Python:**

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Mod Forex |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex tanpa leveraj |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | Indeks CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | Leveraj CFD |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | Saham exchange |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Futures exchange |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | Futures FORTS |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | Bon exchange |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | Saham MOEX |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | Bon MOEX |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | Cagaran perkhidmatan |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (untuk medan `trade_exe_mode`)

**Pemalar Python:**

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Pelaksanaan mengikut permintaan |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | Pelaksanaan segera |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | Pelaksanaan market |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | Pelaksanaan exchange |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (untuk medan `trade_mode`)

**Pemalar Python:**

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | Dagangan dilumpuhkan |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | Long sahaja dibenarkan |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | Short sahaja dibenarkan |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | Tutup sahaja |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | Mod dagangan penuh |

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Perlindungan terbina dalam terhadap error gRPC sementara dengan penyambungan semula automatik melalui `execute_with_reconnect`.
* **Timeout lalai:** Jika `deadline` ialah `None`, kaedah ini akan menunggu tanpa had (atau sehingga timeout pelayan).
* **Kaedah DISYORKAN:** Ini adalah cara paling cekap untuk mendapatkan data simbol - satu panggilan mengembalikan 100+ medan.
* **Prestasi:** Mendapatkan semua parameter dalam satu panggilan adalah jauh lebih pantas daripada berbilang panggilan `symbol_info_*`.
* **Pembinaan permintaan:** Cipta objek `SymbolParamsManyRequest` dan tetapkan medan yang dikehendaki.
* **Pertanyaan simbol tunggal:** Tetapkan `symbol_name` dalam permintaan untuk mendapatkan data bagi satu simbol tertentu.
* **Pertanyaan semua simbol:** Tinggalkan `symbol_name` kosong untuk mendapatkan semua simbol.
* **Penomboran halaman:** Guna `page_number` dan `items_per_page` untuk senarai simbol yang besar bagi mengawal saiz muatan.
* **Susunan isih:** Guna `sort_type` untuk mengawal susunan keputusan (mengikut abjad atau mengikut indeks MQL).
* **Akses medan:** Akses medan secara terus daripada objek `SymbolParameters` (cth. `info.bid`, `info.spread`).
* **Data menyeluruh:** Setiap `SymbolParameters` mengandungi 112 medan termasuk harga, volume, margin, swap, masa sesi, dll.
* **Nilai sifar:** Sesetengah medan mungkin sifar jika tidak berkenaan dengan jenis simbol.

---

## 🔗 Contoh Penggunaan

### 1) Dapatkan semua parameter untuk satu simbol (DISYORKAN)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Cipta permintaan untuk simbol tunggal
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Dapatkan semua parameter EURUSD
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Symbol: {info.name}")
    print(f"Keterangan: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Contract Size: {info.trade_contract_size}")
    print(f"Nilai Tick: {info.trade_tick_value}")
    print(f"Min Volume: {info.volume_min}")
    print(f"Max Volume: {info.volume_max}")
    print(f"Volume Step: {info.volume_step}")
    print(f"Swap Long: {info.swap_long}")
    print(f"Swap Short: {info.swap_short}")
```

### 2) Dapatkan semua simbol dengan penomboran halaman

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Cipta permintaan dengan penomboran halaman
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# Dapatkan halaman pertama
data = await account.symbol_params_many(request)

print(f"Jumlah simbol: {data.symbols_total}")
print(f"Diperoleh: {len(data.symbol_infos)} simbol pada halaman {data.page_number}")
print(f"Item setiap halaman: {data.items_per_page}")

# Paparkan 10 simbol pertama
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) Lelar melalui semua halaman

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Dapatkan semua simbol menggunakan penomboran halaman"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Cipta permintaan untuk halaman semasa
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Dapatkan halaman
        data = await account.symbol_params_many(request)

        # Tambah simbol ke senarai
        all_symbols.extend(data.symbol_infos)

        print(f"Halaman {page_number}: Diperoleh {len(data.symbol_infos)} simbol")

        # Semak sama ada kita sudah mendapatkan semua simbol
        if len(all_symbols) >= data.symbols_total:
            break

        # Semak sama ada halaman ini kosong
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Jumlah simbol diperoleh: {len(all_symbols)}")
    return all_symbols

# Penggunaan
symbols = await get_all_symbols(account)
```

### 4) Bandingkan spread merentas simbol

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Dapatkan semua simbol
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Isih mengikut spread (terendah dahulu)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Simbol dengan spread terendah:")
print(f"{'Symbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) Cari simbol yang boleh didagangkan dengan kriteria tertentu

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Dapatkan semua simbol
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Tapis mengikut kriteria
tradeable = []
for info in data.symbol_infos:
    # Semak sama ada simbol memenuhi kriteria dagangan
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

print(f"Menjumpai {len(tradeable)} simbol boleh didagangkan:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) Bina jadual perbandingan simbol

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
        print(f"  Contract Size: {info.trade_contract_size}")
        print(f"  Min/Max Volume: {info.volume_min} / {info.volume_max}")
        print(f"  Swap Long/Short: {info.swap_long} / {info.swap_short}")
        print(f"  Margin Initial: {info.margin_initial}")
```

### 7) Dapatkan simbol dengan timeout

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Cipta permintaan
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Tetapkan deadline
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

### 8) Kira kos dagangan daripada parameter simbol

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Kira kos spread dan keperluan margin"""

    # Dapatkan parameter simbol
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Simbol {symbol} tidak dijumpai")
        return

    info = data.symbol_infos[0]

    # Kira kos spread
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Keperluan margin
    margin_initial = info.margin_initial

    print(f"\n{symbol} Kos Dagangan (Volume: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  Kos Spread: ${spread_cost:.2f}")
    print(f"  Margin Awal: ${margin_initial:.2f}")
    print(f"  Nilai Tick: ${tick_value:.2f}")
    print(f"  Contract Size: {info.trade_contract_size}")
    print(f"  Mata wang: {info.currency_base}/{info.currency_profit}")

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

* [symbol_info_double](./symbol_info_double.md) - Dapatkan sifat double tunggal
* [symbol_info_integer](./symbol_info_integer.md) - Dapatkan sifat integer tunggal
* [symbol_info_string](./symbol_info_string.md) - Dapatkan sifat string tunggal
* [symbol_info_tick](./symbol_info_tick.md) - Dapatkan data tick semasa
* [symbol_name](./symbol_name.md) - Dapatkan nama simbol mengikut indeks
