# 包括的なシンボルパラメータの取得

> **リクエスト:** すべてのシンボルパラメータを一度に取得します（複数のプロパティを効率的に取得する場合に推奨）。

**API 情報:**

* **低レベル API:** `MT5Account.symbol_params_many(...)`（`package/MetaRpcMT5/mt5_account.py` で定義）
* **gRPC サービス:** `mt5_term_api.AccountHelper`
* **Proto 定義:** `SymbolParamsMany`（`mt5-term-api-account-helper.proto` で定義）

### RPC

* **サービス:** `mt5_term_api.AccountHelper`
* **メソッド:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **低レベルクライアント（生成）:** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 要点だけ

* **これは何か。** 1回の呼び出しで包括的なシンボルパラメータを取得します（100以上のフィールド: 価格、spread、証拠金、swap、ボリューム）。
* **なぜ必要か。** 複数のシンボルプロパティを取得する最も効率的な方法です — 数十回の `symbol_info_*` 呼び出しの代わりに1回で済みます。
* **いつ使うか。** 完全なシンボル情報を取得するにはこれを使います。単一の特定プロパティにのみ `symbol_info_*` を使います。

---

## 🎯 目的

シンボルデータを効率的に取得するために使います:

* すべてのシンボルパラメータを1回の効率的な呼び出しで取得
* 特定の1シンボルまたは全シンボルのデータを取得
* 包括的なシンボル比較表を作成
* 取引コストと証拠金を効率的に計算
* さまざまな基準でシンボルをフィルタリング・並べ替え
* 大きなシンボルリストをページ送り
* 同じシンボルに対する複数の RPC 呼び出しを回避

---

## 📚 チュートリアル

例を交えた行ごとの詳細な説明は、以下を参照してください:
**-> [symbol_params_many - 仕組み](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## メソッドシグネチャ

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**リクエストメッセージ:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**レスポンスメッセージ:**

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

**SymbolParameters の構造:**

`SymbolParameters` メッセージには、カテゴリ別にグループ化された **116 個のフィールド** が含まれます:

**1. 価格データ（9 フィールド）**

- `bid`, `ask`, `last` - 現在の価格
- `bid_high`, `bid_low` - Bid 価格の範囲
- `ask_high`, `ask_low` - Ask 価格の範囲
- `last_high`, `last_low` - Last 価格の範囲

**2. ボリュームデータ（10 フィールド）**

- `volume`, `volume_high`, `volume_low` - lots 単位のボリューム
- `volume_real`, `volume_high_real`, `volume_low_real` - 実ボリューム
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - ボリュームの制約

**3. Spread と精度（4 フィールド）**

- `spread` - points 単位の現在の spread
- `spread_float` - 変動 spread フラグ
- `digits` - 小数桁数
- `point` - point の値

**4. 契約とトレードパラメータ（10 フィールド）**

- `trade_contract_size` - 契約サイズ
- `trade_tick_size` - tick サイズ
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - tick の値

- `trade_accrued_interest` - 未収利息
- `trade_face_value` - 額面価格
- `trade_liquidity_rate` - 流動性レート
- `trade_stops_level`, `trade_freeze_level` - ストップレベル

**5. 証拠金要件（4 フィールド）**

- `margin_initial`, `margin_maintenance` - 初期証拠金と維持証拠金
- `margin_hedged` - 両建て証拠金
- `margin_hedged_use_leg` - 両建て証拠金にレッグを使用

**6. swap データ（11 フィールド）**

- `swap_long`, `swap_short` - ロング/ショートの swap
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - 曜日ごとの swap
- `swap_mode` - swap の計算モード
- `swap_rollover_3days` - トリプル swap の曜日

**7. セッション統計（14 フィールド）**

- `session_volume`, `session_turnover`, `session_interest` - セッションの合計
- `session_buy_orders_volume`, `session_sell_orders_volume` - 注文のボリューム
- `session_open`, `session_close`, `session_aw` - セッションの価格
- `session_price_settlement` - 清算価格
- `session_price_limit_min`, `session_price_limit_max` - 価格の上下限
- `session_deals` - 約定の件数
- `session_buy_orders`, `session_sell_orders` - 注文の件数

**8. オプションデータ（3 フィールド）**

- `option_strike` - 権利行使価格
- `option_mode` - オプションモード
- `option_right` - オプションの権利（call/put）

**9. グリークスと価格付け（8 フィールド）**

- `price_theoretical` - 理論価格
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - グリークス
- `price_sensitivity` - 価格感応度

**10. マーケット統計（2 フィールド）**

- `price_change` - 価格変動
- `price_volatility` - ボラティリティ

**11. タイムスタンプ（8 フィールド）**

- `time`, `time_msc` - 最終更新時刻（ブローカーのサーバータイムゾーン）
- `start_time` - 取引開始時刻
- `expiration_time` - 満了時刻
- `time_utc`, `time_msc_utc` - UTC での最終更新時刻
- `start_time_utc`, `expiration_time_utc` - UTC での取引開始/満了時刻

**12. トレードモード（9 フィールド）**

- `trade_calc_mode` - 計算モード
- `trade_mode` - トレードモード
- `trade_exe_mode` - 実行モード
- `expiration_mode` - 注文の満了モード
- `filling_mode` - 注文の約定モード
- `order_mode` - 注文モード
- `order_gtc_mode` - GTC モード
- `chart_mode` - チャートモード
- `ticks_book_depth` - 板の深さ

**13. 識別子と説明（11 フィールド）**

- `name` - シンボル名
- `sym_description` - シンボルの説明（注: フィールド名は `description` ではなく `sym_description`）
- `path` - シンボルのパス
- `currency_base`, `currency_profit`, `currency_margin` - 通貨
- `isin` - ISIN コード
- `basis` - 基準（basis）
- `category` - カテゴリ
- `page` - ページ
- `formula` - 計算式

**14. 分類（6 フィールド）**

- `sector`, `sector_name` - セクター
- `industry`, `industry_name` - 業種
- `country` - 国
- `bank` - 銀行

**15. 表示とステータス（6 フィールド）**

- `exist` - シンボルが存在する
- `select` - シンボルが選択されている
- `visible` - シンボルが表示されている
- `subscription_delay` - サブスクリプションの遅延
- `background_color` - 背景色
- `custom` - カスタムデータ

**16. 取引所（1 フィールド）**

- `exchange` - 取引所名

**合計: 116 フィールド** — 1回の効率的な呼び出しで包括的なシンボル情報を提供します。

---

## 🔽 入力

| パラメータ     | 型                                                | 説明                                                            |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (必須)                   | フィルタ/ページネーションパラメータを持つリクエストオブジェクト    |
| `deadline`    | `datetime` (任意)                                  | gRPC 呼び出しの期限（UTC datetime）                              |
| `cancellation_event` | `asyncio.Event` (任意)                      | 操作をキャンセルするための event                                 |

### リクエストフィールド:

| フィールド       | 型                                  | 説明                                             |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (任意)                     | シンボル名でフィルタリング（省略または空 = 全シンボル） |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (任意) | 結果の並べ替え順                            |
| `page_number`   | `int32` (任意)                      | ページネーションのページ番号（0 始まり、デフォルト 0） |
| `items_per_page`| `int32` (任意)                      | 1ページあたりの件数（0 または省略 = 全件）        |

---

## ⬆️ 出力

| フィールド      | 型                          | Python の型              | 説明                                     |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | シンボルパラメータオブジェクトのリスト    |
| `symbols_total`| `int32`                     | `int`                    | シンボルの総数                            |
| `page_number`  | `int32` (任意)              | `int`                    | 現在のページ番号                          |
| `items_per_page`| `int32` (任意)             | `int`                    | 1ページあたりの件数                       |

**戻り値:** このメソッドは、シンボルパラメータのリストとページネーション情報を持つ `SymbolParamsManyData` オブジェクトを返します。

---

## 🧱 関連する enum（proto 由来）

> **注:** すべての enum は `mt5_term_api_account_helper_pb2` モジュールからアクセスします。このメソッドは **14 個の enum** を使用し、**合計 231 個の定数** があります。

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE`（リクエストパラメータ）

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | シンボル名の昇順（A-Z） |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | シンボル名の降順（Z-A） |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | MQL インデックスの昇順 |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | MQL インデックスの降順 |

### `BMT5_ENUM_SYMBOL_CHART_MODE`（フィールド `chart_mode` 用）

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Bid 価格に基づくバー |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Last 価格に基づくバー |

### `BMT5_ENUM_ORDER_TYPE_FILLING`（フィールド `filling_mode` 用）

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill — 完全に約定するかキャンセル |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel — 約定可能なボリュームを約定 |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return 実行モード |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel — 注文を板に置く |

### `BMT5_ENUM_SYMBOL_INDUSTRY`（フィールド `industry` 用）

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | 未定義 |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | 農業資材 |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | アルミニウム |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | 建材 |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | 化学 |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | 原料炭 |
| `BMT5_INDUSTRY_COPPER` | 6 | 銅 |
| `BMT5_INDUSTRY_GOLD` | 7 | 金 |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | 製材・木材 |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | 産業用金属 |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | 貴金属 |
| `BMT5_INDUSTRY_PAPER` | 11 | 紙 |
| `BMT5_INDUSTRY_SILVER` | 12 | 銀 |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | 特殊化学 |
| `BMT5_INDUSTRY_STEEL` | 14 | 鉄鋼 |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | 広告 |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | 放送 |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | ゲーム・マルチメディア |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | エンターテインメント |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | インターネットコンテンツ |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | 出版 |
| `BMT5_INDUSTRY_TELECOM` | 21 | 通信 |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | アパレル製造 |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | アパレル小売 |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | 自動車製造 |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | 自動車部品 |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | 自動車販売店 |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | 百貨店 |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | 履物・アクセサリー |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | 家具・インテリア |
| `BMT5_INDUSTRY_GAMBLING` | 30 | ギャンブル |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | ホームセンター小売 |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | インターネット小売 |
| `BMT5_INDUSTRY_LEISURE` | 33 | レジャー |
| `BMT5_INDUSTRY_LODGING` | 34 | 宿泊 |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | 高級品 |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | 包装・容器 |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | 個人向けサービス |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | レクリエーション車両 |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | 住宅建設 |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | リゾート・カジノ |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | レストラン |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | 専門小売 |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | 繊維製造 |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | 旅行サービス |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | 飲料 - ビール醸造 |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | 飲料 - ノンアルコール |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | 飲料 - ワイナリー |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | 製菓 |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | ディスカウントストア |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | 教育・研修 |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | 農産物 |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | 食品流通 |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | 食料品店 |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | 家庭用品 |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | 加工食品 |
| `BMT5_INDUSTRY_TOBACCO` | 56 | たばこ |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | 石油・ガス掘削 |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | 石油・ガス探鉱・生産 |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | 石油・ガス設備 |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | 石油・ガス総合 |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | 石油・ガス中流 |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | 石油・ガス精製 |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | 一般炭 |
| `BMT5_INDUSTRY_URANIUM` | 64 | ウラン |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | 上場投資信託 |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | 資産運用 |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | 銀行 - 総合 |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | 銀行 - 地方 |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | 資本市場 |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | クローズドエンド型ファンド - 債券 |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | クローズドエンド型ファンド - 株式 |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | クローズドエンド型ファンド - 外国 |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | 信用サービス |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | 金融コングロマリット |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | 金融データ・取引所 |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | 保険ブローカー |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | 保険 - 総合 |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | 保険 - 生命 |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | 保険 - 損害 |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | 保険 - 再保険 |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | 保険 - 専門 |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | 住宅ローン金融 |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | 特別目的会社 |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | バイオテクノロジー |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | 診断・研究 |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | 医薬品製造 - 総合 |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | 医薬品製造 - 専門 |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | 医療保険 |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | 医療情報サービス |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | 医療施設 |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | 医療機器 |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | 医療流通 |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | 医療器具・用品 |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | 医薬品小売 |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | 航空宇宙・防衛 |
| `BMT5_INDUSTRY_AIRLINES` | 96 | 航空会社 |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | 空港・航空サービス |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | 建築製品・設備 |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | 業務用機器・用品 |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | コングロマリット |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | コンサルティングサービス |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | 電気設備・部品 |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | エンジニアリング・建設 |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | 農業・重機械 |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | 産業流通 |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | インフラ運営 |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | 貨物・物流サービス |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | 海運 |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | 金属加工 |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | 汚染・処理制御 |
| `BMT5_INDUSTRY_RAILROADS` | 111 | 鉄道 |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | レンタル・リースサービス |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | 警備・保安サービス |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | 専門ビジネスサービス |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | 専門産業機械 |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | 人材・雇用サービス |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | 工具・付属品 |
| `BMT5_INDUSTRY_TRUCKING` | 118 | トラック輸送 |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | 廃棄物管理 |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | 不動産 - 開発 |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | 不動産 - 総合 |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | 不動産サービス |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - 総合 |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - 医療施設 |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - ホテル・モーテル |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - 産業用 |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - モーゲージ |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - オフィス |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - 住宅 |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - 小売 |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - 専門 |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | 通信機器 |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | コンピューターハードウェア |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | 家電 |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | 電子部品 |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | 電子・コンピューター流通 |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | 情報技術サービス |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | 科学・技術機器 |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | 半導体製造装置・材料 |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | 半導体 |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | ソフトウェア - アプリケーション |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | ソフトウェア - インフラ |
| `BMT5_INDUSTRY_SOLAR` | 143 | 太陽光 |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | 公益事業 - 総合 |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | 公益事業 - 独立系発電事業者 |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | 公益事業 - 再生可能エネルギー |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | 公益事業 - 規制電力 |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | 公益事業 - 規制ガス |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | 公益事業 - 規制水道 |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | 公益事業の先頭（範囲マーカー） |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | 公益事業の末尾（範囲マーカー） |

### `BMT5_ENUM_SYMBOL_OPTION_MODE`（フィールド `option_mode` 用）

**Python 定数:**

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | ヨーロピアンオプション — 満了時のみ権利行使 |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | アメリカンオプション — いつでも権利行使 |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT`（フィールド `option_right` 用）

**Python 定数:**

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | call オプション — 買う権利 |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | put オプション — 売る権利 |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE`（フィールド `order_gtc_mode` 用）

**Python 定数:**

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Good Till Cancelled 注文が許可される |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Daily 注文のみ |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | ストップを除く Daily |

### `BMT5_ENUM_ORDER_TYPE`（フィールド `order_mode` 用）

**Python 定数:**

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | 成行 BUY 注文 |
| `BMT5_ORDER_TYPE_SELL` | 1 | 成行 SELL 注文 |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit 待機注文 |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit 待機注文 |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop 待機注文 |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop 待機注文 |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit 待機注文 |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit 待機注文 |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Close By 注文 |

### `BMT5_ENUM_SYMBOL_SECTOR`（フィールド `sector` 用）

**Python 定数:**

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | 未定義のセクター |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | 素材 |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | 通信サービス |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | 一般消費財 |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | 生活必需品 |
| `BMT5_SECTOR_CURRENCY` | 5 | 通貨 |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | 暗号資産 |
| `BMT5_SECTOR_ENERGY` | 7 | エネルギー |
| `BMT5_SECTOR_FINANCIAL` | 8 | 金融 |
| `BMT5_SECTOR_HEALTHCARE` | 9 | ヘルスケア |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | 資本財 |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | 不動産 |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | テクノロジー |
| `BMT5_SECTOR_UTILITIES` | 13 | 公益事業 |

### `BMT5_ENUM_SYMBOL_SWAP_MODE`（フィールド `swap_mode` 用）

**Python 定数:**

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | swap なし |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | points 単位の swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | シンボルの基準通貨建ての swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | 証拠金通貨建ての swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | 預託通貨建ての swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | 損益通貨建ての swap |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | 現在価格に基づく年利 |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | 始値に基づく年利 |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | 現在価格で再オープン |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Bid 価格で再オープン |

### `BMT5_ENUM_DAY_OF_WEEK`（フィールド `swap_rollover_3days` 用）

**Python 定数:**

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | 日曜日 |
| `BMT5_MONDAY` | 1 | 月曜日 |
| `BMT5_TUESDAY` | 2 | 火曜日 |
| `BMT5_WEDNESDAY` | 3 | 水曜日 |
| `BMT5_THURSDAY` | 4 | 木曜日 |
| `BMT5_FRIDAY` | 5 | 金曜日 |
| `BMT5_SATURDAY` | 6 | 土曜日 |

### `BMT5_ENUM_SYMBOL_CALC_MODE`（フィールド `trade_calc_mode` 用）

**Python 定数:**

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Forex モード |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex レバレッジなし |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | 先物 |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD 指数 |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD レバレッジ |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | 取引所の株式 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | 取引所の先物 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | FORTS 先物 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | 取引所の債券 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | MOEX の株式 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | MOEX の債券 |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | サービス担保 |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION`（フィールド `trade_exe_mode` 用）

**Python 定数:**

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | リクエストによる実行 |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | 即時実行 |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | 成行実行 |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | 取引所実行 |

### `BMT5_ENUM_SYMBOL_TRADE_MODE`（フィールド `trade_mode` 用）

**Python 定数:**

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | 取引無効 |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | ロングのみ許可 |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | ショートのみ許可 |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | クローズのみ |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | フルトレードモード |

---

## 🧩 メモとヒント

* **自動再接続:** `execute_with_reconnect` による自動再接続で、一時的な gRPC エラーに対する保護が組み込まれています。
* **デフォルトのタイムアウト:** `deadline` が `None` の場合、メソッドは無期限に（またはサーバーのタイムアウトまで）待機します。
* **推奨メソッド:** シンボルデータを取得する最も効率的な方法です — 1回の呼び出しで 100 以上のフィールドが返ります。
* **パフォーマンス:** すべてのパラメータを1回で取得する方が、複数の `symbol_info_*` 呼び出しより大幅に高速です。
* **リクエストの構築:** `SymbolParamsManyRequest` オブジェクトを作成し、必要なフィールドを設定します。
* **単一シンボルのクエリ:** リクエストに `symbol_name` を設定すると、特定の1シンボルのデータを取得できます。
* **全シンボルのクエリ:** `symbol_name` を空のままにすると、全シンボルを取得します。
* **ページネーション:** 大きなシンボルリストでペイロードサイズを制御するには `page_number` と `items_per_page` を使います。
* **並べ替え順:** `sort_type` を使って結果の順序を制御します（アルファベット順または MQL インデックス順）。
* **フィールドアクセス:** フィールドは `SymbolParameters` オブジェクトから直接アクセスします（例: `info.bid`、`info.spread`）。
* **包括的なデータ:** 各 `SymbolParameters` には、価格、ボリューム、証拠金、swap、セッション時刻など 112 個のフィールドが含まれます。
* **ゼロ値:** シンボルのタイプに該当しないフィールドはゼロになる場合があります。

---

## 🔗 使用例

### 1) 1シンボルのすべてのパラメータを取得（推奨）

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 単一シンボルのリクエストを作成
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# EURUSD のすべてのパラメータを取得
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"シンボル: {info.name}")
    print(f"説明: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"桁数: {info.digits}")
    print(f"契約サイズ: {info.trade_contract_size}")
    print(f"Tick 値: {info.trade_tick_value}")
    print(f"最小ボリューム: {info.volume_min}")
    print(f"最大ボリューム: {info.volume_max}")
    print(f"ボリュームステップ: {info.volume_step}")
    print(f"Swap ロング: {info.swap_long}")
    print(f"Swap ショート: {info.swap_short}")
```

### 2) ページネーションで全シンボルを取得

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ページネーション付きのリクエストを作成
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# 最初のページを取得
data = await account.symbol_params_many(request)

print(f"シンボルの総数: {data.symbols_total}")
print(f"取得: ページ {data.page_number} で {len(data.symbol_infos)} シンボル")
print(f"1ページあたりの件数: {data.items_per_page}")

# 最初の10シンボルを表示
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) すべてのページを反復処理

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """ページネーションを使ってすべてのシンボルを取得"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # 現在のページのリクエストを作成
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # ページを取得
        data = await account.symbol_params_many(request)

        # シンボルをリストに追加
        all_symbols.extend(data.symbol_infos)

        print(f"ページ {page_number}: {len(data.symbol_infos)} シンボルを取得")

        # すべてのシンボルを取得したか確認
        if len(all_symbols) >= data.symbols_total:
            break

        # このページが空だったか確認
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"取得したシンボルの合計: {len(all_symbols)}")
    return all_symbols

# 使い方
symbols = await get_all_symbols(account)
```

### 4) シンボル間で spread を比較

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 全シンボルを取得
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# spread で並べ替え（低い順）
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("spread が最も低いシンボル:")
print(f"{'シンボル':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) 特定の条件で取引可能なシンボルを見つける

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 全シンボルを取得
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# 条件でフィルタリング
tradeable = []
for info in data.symbol_infos:
    # シンボルが取引条件を満たすか確認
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

print(f"{len(tradeable)} 個の取引可能なシンボルが見つかりました:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"最小ボリューム={symbol['min_volume']}, 最大ボリューム={symbol['max_volume']}")
```

### 6) シンボル比較表を作成

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 特定のシンボルを取得
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  Tick 値: {info.trade_tick_value}")
        print(f"  契約サイズ: {info.trade_contract_size}")
        print(f"  最小/最大ボリューム: {info.volume_min} / {info.volume_max}")
        print(f"  Swap ロング/ショート: {info.swap_long} / {info.swap_short}")
        print(f"  初期証拠金: {info.margin_initial}")
```

### 7) タイムアウト付きでシンボルを取得

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# リクエストを作成
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# 期限を設定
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
    print(f"タイムアウトまたはエラー: {e}")
```

### 8) シンボルパラメータから取引コストを計算

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """spread コストと証拠金要件を計算"""

    # シンボルパラメータを取得
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"シンボル {symbol} が見つかりません")
        return

    info = data.symbol_infos[0]

    # spread コストを計算
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # 証拠金要件
    margin_initial = info.margin_initial

    print(f"\n{symbol} の取引コスト（ボリューム: {volume}）:")
    print(f"  Spread: {spread_points} points")
    print(f"  spread コスト: ${spread_cost:.2f}")
    print(f"  初期証拠金: ${margin_initial:.2f}")
    print(f"  Tick 値: ${tick_value:.2f}")
    print(f"  契約サイズ: {info.trade_contract_size}")
    print(f"  通貨: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# 使い方
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 関連項目

* [symbol_info_double](./symbol_info_double.md) - 単一の double プロパティを取得
* [symbol_info_integer](./symbol_info_integer.md) - 単一の integer プロパティを取得
* [symbol_info_string](./symbol_info_string.md) - 単一の string プロパティを取得
* [symbol_info_tick](./symbol_info_tick.md) - 現在の tick データを取得
* [symbol_name](./symbol_name.md) - インデックスでシンボル名を取得
