# 取得完整的商品參數

> **請求:** 一次取得所有商品參數(需要有效率地取得多個屬性時建議使用)。

**API 資訊:**

* **低階 API:** `MT5Account.symbol_params_many(...)`(定義於 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服務:** `mt5_term_api.AccountHelper`
* **Proto 定義:** `SymbolParamsMany`(定義於 `mt5-term-api-account-helper.proto`)

### RPC

* **服務:** `mt5_term_api.AccountHelper`
* **方法:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **低階用戶端(產生的):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 重點摘要

* **它是什麼。** 以單次呼叫取得完整的商品參數(100 多個欄位: 價格、spread、保證金、swap、volume)。
* **為何需要它。** 取得多個商品屬性最有效率的方法 - 單次呼叫取代數十次 `symbol_info_*` 呼叫。
* **何時使用。** 用它來取得完整的商品資訊。僅在需要單一特定屬性時才使用 `symbol_info_*`。

---

## 🎯 用途

用它來有效率地取得商品資料:

* 以單次有效率的呼叫取得所有商品參數
* 取得單一特定商品或所有商品的資料
* 建立完整的商品比較表
* 有效率地計算交易成本與保證金
* 依各種條件過濾與排序商品
* 分頁瀏覽龐大的商品清單
* 避免對同一商品進行多次 RPC 呼叫

---

## 📚 教學

如需附帶範例的詳細逐行說明,請參閱:
**-> [symbol_params_many - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 方法簽章

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**請求訊息:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**回覆訊息:**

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

**SymbolParameters 結構:**

`SymbolParameters` 訊息包含依類別分組的 **116 個欄位**:

**1. 價格資料(9 個欄位)**

- `bid`, `ask`, `last` - 目前價格
- `bid_high`, `bid_low` - Bid 價格範圍
- `ask_high`, `ask_low` - Ask 價格範圍
- `last_high`, `last_low` - Last 價格範圍

**2. Volume 資料(10 個欄位)**

- `volume`, `volume_high`, `volume_low` - 以 lots 計的 volume
- `volume_real`, `volume_high_real`, `volume_low_real` - 真實 volume
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - Volume 限制條件

**3. Spread 與精度(4 個欄位)**

- `spread` - 以 points 計的目前 spread
- `spread_float` - 浮動 spread 旗標
- `digits` - 小數位數
- `point` - Point 值

**4. 合約與交易參數(10 個欄位)**

- `trade_contract_size` - 合約大小
- `trade_tick_size` - Tick size
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - Tick 值

- `trade_accrued_interest` - 應計利息
- `trade_face_value` - 面值
- `trade_liquidity_rate` - 流動性比率
- `trade_stops_level`, `trade_freeze_level` - Stop 水準

**5. 保證金需求(4 個欄位)**

- `margin_initial`, `margin_maintenance` - 起始與維持保證金
- `margin_hedged` - 對沖保證金
- `margin_hedged_use_leg` - 以單邊計算對沖保證金

**6. Swap 資料(11 個欄位)**

- `swap_long`, `swap_short` - 多頭/空頭 swap
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - 每日 swap
- `swap_mode` - Swap 計算模式
- `swap_rollover_3days` - 三倍 swap 日

**7. 工作階段統計(14 個欄位)**

- `session_volume`, `session_turnover`, `session_interest` - 工作階段總計
- `session_buy_orders_volume`, `session_sell_orders_volume` - 訂單 volume
- `session_open`, `session_close`, `session_aw` - 工作階段價格
- `session_price_settlement` - 結算價
- `session_price_limit_min`, `session_price_limit_max` - 價格限制
- `session_deals` - 成交數量
- `session_buy_orders`, `session_sell_orders` - 訂單數量

**8. 選擇權資料(3 個欄位)**

- `option_strike` - 履約價
- `option_mode` - 選擇權模式
- `option_right` - 選擇權權利(call/put)

**9. Greeks 與定價(8 個欄位)**

- `price_theoretical` - 理論價格
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Greeks
- `price_sensitivity` - 價格敏感度

**10. 市場統計(2 個欄位)**

- `price_change` - 價格變化
- `price_volatility` - 波動度

**11. 時間戳記(8 個欄位)**

- `time`, `time_msc` - 最後更新時間(經紀商伺服器時區)
- `start_time` - 交易開始時間
- `expiration_time` - 到期時間
- `time_utc`, `time_msc_utc` - 以 UTC 計的最後更新時間
- `start_time_utc`, `expiration_time_utc` - 以 UTC 計的交易開始/到期時間

**12. 交易模式(9 個欄位)**

- `trade_calc_mode` - 計算模式
- `trade_mode` - 交易模式
- `trade_exe_mode` - 執行模式
- `expiration_mode` - 訂單到期模式
- `filling_mode` - 訂單成交模式
- `order_mode` - 訂單模式
- `order_gtc_mode` - GTC 模式
- `chart_mode` - 圖表模式
- `ticks_book_depth` - 委託簿深度

**13. 識別碼與說明(11 個欄位)**

- `name` - 商品名稱
- `sym_description` - 商品說明(備註: 欄位名稱是 `sym_description` 而非 `description`)
- `path` - 商品路徑
- `currency_base`, `currency_profit`, `currency_margin` - 貨幣
- `isin` - ISIN 代碼
- `basis` - 基礎
- `category` - 類別
- `page` - 頁面
- `formula` - 公式

**14. 分類(6 個欄位)**

- `sector`, `sector_name` - 類股
- `industry`, `industry_name` - 產業
- `country` - 國家
- `bank` - 銀行

**15. 顯示與狀態(6 個欄位)**

- `exist` - 商品存在
- `select` - 商品已選擇
- `visible` - 商品可見
- `subscription_delay` - 訂閱延遲
- `background_color` - 背景顏色
- `custom` - Custom 資料

**16. 交易所(1 個欄位)**

- `exchange` - 交易所名稱

**總計: 116 個欄位**,以單次有效率的呼叫提供完整的商品資訊。

---

## 🔽 輸入

| 參數          | 類型                                              | 說明                                                     |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest`(必填)              | 帶有過濾/分頁參數的請求物件                |
| `deadline`    | `datetime`(選用)                             | gRPC 呼叫的 deadline(UTC datetime)                       |
| `cancellation_event` | `asyncio.Event`(選用)                 | 用於取消操作的 event                                   |

### 請求欄位:

| 欄位            | 類型                                | 說明                                      |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string`(選用)                 | 依商品名稱過濾(省略或留空 = 所有商品) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE`(選用) | 結果的排序順序                  |
| `page_number`   | `int32`(選用)                  | 分頁的頁碼(從 0 開始,預設 0)  |
| `items_per_page`| `int32`(選用)                  | 每頁的項目數(0 或省略 = 所有項目)           |

---

## ⬆️ 輸出

| 欄位           | 類型                        | Python 類型              | 說明                              |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | 商品參數物件清單         |
| `symbols_total`| `int32`                     | `int`                    | 商品總數                  |
| `page_number`  | `int32`(選用)          | `int`                    | 目前的頁碼                      |
| `items_per_page`| `int32`(選用)         | `int`                    | 每頁的項目數                           |

**回傳值:** 此方法回傳帶有商品參數清單與分頁資訊的 `SymbolParamsManyData` 物件。

---

## 🧱 相關 enum(來自 proto)

> **備註:** 所有 enum 皆從 `mt5_term_api_account_helper_pb2` 模組存取。此方法使用 **14 個 enum**,共 **231 個常數**。

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE`(請求參數)

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | 商品名稱遞增 (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | 商品名稱遞減 (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | MQL 索引遞增 |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | MQL 索引遞減 |

### `BMT5_ENUM_SYMBOL_CHART_MODE`(用於欄位 `chart_mode`)

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | 以 Bid 價格為基礎的 K 線 |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | 以 Last 價格為基礎的 K 線 |

### `BMT5_ENUM_ORDER_TYPE_FILLING`(用於欄位 `filling_mode`)

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - 完全成交或取消 |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - 成交可用的 volume |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return 執行模式 |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - 將訂單置於委託簿 |

### `BMT5_ENUM_SYMBOL_INDUSTRY`(用於欄位 `industry`)

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | 未定義 |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | 農業投入品 |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | 鋁 |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | 建築材料 |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | 化學品 |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | 焦煤 |
| `BMT5_INDUSTRY_COPPER` | 6 | 銅 |
| `BMT5_INDUSTRY_GOLD` | 7 | 黃金 |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | 木材與林產 |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | 工業金屬 |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | 貴金屬 |
| `BMT5_INDUSTRY_PAPER` | 11 | 紙業 |
| `BMT5_INDUSTRY_SILVER` | 12 | 白銀 |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | 特用化學品 |
| `BMT5_INDUSTRY_STEEL` | 14 | 鋼鐵 |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | 廣告 |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | 廣播 |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | 遊戲與多媒體 |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | 娛樂 |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | 網路內容 |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | 出版 |
| `BMT5_INDUSTRY_TELECOM` | 21 | 電信 |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | 服飾製造 |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | 服飾零售 |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | 汽車製造商 |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | 汽車零件 |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | 汽車經銷 |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | 百貨公司 |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | 鞋類與配件 |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | 家具用品 |
| `BMT5_INDUSTRY_GAMBLING` | 30 | 博弈 |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | 居家修繕零售 |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | 網路零售 |
| `BMT5_INDUSTRY_LEISURE` | 33 | 休閒 |
| `BMT5_INDUSTRY_LODGING` | 34 | 住宿 |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | 奢侈品 |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | 包裝與容器 |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | 個人服務 |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | 休閒車輛 |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | 住宅營建 |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | 度假村與賭場 |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | 餐廳 |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | 特用零售 |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | 紡織製造 |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | 旅遊服務 |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | 飲料 - 釀酒商 |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | 飲料 - 無酒精 |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | 飲料 - 酒莊 |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | 糖果製造商 |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | 折扣商店 |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | 教育與訓練 |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | 農產品 |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | 食品配銷 |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | 雜貨店 |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | 家用產品 |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | 包裝食品 |
| `BMT5_INDUSTRY_TOBACCO` | 56 | 菸草 |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | 石油與天然氣鑽探 |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | 石油與天然氣開採 |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | 石油與天然氣設備 |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | 石油與天然氣整合 |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | 石油與天然氣中游 |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | 石油與天然氣煉製 |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | 動力煤 |
| `BMT5_INDUSTRY_URANIUM` | 64 | 鈾 |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | 指數股票型基金 |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | 資產管理 |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | 銀行 - 綜合 |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | 銀行 - 區域 |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | 資本市場 |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | 封閉式基金 - 債券 |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | 封閉式基金 - 股票 |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | 封閉式基金 - 海外 |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | 信貸服務 |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | 金融集團 |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | 金融資料與交易所 |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | 保險經紀 |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | 保險 - 綜合 |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | 保險 - 壽險 |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | 保險 - 產險與意外險 |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | 保險 - 再保險 |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | 保險 - 專業 |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | 不動產抵押貸款 |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | 空殼公司 |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | 生物科技 |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | 診斷與研究 |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | 藥品製造商 - 一般 |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | 藥品製造商 - 專業 |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | 醫療保健計畫 |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | 健康資訊服務 |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | 醫療照護機構 |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | 醫療器材 |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | 醫療配銷 |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | 醫療儀器與用品 |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | 藥品零售 |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | 航太與國防 |
| `BMT5_INDUSTRY_AIRLINES` | 96 | 航空 |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | 機場與航空服務 |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | 建材產品與設備 |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | 商用設備與用品 |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | 綜合企業 |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | 顧問服務 |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | 電氣設備與零件 |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | 工程與營建 |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | 農業與重型機械 |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | 工業配銷 |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | 基礎設施營運 |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | 貨運與物流服務 |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | 海運 |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | 金屬加工 |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | 污染與處理控制 |
| `BMT5_INDUSTRY_RAILROADS` | 111 | 鐵路 |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | 租賃服務 |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | 保全與防護服務 |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | 專業商務服務 |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | 專業工業機械 |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | 人力派遣與就業服務 |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | 工具與配件 |
| `BMT5_INDUSTRY_TRUCKING` | 118 | 貨車運輸 |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | 廢棄物管理 |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | 房地產 - 開發 |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | 房地產 - 綜合 |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | 房地產服務 |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - 綜合 |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - 醫療照護設施 |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - 飯店與汽車旅館 |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - 工業 |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - 不動產抵押 |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - 辦公室 |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - 住宅 |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - 零售 |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - 專業 |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | 通訊設備 |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | 電腦硬體 |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | 消費電子 |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | 電子零件 |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | 電子與電腦配銷 |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | 資訊科技服務 |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | 科學與技術儀器 |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | 半導體設備與材料 |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | 半導體 |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | 軟體 - 應用 |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | 軟體 - 基礎架構 |
| `BMT5_INDUSTRY_SOLAR` | 143 | 太陽能 |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | 公用事業 - 綜合 |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | 公用事業 - 獨立發電業者 |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | 公用事業 - 再生能源 |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | 公用事業 - 受管制電力 |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | 公用事業 - 受管制天然氣 |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | 公用事業 - 受管制自來水 |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | 公用事業起始(範圍標記) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | 公用事業結束(範圍標記) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE`(用於欄位 `option_mode`)

**Python 常數:**

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | 歐式選擇權 - 僅於到期時履約 |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | 美式選擇權 - 可隨時履約 |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT`(用於欄位 `option_right`)

**Python 常數:**

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | 買權 - 買入的權利 |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | 賣權 - 賣出的權利 |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE`(用於欄位 `order_gtc_mode`)

**Python 常數:**

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | 允許 Good Till Cancelled 訂單 |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | 僅限當日訂單 |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | 當日(不含 stops) |

### `BMT5_ENUM_ORDER_TYPE`(用於欄位 `order_mode`)

**Python 常數:**

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | 市價買單 |
| `BMT5_ORDER_TYPE_SELL` | 1 | 市價賣單 |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit 掛單 |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit 掛單 |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop 掛單 |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop 掛單 |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit 掛單 |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit 掛單 |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Close By 訂單 |

### `BMT5_ENUM_SYMBOL_SECTOR`(用於欄位 `sector`)

**Python 常數:**

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | 未定義類股 |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | 基礎原料 |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | 通訊服務 |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | 景氣循環消費 |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | 防禦性消費 |
| `BMT5_SECTOR_CURRENCY` | 5 | 貨幣 |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | 加密貨幣 |
| `BMT5_SECTOR_ENERGY` | 7 | 能源 |
| `BMT5_SECTOR_FINANCIAL` | 8 | 金融 |
| `BMT5_SECTOR_HEALTHCARE` | 9 | 醫療保健 |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | 工業 |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | 房地產 |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | 科技 |
| `BMT5_SECTOR_UTILITIES` | 13 | 公用事業 |

### `BMT5_ENUM_SYMBOL_SWAP_MODE`(用於欄位 `swap_mode`)

**Python 常數:**

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | 無 swap |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | 以 points 計的 swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | 以商品基礎貨幣計的 swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | 以保證金貨幣計的 swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | 以存款貨幣計的 swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | 以獲利貨幣計的 swap |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | 依目前價格計的年利率 |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | 依開倉價格計的年利率 |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | 依目前價格重新開倉 |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | 依 Bid 價格重新開倉 |

### `BMT5_ENUM_DAY_OF_WEEK`(用於欄位 `swap_rollover_3days`)

**Python 常數:**

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | 星期日 |
| `BMT5_MONDAY` | 1 | 星期一 |
| `BMT5_TUESDAY` | 2 | 星期二 |
| `BMT5_WEDNESDAY` | 3 | 星期三 |
| `BMT5_THURSDAY` | 4 | 星期四 |
| `BMT5_FRIDAY` | 5 | 星期五 |
| `BMT5_SATURDAY` | 6 | 星期六 |

### `BMT5_ENUM_SYMBOL_CALC_MODE`(用於欄位 `trade_calc_mode`)

**Python 常數:**

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Forex 模式 |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex 無槓桿 |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | 期貨 |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD 指數 |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD 槓桿 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | 交易所股票 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | 交易所期貨 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | FORTS 期貨 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | 交易所債券 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | MOEX 股票 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | MOEX 債券 |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | 服務抵押品 |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION`(用於欄位 `trade_exe_mode`)

**Python 常數:**

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | 依請求執行 |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | 即時執行 |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | 市場執行 |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | 交易所執行 |

### `BMT5_ENUM_SYMBOL_TRADE_MODE`(用於欄位 `trade_mode`)

**Python 常數:**

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | 停用交易 |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | 僅允許多頭 |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | 僅允許空頭 |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | 僅允許平倉 |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | 完整交易模式 |

---

## 🧩 備註與提示

* **自動重新連線:** 內建保護,可透過 `execute_with_reconnect` 自動重新連線以對抗暫時性的 gRPC 錯誤。
* **預設逾時:** 若 `deadline` 為 `None`,此方法將無限期等待(或直到伺服器逾時)。
* **建議方法:** 這是取得商品資料最有效率的方式 - 單次呼叫回傳 100 多個欄位。
* **效能:** 以單次呼叫取得所有參數,比多次 `symbol_info_*` 呼叫快得多。
* **請求建構:** 建立 `SymbolParamsManyRequest` 物件並設定所需的欄位。
* **單一商品查詢:** 在請求中設定 `symbol_name` 以取得單一特定商品的資料。
* **所有商品查詢:** 將 `symbol_name` 留空以取得所有商品。
* **分頁:** 針對龐大的商品清單使用 `page_number` 與 `items_per_page` 以控制 payload 大小。
* **排序順序:** 使用 `sort_type` 控制結果的排序(字母順序或依 MQL 索引)。
* **欄位存取:** 直接從 `SymbolParameters` 物件存取欄位(例如 `info.bid`、`info.spread`)。
* **完整資料:** 每個 `SymbolParameters` 包含 112 個欄位,涵蓋價格、volume、保證金、swap、工作階段時間等。
* **零值:** 若不適用於該商品類型,某些欄位可能為零。

---

## 🔗 使用範例

### 1) 取得單一商品的所有參數(建議做法)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 為單一商品建立請求
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# 取得所有 EURUSD 參數
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"商品: {info.name}")
    print(f"說明: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"合約大小: {info.trade_contract_size}")
    print(f"Tick 值: {info.trade_tick_value}")
    print(f"最小 Volume: {info.volume_min}")
    print(f"最大 Volume: {info.volume_max}")
    print(f"Volume 步進: {info.volume_step}")
    print(f"多頭 Swap: {info.swap_long}")
    print(f"空頭 Swap: {info.swap_short}")
```

### 2) 以分頁取得所有商品

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 建立帶有分頁的請求
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# 取得第一頁
data = await account.symbol_params_many(request)

print(f"商品總數: {data.symbols_total}")
print(f"已取得: 第 {data.page_number} 頁的 {len(data.symbol_infos)} 個商品")
print(f"每頁項目數: {data.items_per_page}")

# 顯示前 10 個商品
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) 走訪所有頁面

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """使用分頁取得所有商品"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # 為目前頁面建立請求
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # 取得頁面
        data = await account.symbol_params_many(request)

        # 將商品加入清單
        all_symbols.extend(data.symbol_infos)

        print(f"第 {page_number} 頁: 已取得 {len(data.symbol_infos)} 個商品")

        # 檢查是否已取得所有商品
        if len(all_symbols) >= data.symbols_total:
            break

        # 檢查此頁是否為空
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"已取得的商品總數: {len(all_symbols)}")
    return all_symbols

# 用法
symbols = await get_all_symbols(account)
```

### 4) 比較不同商品的 spread

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 取得所有商品
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# 依 spread 排序(最低優先)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("spread 最低的商品:")
print(f"{'Symbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) 尋找符合特定條件的可交易商品

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 取得所有商品
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# 依條件過濾
tradeable = []
for info in data.symbol_infos:
    # 檢查商品是否符合交易條件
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

print(f"找到 {len(tradeable)} 個可交易商品:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) 建立商品比較表

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 取得特定商品
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  Tick 值: {info.trade_tick_value}")
        print(f"  合約大小: {info.trade_contract_size}")
        print(f"  最小/最大 Volume: {info.volume_min} / {info.volume_max}")
        print(f"  多頭/空頭 Swap: {info.swap_long} / {info.swap_short}")
        print(f"  起始保證金: {info.margin_initial}")
```

### 7) 取得商品並設定逾時

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# 建立請求
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# 設定 deadline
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
    print(f"逾時或錯誤: {e}")
```

### 8) 從商品參數計算交易成本

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """計算 spread 成本與保證金需求"""

    # 取得商品參數
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"找不到商品 {symbol}")
        return

    info = data.symbol_infos[0]

    # 計算 spread 成本
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # 保證金需求
    margin_initial = info.margin_initial

    print(f"\n{symbol} 交易成本(Volume: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  Spread 成本: ${spread_cost:.2f}")
    print(f"  起始保證金: ${margin_initial:.2f}")
    print(f"  Tick 值: ${tick_value:.2f}")
    print(f"  合約大小: {info.trade_contract_size}")
    print(f"  貨幣: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# 用法
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 另請參閱

* [symbol_info_double](./symbol_info_double.md) - 取得單一 double 屬性
* [symbol_info_integer](./symbol_info_integer.md) - 取得單一 integer 屬性
* [symbol_info_string](./symbol_info_string.md) - 取得單一 string 屬性
* [symbol_info_tick](./symbol_info_tick.md) - 取得目前的 tick 資料
* [symbol_name](./symbol_name.md) - 依索引取得商品名稱
