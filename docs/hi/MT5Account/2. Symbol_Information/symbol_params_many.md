# symbol के सभी parameters प्राप्त करें

> **Request:** एक ही बार में symbol के सभी parameters प्राप्त करें (कई प्रॉपर्टी पाने का अनुशंसित और प्रभावी तरीका)।

**API जानकारी:**

* **Low-level API:** `MT5Account.symbol_params_many(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.AccountHelper`
* **Proto परिभाषा:** `SymbolParamsMany` (`mt5-term-api-account-helper.proto` में परिभाषित)

### RPC

* **सेवा:** `mt5_term_api.AccountHelper`
* **विधि:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **जनरेट किया गया Low-level client:** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** एक ही call में symbol के सभी parameters देता है (100 से अधिक fields: prices, spreads, margins, swaps और volumes)।
* **इसकी ज़रूरत क्यों पड़ती है।** कई symbol प्रॉपर्टी पाने का प्रभावी तरीका — दर्जनों `symbol_info_*` calls की जगह एक call।
* **कब इस्तेमाल करें।** symbol की पूरी जानकारी के लिए इसे इस्तेमाल करें। किसी एक खास प्रॉपर्टी के लिए `symbol_info_*` चुनें।

---

## 🎯 उद्देश्य

symbol data को प्रभावी ढंग से पाने के लिए इसका उपयोग करें:

एक ही efficient call में symbol के सभी parameters प्राप्त करें
किसी एक symbol या सभी symbols का data प्राप्त करें
symbols की तुलना के लिए विस्तृत tables बनाएँ
trading costs और margins की प्रभावी ढंग से गणना करें
अलग-अलग criteria के अनुसार symbols filter और sort करें
बड़ी symbol lists को pages में बाँटकर पढ़ें
* एक ही symbol के लिए बार-बार RPC calls करने से बचें

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [symbol_params_many - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Method Signature

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Request का message:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Reply का message:**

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

**SymbolParameters structure:**

`SymbolParameters` message में category के अनुसार **116 fields** समूहित हैं:

**1. कीमत का data (9 fields)**

- `bid`, `ask`, `last` - मौजूदा prices
- `bid_high`, `bid_low` - Bid price की सीमा
- `ask_high`, `ask_low` - Ask price की सीमा
- `last_high`, `last_low` - Last price की सीमा

**2. volume का data (10 fields)**

- `volume`, `volume_high`, `volume_low` - lots में volume
- `volume_real`, `volume_high_real`, `volume_low_real` - वास्तविक volume
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - volume की सीमाएँ

**3. Spread और precision (4 fields)**

- `spread` - points में मौजूदा spread
- `spread_float` - floating spread का flag
- `digits` - दशमलव के अंक
- `point` - point का मान

**4. Contract और trading parameters (10 fields)**

- `trade_contract_size` - contract का size
- `trade_tick_size` - tick का size
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - tick के मान

- `trade_accrued_interest` - जमा हुआ ब्याज
- `trade_face_value` - face value
- `trade_liquidity_rate` - liquidity rate
- `trade_stops_level`, `trade_freeze_level` - stop और freeze levels

**5. Margin की आवश्यकताएँ (4 fields)**

- `margin_initial`, `margin_maintenance` - initial और maintenance margins
- `margin_hedged` - hedged margin
- `margin_hedged_use_leg` - hedged margin के लिए leg का उपयोग

**6. Swap data (11 fields)**

- `swap_long`, `swap_short` - long और short swap
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - हर दिन के swaps
- `swap_mode` - swap की गणना का mode
- `swap_rollover_3days` - triple swap का दिन

**7. Session के आँकड़े (14 fields)**

- `session_volume`, `session_turnover`, `session_interest` - session के कुल आँकड़े
- `session_buy_orders_volume`, `session_sell_orders_volume` - orders का volume
- `session_open`, `session_close`, `session_aw` - session की prices
- `session_price_settlement` - settlement price
- `session_price_limit_min`, `session_price_limit_max` - कीमत की सीमाएँ
- `session_deals` - deals की संख्या
- `session_buy_orders`, `session_sell_orders` - orders की गिनती

**8. Options का data (3 fields)**

- `option_strike` - strike price
- `option_mode` - option mode
- `option_right` - option का प्रकार (call/put)

**9. Greeks और pricing (8 fields)**

- `price_theoretical` - सैद्धांतिक कीमत
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Greeks (संवेदनशीलता संकेतक)
- `price_sensitivity` - कीमत के प्रति sensitivity

**10. Market के आँकड़े (2 fields)**

- `price_change` - price में बदलाव
- `price_volatility` - volatility

**11. Timestamps (8 fields)**

- `time`, `time_msc` - आखिरी update का समय (broker server का timezone)
- `start_time` - trading शुरू होने का समय
- `expiration_time` - expiration का समय
- `time_utc`, `time_msc_utc` - UTC में आखिरी update का समय
- `start_time_utc`, `expiration_time_utc` - UTC में trading शुरू होने / expiration का समय

**12. Trading modes (9 fields)**

- `trade_calc_mode` - calculation mode
- `trade_mode` - trading mode
- `trade_exe_mode` - execution mode
- `expiration_mode` - order expiration mode
- `filling_mode` - order भरने का mode
- `order_mode` - order mode
- `order_gtc_mode` - GTC mode
- `chart_mode` - chart mode
- `ticks_book_depth` - book की depth

**13. Identifiers और विवरण (11 fields)**

- `name` - symbol का नाम
- `sym_description` - symbol का विवरण (ध्यान दें: field का नाम `description` नहीं, `sym_description` है)
- `path` - symbol का path
- `currency_base`, `currency_profit`, `currency_margin` - मुद्राएँ
- `isin` - ISIN code
- `basis` - basis
- `category` - category
- `page` - page
- `formula` - formula

**14. वर्गीकरण (6 fields)**

- `sector`, `sector_name` - sector
- `industry`, `industry_name` - industry
- `country` - देश
- `bank` - bank

**15. Display और status (6 fields)**

- `exist` - symbol मौजूद है
- `select` - symbol चुना गया है
- `visible` - symbol दिखाई देता है
- `subscription_delay` - subscription में देरी
- `background_color` - background का रंग
- `custom` - custom data

**16. Exchange (1 field)**

- `exchange` - exchange का नाम

**कुल: 116 fields** — एक ही प्रभावी call में symbol की पूरी जानकारी।

---

## 🔽 इनपुट

| पैरामीटर     | प्रकार                                              | विवरण                                                     |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (required)              | filter/pagination parameters वाला Request object                |
| `deadline`    | `datetime` (optional)                             | gRPC call की समय-सीमा (UTC datetime)                       |
| `cancellation_event` | `asyncio.Event` (optional)                 | operation रद्द करने के लिए event                                   |

### Request fields:

| फ़ील्ड           | प्रकार                                | विवरण                                      |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (optional)                 | symbol के नाम से filter करें (खाली छोड़ें या न दें = सभी symbols) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (optional) | results को sort करने का क्रम                  |
| `page_number`   | `int32` (optional)                  | pagination में page number (0 से शुरू; default 0)  |
| `items_per_page`| `int32` (optional)                  | हर page पर items की संख्या (0 या खाली = सभी items)           |

---

## ⬆️ आउटपुट

| फ़ील्ड          | प्रकार                        | Python Type              | विवरण                              |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | symbol parameter objects की सूची         |
| `symbols_total`| `int32`                     | `int`                    | symbols की कुल संख्या                  |
| `page_number`  | `int32` (optional)          | `int`                    | मौजूदा page number                      |
| `items_per_page`| `int32` (optional)         | `int`                    | हर page पर items की संख्या                           |

**Return value:** method symbol parameters की सूची और pagination info वाला `SymbolParamsManyData` object लौटाता है।

---

## 🧱 संबंधित enum (proto से)

> **ध्यान दें:** सभी enums `mt5_term_api_account_helper_pb2` module से access किए जाते हैं। इस method में **14 enums** और कुल **231 constants** हैं।

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (request parameter)

| Constant | Value | विवरण |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | symbol के नाम के अनुसार बढ़ते क्रम में (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | symbol के नाम के अनुसार घटते क्रम में (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | MQL index के अनुसार बढ़ते क्रम में |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | MQL index के अनुसार घटते क्रम में |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (`chart_mode` field के लिए)

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Bid prices के आधार पर bars |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Last prices के आधार पर bars |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (`filling_mode` field के लिए)

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | पूरा volume भरें, नहीं तो order cancel करें |
| `BMT5_ORDER_FILLING_IOC` | 1 | तुरंत उपलब्ध volume भरें, बाकी cancel करें |
| `BMT5_ORDER_FILLING_RETURN` | 2 | RETURN execution का mode |
| `BMT5_ORDER_FILLING_BOC` | 3 | order book में रखें, नहीं तो cancel करें |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (`industry` field के लिए)

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | अपरिभाषित |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | कृषि सामग्री |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | एल्युमिनियम |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | निर्माण सामग्री |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | रसायन |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | कोकिंग कोयला |
| `BMT5_INDUSTRY_COPPER` | 6 | तांबा |
| `BMT5_INDUSTRY_GOLD` | 7 | सोना |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | लकड़ी और काष्ठ |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | औद्योगिक धातुएँ |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | कीमती धातुएँ |
| `BMT5_INDUSTRY_PAPER` | 11 | कागज़ |
| `BMT5_INDUSTRY_SILVER` | 12 | चाँदी |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | विशेष रसायन |
| `BMT5_INDUSTRY_STEEL` | 14 | इस्पात |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | विज्ञापन |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | प्रसारण |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | गेमिंग और मल्टीमीडिया |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | मनोरंजन |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | इंटरनेट सामग्री |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | प्रकाशन |
| `BMT5_INDUSTRY_TELECOM` | 21 | दूरसंचार |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | परिधान विनिर्माण |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | परिधान का खुदरा कारोबार |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | वाहन निर्माता |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | वाहन के पुर्ज़े |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | वाहन डीलरशिप |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | डिपार्टमेंट स्टोर |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | जूते और accessories |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | साज-सज्जा का सामान |
| `BMT5_INDUSTRY_GAMBLING` | 30 | जुआ |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | गृह-सुधार का खुदरा कारोबार |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | इंटरनेट पर खुदरा कारोबार |
| `BMT5_INDUSTRY_LEISURE` | 33 | अवकाश |
| `BMT5_INDUSTRY_LODGING` | 34 | आवास |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | विलासिता की वस्तुएँ |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | पैकेजिंग और कंटेनर |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | व्यक्तिगत सेवाएँ |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | मनोरंजन हेतु वाहन |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | आवासीय निर्माण |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | रिसॉर्ट और कैसीनो |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | रेस्तराँ |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | विशेष वस्तुओं का खुदरा कारोबार |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | वस्त्र विनिर्माण |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | यात्रा सेवाएँ |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | पेय — मदिरा निर्माता |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | गैर-मादक पेय |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | पेय — वाइन निर्माता |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | मिठाई निर्माता |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | डिस्काउंट स्टोर |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | शिक्षा और प्रशिक्षण |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | कृषि उत्पाद |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | खाद्य वितरण |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | किराना स्टोर |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | घरेलू उपयोग के उत्पाद |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | पैकेटबंद खाद्य पदार्थ |
| `BMT5_INDUSTRY_TOBACCO` | 56 | तंबाकू |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | तेल और गैस की ड्रिलिंग |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | तेल और गैस का अन्वेषण एवं उत्पादन |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | तेल और गैस के उपकरण |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | एकीकृत तेल और गैस कंपनियाँ |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | तेल और गैस का मध्यवर्ती परिवहन एवं भंडारण |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | तेल और गैस का शोधन |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | तापीय कोयला |
| `BMT5_INDUSTRY_URANIUM` | 64 | यूरेनियम |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | एक्सचेंज-ट्रेडेड फंड |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | परिसंपत्ति प्रबंधन |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | विविधीकृत बैंक |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | क्षेत्रीय बैंक |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | पूंजी बाज़ार |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | बंद-अवधि वाला ऋण फंड |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | बंद-अवधि वाला इक्विटी फंड |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | बंद-अवधि वाला विदेशी फंड |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | क्रेडिट सेवाएँ |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | वित्तीय समूह |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | वित्तीय data और एक्सचेंज |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | बीमा ब्रोकर |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | विविधीकृत बीमा |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | जीवन बीमा |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | संपत्ति और दुर्घटना बीमा |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | पुनर्बीमा |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | विशेष बीमा |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | मॉर्गेज वित्त |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | शेल कंपनियाँ |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | जैव-प्रौद्योगिकी |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | निदान और अनुसंधान |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | औषधि निर्माता — सामान्य |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | औषधि निर्माता — विशेष |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | स्वास्थ्य-सेवा योजनाएँ |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | स्वास्थ्य सूचना सेवाएँ |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | चिकित्सा केंद्र |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | चिकित्सा उपकरण |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | चिकित्सा उत्पादों का वितरण |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | चिकित्सा उपकरण और सामग्री |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | दवा विक्रेता |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | एयरोस्पेस और रक्षा |
| `BMT5_INDUSTRY_AIRLINES` | 96 | एयरलाइन कंपनियाँ |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | हवाई अड्डे और विमानन सेवाएँ |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | निर्माण उत्पाद और उपकरण |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | व्यावसायिक उपकरण और सामग्री |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | विविध कारोबार वाले समूह |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | परामर्श सेवाएँ |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | विद्युत उपकरण और पुर्ज़े |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | इंजीनियरिंग और निर्माण |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | कृषि और भारी मशीनरी |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | औद्योगिक उत्पादों का वितरण |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | बुनियादी ढाँचे का संचालन |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | माल ढुलाई और लॉजिस्टिक्स सेवाएँ |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | समुद्री माल परिवहन |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | धातु निर्माण |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | प्रदूषण और उपचार नियंत्रण |
| `BMT5_INDUSTRY_RAILROADS` | 111 | रेल परिवहन |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | किराया और लीज़ सेवाएँ |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | सुरक्षा और संरक्षण सेवाएँ |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | विशेष व्यावसायिक सेवाएँ |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | विशेष औद्योगिक मशीनरी |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | कर्मचारी उपलब्ध कराने और रोज़गार सेवाएँ |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | औज़ार और accessories |
| `BMT5_INDUSTRY_TRUCKING` | 118 | ट्रक परिवहन |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | कचरा प्रबंधन |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | रियल एस्टेट विकास |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | विविधीकृत रियल एस्टेट |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | रियल एस्टेट सेवाएँ |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | विविधीकृत REIT |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | स्वास्थ्य केंद्रों का REIT |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | होटल और मोटल का REIT |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | औद्योगिक संपत्तियों का REIT |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | मॉर्गेज का REIT |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | कार्यालय संपत्तियों का REIT |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | आवासीय संपत्तियों का REIT |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | खुदरा संपत्तियों का REIT |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | विशेष संपत्तियों का REIT |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | संचार उपकरण |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | कंप्यूटर हार्डवेयर |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | उपभोक्ता इलेक्ट्रॉनिक्स |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | इलेक्ट्रॉनिक घटक |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | इलेक्ट्रॉनिक्स और कंप्यूटर का वितरण |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | सूचना प्रौद्योगिकी सेवाएँ |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | वैज्ञानिक और तकनीकी उपकरण |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | सेमीकंडक्टर उपकरण और सामग्री |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | सेमीकंडक्टर |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | एप्लिकेशन सॉफ़्टवेयर |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | इन्फ्रास्ट्रक्चर सॉफ़्टवेयर |
| `BMT5_INDUSTRY_SOLAR` | 143 | सौर ऊर्जा |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | विविध उपयोगिता सेवाएँ |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | स्वतंत्र बिजली उत्पादक |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | नवीकरणीय ऊर्जा उपयोगिताएँ |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | विनियमित बिजली सेवाएँ |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | विनियमित गैस सेवाएँ |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | विनियमित जल सेवाएँ |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | उपयोगिता क्षेत्र की पहली श्रेणी (range marker) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | उपयोगिता क्षेत्र की अंतिम श्रेणी (range marker) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (`option_mode` field के लिए)

**Python constants:**

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | यूरोपीय option — exercise केवल expiration पर |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | अमेरिकी option — किसी भी समय exercise किया जा सकता है |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (`option_right` field के लिए)

**Python constants:**

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Call option — खरीदने का अधिकार |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Put option — बेचने का अधिकार |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (`order_gtc_mode` field के लिए)

**Python constants:**

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Good Till Cancelled orders की अनुमति है |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | केवल दैनिक orders |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | stop orders को छोड़कर दैनिक orders |

### `BMT5_ENUM_ORDER_TYPE` (`order_mode` field के लिए)

**Python constants:**

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | BUY market order |
| `BMT5_ORDER_TYPE_SELL` | 1 | SELL market order |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | BUY Limit pending order |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | SELL Limit pending order |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | BUY Stop pending order |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | SELL Stop pending order |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | BUY Stop Limit pending order |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL Stop Limit pending order |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Close By order |

### `BMT5_ENUM_SYMBOL_SECTOR` (`sector` field के लिए)

**Python constants:**

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | अपरिभाषित sector |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | मूलभूत सामग्री |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | संचार सेवाएँ |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | चक्रीय उपभोक्ता वस्तुएँ |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | रक्षात्मक उपभोक्ता वस्तुएँ |
| `BMT5_SECTOR_CURRENCY` | 5 | मुद्रा |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | क्रिप्टोकरेंसी |
| `BMT5_SECTOR_ENERGY` | 7 | ऊर्जा |
| `BMT5_SECTOR_FINANCIAL` | 8 | वित्तीय |
| `BMT5_SECTOR_HEALTHCARE` | 9 | स्वास्थ्य-सेवा |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | औद्योगिक क्षेत्र |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | रियल एस्टेट |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | प्रौद्योगिकी |
| `BMT5_SECTOR_UTILITIES` | 13 | उपयोगिता सेवाएँ |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (`swap_mode` field के लिए)

**Python constants:**

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | swap नहीं |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | points में swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | symbol की base currency में swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | margin currency में swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | deposit currency में swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | profit currency में swap |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | मौजूदा कीमत पर वार्षिक ब्याज |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | खुलने की कीमत पर वार्षिक ब्याज |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | मौजूदा कीमत पर फिर खोलें |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Bid price पर फिर खोलें |

### `BMT5_ENUM_DAY_OF_WEEK` (`swap_rollover_3days` field के लिए)

**Python constants:**

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | रविवार |
| `BMT5_MONDAY` | 1 | सोमवार |
| `BMT5_TUESDAY` | 2 | मंगलवार |
| `BMT5_WEDNESDAY` | 3 | बुधवार |
| `BMT5_THURSDAY` | 4 | गुरुवार |
| `BMT5_FRIDAY` | 5 | शुक्रवार |
| `BMT5_SATURDAY` | 6 | शनिवार |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (`trade_calc_mode` field के लिए)

**Python constants:**

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Forex के लिए calculation mode |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | बिना leverage वाला Forex mode |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD index |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | leverage वाला CFD |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | एक्सचेंज पर कारोबार होने वाले stocks |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | एक्सचेंज पर कारोबार होने वाले futures |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | FORTS futures |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | एक्सचेंज पर कारोबार होने वाले bonds |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | MOEX stocks |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | MOEX bonds |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | service collateral |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (`trade_exe_mode` field के लिए)

**Python constants:**

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | request पर execution |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | तत्काल execution |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | market execution |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | एक्सचेंज पर execution |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (`trade_mode` field के लिए)

**Python constants:**

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | trading बंद है |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | केवल long positions की अनुमति |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | केवल short positions की अनुमति |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | केवल position बंद करने की अनुमति |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | पूरा trading mode |

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **Automatic reconnection:** `execute_with_reconnect` के ज़रिए अस्थायी gRPC errors से बचाव की built-in सुविधा।
* **Default timeout:** अगर `deadline` की value `None` है, तो method अनिश्चित समय तक (या server timeout होने तक) प्रतीक्षा करेगा।
* **RECOMMENDED method:** symbol data पाने का यह सबसे प्रभावी तरीका है — एक call में 100 से अधिक fields मिलते हैं।
* **Performance:** एक ही call में सभी parameters प्राप्त करना, कई `symbol_info_*` calls करने से काफ़ी तेज़ है।
* **Request construction:** `SymbolParamsManyRequest` object बनाएँ और ज़रूरी fields सेट करें।
* **Single symbol query:** किसी एक symbol का data पाने के लिए request में `symbol_name` सेट करें।
* **All symbols query:** सभी symbols पाने के लिए `symbol_name` खाली छोड़ें।
* **Pagination:** बड़ी symbol lists में payload size नियंत्रित करने के लिए `page_number` और `items_per_page` इस्तेमाल करें।
* **Sort order:** results का क्रम (alphabetical या MQL index के अनुसार) तय करने के लिए `sort_type` इस्तेमाल करें।
* **Field access:** `SymbolParameters` objects के fields को सीधे access करें (जैसे `info.bid`, `info.spread`)।
* **Comprehensive data:** हर `SymbolParameters` object में prices, volumes, margins, swaps, session times आदि सहित 112 fields होते हैं।
* **Zero values:** symbol के type पर लागू न होने वाले कुछ fields की value शून्य हो सकती है।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) एक symbol के सभी parameters प्राप्त करें (अनुशंसित)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# बनाएँ: request for single symbol
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# प्राप्त करें: all EURUSD parameters
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"symbol: {info.name}")
    print(f"विवरण: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"दशमलव अंक: {info.digits}")
    print(f"contract size: {info.trade_contract_size}")
    print(f"tick value: {info.trade_tick_value}")
    print(f"न्यूनतम volume: {info.volume_min}")
    print(f"अधिकतम volume: {info.volume_max}")
    print(f"volume step: {info.volume_step}")
    print(f"long swap: {info.swap_long}")
    print(f"short swap: {info.swap_short}")
```

### 2) pagination के साथ सभी symbols प्राप्त करें

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# बनाएँ: request with pagination
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# प्राप्त करें: first page
data = await account.symbol_params_many(request)

print(f"symbols की कुल संख्या: {data.symbols_total}")
print(f"page {data.page_number} पर {len(data.symbol_infos)} symbols मिले")
print(f"हर page पर items: {data.items_per_page}")

# दिखाएँ: first 10 symbols
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) सभी pages पर क्रम से जाएँ

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """pagination का उपयोग करके सभी symbols प्राप्त करें।"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # बनाएँ: request for current page
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # प्राप्त करें: page
        data = await account.symbol_params_many(request)

        # जोड़ें: symbols to list
        all_symbols.extend(data.symbol_infos)

        print(f"page {page_number}: {len(data.symbol_infos)} symbols मिले")

        # जाँचें: if we got all symbols
        if len(all_symbols) >= data.symbols_total:
            break

        # जाँचें: if this page was empty
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"कुल {len(all_symbols)} symbols प्राप्त हुए")
    return all_symbols

# इस्तेमाल:
symbols = await get_all_symbols(account)
```

### 4) अलग-अलग symbols के spreads की तुलना करें

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# प्राप्त करें: all symbols
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# spread के आधार पर sort करें (सबसे कम पहले)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("सबसे कम spreads वाले symbols:")
print(f"{'Symbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) खास शर्तों पर खरे उतरने वाले tradeable symbols खोजें

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# प्राप्त करें: all symbols
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# criteria के आधार पर filter करें
tradeable = []
for info in data.symbol_infos:
    # जाँचें: if symbol meets trading criteria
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

print(f"{len(tradeable)} tradeable symbols मिले:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) symbols की तुलना की table बनाएँ

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# प्राप्त करें: specific symbols
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  tick value: {info.trade_tick_value}")
        print(f"  contract size: {info.trade_contract_size}")
        print(f"  न्यूनतम/अधिकतम volume: {info.volume_min} / {info.volume_max}")
        print(f"  long/short swap: {info.swap_long} / {info.swap_short}")
        print(f"  शुरुआती margin: {info.margin_initial}")
```

### 7) timeout के साथ symbols प्राप्त करें

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# बनाएँ: request
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# deadline तय करें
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
    print(f"timeout या error: {e}")
```

### 8) symbol parameters से trading costs की गणना करें

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """spread की लागत और margin requirement की गणना करें।"""

    # प्राप्त करें: symbol parameters
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"symbol {symbol} नहीं मिला")
        return

    info = data.symbol_infos[0]

    # गणना करें: spread cost
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # margin requirement
    margin_initial = info.margin_initial

    print(f"\n{symbol} की trading लागत (volume: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  Spread की लागत: ${spread_cost:.2f}")
    print(f"  शुरुआती margin: ${margin_initial:.2f}")
    print(f"  tick value: ${tick_value:.2f}")
    print(f"  contract size: {info.trade_contract_size}")
    print(f"  मुद्रा: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# इस्तेमाल:
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 यह भी देखें

* [symbol_info_double](./symbol_info_double.md) - एक double property प्राप्त करें
* [symbol_info_integer](./symbol_info_integer.md) - एक integer property प्राप्त करें
* [symbol_info_string](./symbol_info_string.md) - एक string property प्राप्त करें
* [symbol_info_tick](./symbol_info_tick.md) - मौजूदा tick data प्राप्त करें
* [symbol_name](./symbol_name.md) - index के आधार पर symbol का नाम प्राप्त करें
