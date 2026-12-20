# sembol parametresilerinin tamamını alma

> **İstek:** birden fazla özelliği verimli biçimde almak için tüm sembol parametresilerini tek seferde alma (ÖNERİLEN).

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.symbol_params_many(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.AccountHelper`
* **Proto tanımı:** `SymbolParamsMany` (`mt5-term-api-account-helper.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.AccountHelper`
* **Metot:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Düşük seviyeli istemci (oluşturulan):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Fiyat, spread, teminat, swap ve hacim bilgilerini içeren kapsamlı sembol parametresilerini tek çağrıda (100’den fazla alan) alır.
* **Neden gerekli?** Birden fazla symbol özelliğini almanın en verimli yoludur; onlarca `symbol_info_*` çağrısı yerine tek çağrı yapar.
* **Ne zaman kullanılmalı?** Symbol bilgilerini eksiksiz almak için bunu kullanın. `symbol_info_*` metotlarını yalnızca belirli tek bir özelliğe ihtiyaç duyduğunuzda kullanın.

---

## 🎯 Amaç

Symbol verilerini verimli biçimde almak için kullanın:

* Tüm sembol parametresilerini tek ve verimli bir çağrıyla alın
* Tek bir sembolün veya tüm sembollerin verilerini alın
* Kapsamlı symbol karşılaştırma tabloları oluşturun
* İşlem maliyetlerini ve teminatı verimli biçimde hesaplayın
* Sembolleri farklı ölçütlere göre filtreleyip sıralayın
* Büyük symbol listelerinde sayfalama kullanın
* Aynı symbol için birden fazla RPC çağrısı yapmaktan kaçının

---

## 📚 Öğretici

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [symbol_params_many - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Metot imzası

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**İstek mesajı:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Reply mesajı:**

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

**SymbolParameters yapısı:**

`SymbolParameters` mesajı, kategorilere ayrılmış **116 alan** içerir:

**1. Fiyat verileri (9 alan)**

- `bid`, `ask`, `last` - Güncel fiyatlar
- `bid_high`, `bid_low` - Bid fiyat aralığı
- `ask_high`, `ask_low` - Ask fiyat aralığı
- `last_high`, `last_low` - Son fiyat aralığı

**2. Hacim verileri (10 alan)**

- `volume`, `volume_high`, `volume_low` - Lot cinsinden hacim
- `volume_real`, `volume_high_real`, `volume_low_real` - Gerçek hacim
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - Hacim kısıtları

**3. Spread ve hassasiyet (4 alan)**

- `spread` - Point cinsinden güncel spread
- `spread_float` - Değişken spread işareti
- `digits` - Ondalık basamak sayısı
- `point` - Point değeri

**4. Sözleşme ve işlem parametreleri (10 alan)**

- `trade_contract_size` - Sözleşme büyüklüğü
- `trade_tick_size` - Tick boyutu
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - Tick değerleri

- `trade_accrued_interest` - Tahakkuk etmiş faiz
- `trade_face_value` - Nominal değer
- `trade_liquidity_rate` - Likidite oranı
- `trade_stops_level`, `trade_freeze_level` - Stop seviyeleri

**5. Teminat gereksinimleri (4 alan)**

- `margin_initial`, `margin_maintenance` - Başlangıç ve sürdürme teminatları
- `margin_hedged` - Hedge pozisyonu teminatı
- `margin_hedged_use_leg` - Hedge teminatı için leg kullanımı

**6. Swap verileri (11 alan)**

- `swap_long`, `swap_short` - Long/short swap
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - Günlük swap değerleri
- `swap_mode` - Swap hesaplama modu
- `swap_rollover_3days` - Üç günlük swap uygulanan gün

**7. Seans istatistikleri (14 alan)**

- `session_volume`, `session_turnover`, `session_interest` - Seans toplamları
- `session_buy_orders_volume`, `session_sell_orders_volume` - Emir hacimleri
- `session_open`, `session_close`, `session_aw` - Seans fiyatları
- `session_price_settlement` - Uzlaşma fiyatı
- `session_price_limit_min`, `session_price_limit_max` - Fiyat limitleri
- `session_deals` - İşlem sayısı
- `session_buy_orders`, `session_sell_orders` - Emir sayıları

**8. Opsiyon verileri (3 alan)**

- `option_strike` - Kullanım fiyatı
- `option_mode` - Opsiyon modu
- `option_right` - Opsiyon hakkı (call/put)

**9. Greeks ve fiyatlama (8 alan)**

- `price_theoretical` - Teorik fiyat
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Greeks değerleri
- `price_sensitivity` - Fiyat hassasiyeti

**10. Piyasa istatistikleri (2 alan)**

- `price_change` - Fiyat değişimi
- `price_volatility` - Volatilite

**11. Timestamp değerleri (8 alan)**

- `time`, `time_msc` - Son güncelleme zamanı (broker sunucusunun saat diliminde)
- `start_time` - İşlem başlangıç zamanı
- `expiration_time` - Sona erme zamanı
- `time_utc`, `time_msc_utc` - UTC cinsinden son güncelleme zamanı
- `start_time_utc`, `expiration_time_utc` - UTC cinsinden işlem başlangıç/sona erme zamanı

**12. İşlem modları (9 alan)**

- `trade_calc_mode` - Hesaplama modu
- `trade_mode` - İşlem modu
- `trade_exe_mode` - Yürütme modu
- `expiration_mode` - Emir sona erme modu
- `filling_mode` - Emir doldurma modu
- `order_mode` - Emir modu
- `order_gtc_mode` - GTC modu
- `chart_mode` - Grafik modu
- `ticks_book_depth` - Emir defteri derinliği

**13. Tanımlayıcılar ve açıklama (11 alan)**

- `name` - sembol adı
- `sym_description` - sembol açıklaması (alan adının `description` değil, `sym_description` olduğuna dikkat edin)
- `path` - symbol yolu
- `currency_base`, `currency_profit`, `currency_margin` - Para birimleri
- `isin` - ISIN kodu
- `basis` - Dayanak varlık
- `category` - Kategori
- `page` - Sayfa
- `formula` - Formül

**14. Sınıflandırma (6 alan)**

- `sector`, `sector_name` - Sektör
- `industry`, `industry_name` - Endüstri
- `country` - Ülke
- `bank` - Banka

**15. Görünüm ve durum (6 alan)**

- `exist` - Symbol mevcut
- `select` - symbol seçili
- `visible` - symbol görünür
- `subscription_delay` - Abonelik gecikmesi
- `background_color` - Arka plan rengi
- `custom` - Özel veri

**16. Borsa (1 alan)**

- `exchange` - Borsa adı

**Toplam 116 alan**, symbol bilgilerini tek ve verimli bir çağrıda kapsamlı biçimde sağlar.

---

## 🔽 Girdi

| Parametre     | Tür                                              | Açıklama                                                     |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (zorunlu)              | Request object ile filter/pagination parameters                |
| `deadline`    | `datetime` (isteğe bağlı)                             | gRPC çağrısı için deadline (UTC tarih ve saati)                       |
| `cancellation_event` | `asyncio.Event` (isteğe bağlı)                 | İşlemi iptal etmek için kullanılan event                                   |

### İstek alanları:

| Alan           | Tür                                | Açıklama                                      |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (isteğe bağlı)                 | Symbol adına göre filtreleme (boş bırakılırsa tüm semboller) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (isteğe bağlı) | Sonuçların sıralama düzeni                  |
| `page_number`   | `int32` (isteğe bağlı)                  | Sayfalama için sayfa numarası (0 tabanlı, varsayılan 0)  |
| `items_per_page`| `int32` (isteğe bağlı)                  | Sayfa başına öğe sayısı (0 veya boş = tüm öğeler)           |

---

## ⬆️ Çıktı

| Alan          | Tür                        | Python türü              | Açıklama                              |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | Symbol parametre nesnelerinin listesi         |
| `symbols_total`| `int32`                     | `int`                    | Toplam symbol sayısı                  |
| `page_number`  | `int32` (isteğe bağlı)          | `int`                    | Geçerli sayfanın numarası                      |
| `items_per_page`| `int32` (isteğe bağlı)         | `int`                    | Items per page                           |

**Dönüş değeri:** Metot, sembol parametrelerinin listesini ve sayfalama bilgilerini içeren bir `SymbolParamsManyData` nesnesi döndürür.

---

## 🧱 İlgili enum değerleri (proto tanımından)

> **Not:** Tüm enum değerlerine `mt5_term_api_account_helper_pb2` modülünden erişebilirsiniz. Bu metot toplam **231 sabit içeren 14 enum** kullanır.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (request parametresi)

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | sembol adı artan (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | sembol adı azalan (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | MQL indeksi artan |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | MQL indeksi azalan |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (alanı için `chart_mode`)

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Bid fiyatlarına göre oluşturulan barlar |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Last fiyatlarına göre oluşturulan barlar |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (alanı için `filling_mode`)

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Tamamını gerçekleştir veya iptal et (Fill or Kill) - tamamen doldur, aksi hâlde iptal et |
| `BMT5_ORDER_FILLING_IOC` | 1 | Hemen gerçekleştir veya iptal et (Immediate or Cancel) - kullanılabilir hacmi doldur |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return yürütme modu |
| `BMT5_ORDER_FILLING_BOC` | 3 | Emri emir defterine ekle veya iptal et (Book or Cancel) - emri deftere ekle |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (alanı için `industry`)

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | Tanımsız |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | Tarımsal girdiler |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | Alüminyum |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | Yapı malzemeleri |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | Kimyasallar |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | Kok kömürü |
| `BMT5_INDUSTRY_COPPER` | 6 | Bakır |
| `BMT5_INDUSTRY_GOLD` | 7 | Altın |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | Kereste ve ahşap |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | Endüstriyel metaller |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | Değerli metaller |
| `BMT5_INDUSTRY_PAPER` | 11 | Kağıt |
| `BMT5_INDUSTRY_SILVER` | 12 | Gümüş |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Specialty Kimyasallar |
| `BMT5_INDUSTRY_STEEL` | 14 | Çelik |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | Reklamcılık |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | Yayıncılık |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | Oyun ve multimedya |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | Eğlence |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | İnternet içeriği |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | Yayıncılık |
| `BMT5_INDUSTRY_TELECOM` | 21 | Telekomünikasyon |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | Giyim üretimi |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | Giyim perakendeciliği |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | Otomobil üreticileri |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | Otomobil parçaları |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | Otomobil bayileri |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | Büyük mağazalar |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | Ayakkabı ve aksesuarlar |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | Mobilya ve dekorasyon |
| `BMT5_INDUSTRY_GAMBLING` | 30 | Kumar |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | Ev geliştirme ürünleri perakendeciliği |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | İnternet perakendeciliği |
| `BMT5_INDUSTRY_LEISURE` | 33 | Eğlence ve boş zaman |
| `BMT5_INDUSTRY_LODGING` | 34 | Konaklama |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | Lüks ürünler |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | Ambalaj ve kaplar |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | Kişisel hizmetler |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | Eğlence araçları |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | Konut inşaatı |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | Tatil köyleri ve casinolar |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | Restoranlar |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | Uzmanlaşmış perakende |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | Tekstil üretimi |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | Seyahat hizmetleri |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | İçecekler - bira üreticileri |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | İçecekler - alkolsüz |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | İçecekler - şarap üreticileri |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | Şekerleme üreticileri |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | İndirim mağazaları |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | Eğitim ve öğretim |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | Tarım ürünleri |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | Gıda dağıtımı |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | Marketler |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | Ev ürünleri |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | Paketlenmiş gıdalar |
| `BMT5_INDUSTRY_TOBACCO` | 56 | Tütün |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | Petrol ve gaz sondajı |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | Petrol ve gaz arama ve üretimi |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | Petrol ve gaz ekipmanları |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | Entegre petrol ve gaz şirketleri |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | Petrol ve gaz taşımacılığı ve depolaması |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | Petrol ve gaz rafinajı |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | Termal kömür |
| `BMT5_INDUSTRY_URANIUM` | 64 | Uranyum |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Borsa yatırım fonu |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | Varlık yönetimi |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | Çeşitlendirilmiş bankalar |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | Bölgesel bankalar |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | Sermaye piyasaları |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Kapalı uçlu fon - borçlanma araçları |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Kapalı uçlu fon - hisse senetleri |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Kapalı uçlu fon - yabancı varlıklar |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | Kredi hizmetleri |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | Finansal holding |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | Finansal veri ve borsalar |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | Sigorta brokerleri |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | Sigorta - çeşitlendirilmiş |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | Sigorta - hayat |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | Sigorta - mal ve sorumluluk |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | Sigorta - reasürans |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | Sigorta - uzmanlık alanları |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | Mortgage finansmanı |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Paravan şirketler |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | Biyoteknoloji |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | Tanı ve araştırma |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | İlaç üreticileri - genel |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | İlaç üreticileri - uzmanlık |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | Sağlık hizmeti planları |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | Sağlık bilgisi hizmetleri |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | Sağlık kuruluşları |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | Tıbbi cihazlar |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | Tıbbi ürün dağıtımı |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | Tıbbi alet ve malzemeler |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | İlaç perakendecileri |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | Havacılık ve savunma |
| `BMT5_INDUSTRY_AIRLINES` | 96 | Hava yolu şirketleri |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | Havalimanları ve hava hizmetleri |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | Yapı ürünleri ve ekipmanları |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | İş ekipmanları ve malzemeleri |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | Konglomeralar |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | Danışmanlık hizmetleri |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | Elektrik ekipmanları ve parçaları |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | Mühendislik ve inşaat |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | Tarım ve ağır makineler |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | Endüstriyel dağıtım |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | Altyapı işletmeciliği |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | Yük taşımacılığı ve lojistik hizmetleri |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | Deniz taşımacılığı |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | Metal işleme |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | Kirlilik kontrolü ve arıtma sistemleri |
| `BMT5_INDUSTRY_RAILROADS` | 111 | Demiryolları |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | Kiralama ve leasing hizmetleri |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | Güvenlik ve koruma hizmetleri |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | Uzmanlaşmış iş hizmetleri |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | Uzmanlaşmış endüstriyel makineler |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | Personel ve istihdam hizmetleri |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | Aletler ve aksesuarlar |
| `BMT5_INDUSTRY_TRUCKING` | 118 | Karayolu yük taşımacılığı |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | Atık yönetimi |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | Gayrimenkul - Development |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | Gayrimenkul - Diversified |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | Gayrimenkul Services |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | Gayrimenkul yatırım ortaklığı - çeşitlendirilmiş |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - Sağlık hizmetleri Facilities |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | Gayrimenkul yatırım ortaklığı - otel ve motel |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | Gayrimenkul yatırım ortaklığı - endüstriyel |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | Gayrimenkul yatırım ortaklığı - mortgage |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | Gayrimenkul yatırım ortaklığı - ofis |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | Gayrimenkul yatırım ortaklığı - konut |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | Gayrimenkul yatırım ortaklığı - perakende |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | Gayrimenkul yatırım ortaklığı - uzmanlık |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | İletişim ekipmanları |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | Bilgisayar donanımı |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | Tüketici elektroniği |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | Elektronik bileşenler |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | Elektronik ve bilgisayar dağıtımı |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | Information Teknoloji Services |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | Bilimsel ve teknik cihazlar |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | Yarı iletken ekipmanları ve malzemeleri |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | Yarı iletkenler |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | Yazılım - uygulamalar |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | Yazılım - altyapı |
| `BMT5_INDUSTRY_SOLAR` | 143 | Güneş enerjisi |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | Kamu hizmetleri - Diversified |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | Kamu hizmetleri - Independent Power Producers |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | Kamu hizmetleri - Renewable |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | Kamu hizmetleri - Regulated Electric |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | Kamu hizmetleri - Regulated Gas |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | Kamu hizmetleri - Regulated Water |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Kamu hizmetleri İlk (range marker) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Kamu hizmetleri Last (range marker) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (alanı için `option_mode`)

**Python sabitleri:**

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Avrupa tipi opsiyon - yalnızca vade sonunda kullanılır |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Amerikan tipi opsiyon - istenen zamanda kullanılabilir |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (alanı için `option_right`)

**Python sabitleri:**

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Call opsiyonu - alma hakkı |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Put opsiyonu - satma hakkı |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (alanı için `order_gtc_mode`)

**Python sabitleri:**

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Good Till Cancelled emirlerine izin verilir |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Yalnızca günlük emirler |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Stop emirleri hariç günlük emirler |

### `BMT5_ENUM_ORDER_TYPE` (alanı için `order_mode`)

**Python sabitleri:**

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Piyasa BUY emri |
| `BMT5_ORDER_TYPE_SELL` | 1 | Piyasa SELL emri |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | BUY LIMIT bekleyen emri |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | SELL LIMIT bekleyen emri |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | BUY STOP bekleyen emri |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | SELL STOP bekleyen emri |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | BUY STOP LIMIT bekleyen emri |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL STOP LIMIT bekleyen emri |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Close By emri |

### `BMT5_ENUM_SYMBOL_SECTOR` (alanı için `sector`)

**Python sabitleri:**

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | Tanımsız sector |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | Temel malzemeler |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | İletişim hizmetleri |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | Döngüsel tüketim |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | Zorunlu tüketim |
| `BMT5_SECTOR_CURRENCY` | 5 | Para birimi |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | Kripto para |
| `BMT5_SECTOR_ENERGY` | 7 | Enerji |
| `BMT5_SECTOR_FINANCIAL` | 8 | Finans |
| `BMT5_SECTOR_HEALTHCARE` | 9 | Sağlık hizmetleri |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | Sanayi |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | Gayrimenkul |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | Teknoloji |
| `BMT5_SECTOR_UTILITIES` | 13 | Kamu hizmetleri |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (alanı için `swap_mode`)

**Python sabitleri:**

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | Swap yok |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Point cinsinden swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Symbolün base para biriminde swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Margin para biriminde swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Para yatırma biriminde swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Profit para biriminde swap |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | Güncel fiyata göre yıllık faiz |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | Açılış fiyatına göre yıllık faiz |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | Güncel fiyattan yeniden açılır |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Bid fiyatından yeniden açılır |

### `BMT5_ENUM_DAY_OF_WEEK` (alanı için `swap_rollover_3days`)

**Python sabitleri:**

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | Pazar |
| `BMT5_MONDAY` | 1 | Pazartesi |
| `BMT5_TUESDAY` | 2 | Salı |
| `BMT5_WEDNESDAY` | 3 | Çarşamba |
| `BMT5_THURSDAY` | 4 | Perşembe |
| `BMT5_FRIDAY` | 5 | Cuma |
| `BMT5_SATURDAY` | 6 | Cumartesi |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (alanı için `trade_calc_mode`)

**Python sabitleri:**

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Forex modu |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Kaldıraçsız Forex |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Vadeli işlemler |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD endeksi |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | Kaldıraçlı CFD |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | Borsa hisse senetleri |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Borsa vadeli işlemleri |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | FORTS vadeli işlemleri |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | Borsa tahvilleri |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | MOEX hisse senetleri |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | MOEX tahvilleri |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | Hizmet teminatı |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (alanı için `trade_exe_mode`)

**Python sabitleri:**

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Request ile yürütme |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | Anında yürütme |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | Piyasa yürütmesi |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | Borsa yürütmesi |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (alanı için `trade_mode`)

**Python sabitleri:**

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | İşlem devre dışı |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | Yalnızca long pozisyonlara izin verilir |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | Yalnızca short pozisyonlara izin verilir |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | Yalnızca kapatmaya izin verilir |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | Tam işlem modu |

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Geçici gRPC hatalarına karşı otomatik yeniden bağlanma koruması `execute_with_reconnect` kullanılarak sağlanır.
* **Varsayılan zaman aşımı:** `deadline` değeri `None` ise metot süresiz bekler (veya sunucu zaman aşımına uğrayana kadar).
* **ÖNERİLEN metot:** Symbol verilerini almanın en verimli yolu budur; tek çağrıda 100’den fazla alan döndürür.
* **Performance:** Tüm parametreleri tek çağrıda almak, birden fazla `symbol_info_*` calls.
* **İstek oluşturma:** Bir `SymbolParamsManyRequest` nesnesi oluşturup gerekli alanları ayarlayın.
* **Tek sembol sorgusu:** Tek bir sembolün verilerini almak için request içinde `symbol_name` alanını ayarlayın.
* **Tüm sembolleri sorgulama:** Tüm sembollerin verilerini almak için `symbol_name` alanını boş bırakın.
* **Sayfalama:** Büyük sembol listelerinde payload boyutunu denetlemek için `page_number` ve `items_per_page` kullanın.
* **Sort order:** Kullanılacak metot `sort_type` to control ordering / results (alphabetical or by MQL indeksi).
* **Alanlara erişim:** Alanlara doğrudan `SymbolParameters` nesnelerinden erişin (ör. `info.bid`, `info.spread`).
* **Kapsamlı veriler:** Her `SymbolParameters` nesnesi fiyatlar, hacimler, teminatlar, swap değerleri ve seans saatleri dahil 112 alan içerir.
* **Zero values:** Symbol türü için geçerli olmayan bazı alanlar sıfır olabilir.

---

## 🔗 Kullanım örnekleri

### 1) Tek bir sembolün tüm parametrelerini alma (ÖNERİLEN)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Tek bir symbol için request oluşturun
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# EURUSD’nin tüm parametrelerini alın
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Sembol: {info.name}")
    print(f"Açıklama: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} puan")
    print(f"Basamak sayısı: {info.digits}")
    print(f"Sözleşme büyüklüğü: {info.trade_contract_size}")
    print(f"Tick değeri: {info.trade_tick_value}")
    print(f"Asgari hacim: {info.volume_min}")
    print(f"Azami hacim: {info.volume_max}")
    print(f"Hacim adımı: {info.volume_step}")
    print(f"Long swap: {info.swap_long}")
    print(f"Short swap: {info.swap_short}")
```

### 2) Sayfalama kullanarak tüm sembolleri alma

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Sayfalama için request oluşturun
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# İlk sayfayı alın
data = await account.symbol_params_many(request)

print(f"Toplam symbol: {data.symbols_total}")
print(f"Alınan: {len(data.symbol_infos)} symbol on page {data.page_number}")
print(f"Sayfa başına öğe: {data.items_per_page}")

# İlk 10 sembolü görüntüleyin
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) Tüm sayfalarda gezinme

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Sayfalama kullanarak tüm sembolleri alır"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Mevcut sayfa için request oluşturun
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Sayfayı alın
        data = await account.symbol_params_many(request)

        # Symbolü ekleyins to list
        all_symbols.extend(data.symbol_infos)

        print(f"Sayfa {page_number}: Retrieved {len(data.symbol_infos)} symbol")

        # Tüm sembollerin alınıp alınmadığını kontrol edin
        if len(all_symbols) >= data.symbols_total:
            break

        # Bu sayfanın boş olup olmadığını kontrol edin
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Alınan toplam symbol: {len(all_symbols)}")
    return all_symbols

# Kullanım
symbols = await get_all_symbols(account)
```

### 4) Sembollerin spread değerlerini karşılaştırma

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Tüm sembolleri alın
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Spread değerine göre sıralayın (en düşükten başlayarak)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Symbols ile lowest spreads:")
print(f"{'Symbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) Belirli ölçütlere uyan işlem yapılabilir sembolleri bulma

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Tüm sembolleri alın
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Ölçütlere göre filtreleyin
tradeable = []
for info in data.symbol_infos:
    # Symbolün alım satım ölçütlerini karşılayıp karşılamadığını kontrol edin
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

print(f"Bulunan: {len(tradeable)} tradeable symbol:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) Symbol karşılaştırma tablosu oluşturma

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Belirli sembolleri alın
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} puan")
        print(f"  Tick değeri: {info.trade_tick_value}")
        print(f"  Sözleşme büyüklüğü: {info.trade_contract_size}")
        print(f"  Min/Azami hacim: {info.volume_min} / {info.volume_max}")
        print(f"  Swap Long/Short: {info.swap_long} / {info.swap_short}")
        print(f"  Margin Başlangıç: {info.margin_initial}")
```

### 7) Sembolleri timeout ile alma

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Request oluşturun
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Deadline belirleyin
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
    print(f"Zaman aşımı veya hata: {e}")
```

### 8) Symbol parametrelerinden işlem maliyetlerini hesaplama

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Spread maliyetini ve gerekli teminatı hesaplayın"""

    # Sembol parametrelerini al
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Symbol {symbol} bulunamadı")
        return

    info = data.symbol_infos[0]

    # Spread değerini hesaplayın cost
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Gerekli teminatı hesapla
    margin_initial = info.margin_initial

    print(f"\n{symbol} Trading Costs (İşlem hacmi: {volume}):")
    print(f"  Spread: {spread_points} puan")
    print(f"  Spread Cost: ${spread_cost:.2f}")
    print(f"  Initial Margin para birimi: ${margin_initial:.2f}")
    print(f"  Tick değeri: ${tick_value:.2f}")
    print(f"  Sözleşme büyüklüğü: {info.trade_contract_size}")
    print(f"  Para birimi: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# Kullanım
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 Ayrıca bakınız

* [symbol_info_double](./symbol_info_double.md) - Tek bir double özelliği alma
* [symbol_info_integer](./symbol_info_integer.md) - Tek bir integer özelliği alma
* [symbol_info_string](./symbol_info_string.md) - Tek bir string özelliği alma
* [symbol_info_tick](./symbol_info_tick.md) - Güncel tick verisini alma
* [symbol_name](./symbol_name.md) - Sembol adını indeksine göre alın
