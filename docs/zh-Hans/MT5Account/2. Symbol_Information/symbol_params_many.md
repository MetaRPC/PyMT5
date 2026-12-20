# 获取完整的交易品种参数

> **请求：** 一次获取交易品种的全部参数（高效获取多个属性时推荐使用）。

**API 信息：**

* **底层 API：** `MT5Account.symbol_params_many(...)` (定义于 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服务：** `mt5_term_api.AccountHelper`
* **Proto 定义：** `SymbolParamsMany` (定义于 `mt5-term-api-account-helper.proto`)

### RPC

* **服务：** `mt5_term_api.AccountHelper`
* **方法：** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **底层客户端（自动生成）：** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 一次调用即可获取完整的交易品种参数（100 多个字段，包括价格、spread、保证金、隔夜利息和交易量）。
* **用途：** 这是获取多个交易品种属性最高效的方法：一次调用即可完成，无需重复调用数十次 `symbol_info_*`。
* **适用场景：** 获取完整交易品种信息时使用此方法；只需要单个属性时使用 `symbol_info_*`。

---

## 🎯 用途

使用此方法高效获取交易品种数据：

* 通过一次高效调用获取全部交易品种参数
* 获取指定交易品种或全部交易品种的数据
* 构建完整的交易品种对比表
* 高效计算交易成本和保证金
* 按不同条件筛选和排序交易品种
* 对较大的交易品种列表进行分页
* 避免针对同一交易品种进行多次 RPC 调用

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [symbol_params_many - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 方法签名

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**请求消息：**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**响应消息：**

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

**SymbolParameters 结构：**

`SymbolParameters` 消息包含 **116 个字段**，按类别分组如下：

**1. 价格数据（9 个字段）**

- `bid`, `ask`, `last` - 当前价格
- `bid_high`, `bid_low` - Bid 价格范围
- `ask_high`, `ask_low` - Ask 价格范围
- `last_high`, `last_low` - Last 价格范围

**2. 交易量数据（10 个字段）**

- `volume`, `volume_high`, `volume_low` - 以手为单位的交易量
- `volume_real`, `volume_high_real`, `volume_low_real` - 实际交易量
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - 交易量限制

**3. Spread 与精度（4 个字段）**

- `spread` - 当前 spread（points）
- `spread_float` - 浮动 spread 标志
- `digits` - 小数位数
- `point` - point 值

**4. 合约与交易参数（10 个字段）**

- `trade_contract_size` - 合约大小
- `trade_tick_size` - tick 大小
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - tick 值

- `trade_accrued_interest` - 应计利息
- `trade_face_value` - 面值
- `trade_liquidity_rate` - 流动性比率
- `trade_stops_level`, `trade_freeze_level` - 止损距离限制

**5. 保证金要求（4 个字段）**

- `margin_initial`, `margin_maintenance` - 初始保证金和维持保证金
- `margin_hedged` - 对冲保证金
- `margin_hedged_use_leg` - 使用单边仓位计算对冲保证金

**6. 隔夜利息数据（11 个字段）**

- `swap_long`, `swap_short` - 多头/空头隔夜利息
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - 每日隔夜利息
- `swap_mode` - 隔夜利息计算模式
- `swap_rollover_3days` - 三倍隔夜利息结算日

**7. 时段统计数据（14 个字段）**

- `session_volume`, `session_turnover`, `session_interest` - 时段汇总数据
- `session_buy_orders_volume`, `session_sell_orders_volume` - 订单交易量
- `session_open`, `session_close`, `session_aw` - 时段价格
- `session_price_settlement` - 结算价
- `session_price_limit_min`, `session_price_limit_max` - 价格限制
- `session_deals` - 成交笔数
- `session_buy_orders`, `session_sell_orders` - 订单数量

**8. 期权数据（3 个字段）**

- `option_strike` - 行权价
- `option_mode` - 期权模式
- `option_right` - 期权方向（Call/Put）

**9. Greeks 指标与定价（8 个字段）**

- `price_theoretical` - 理论价格
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Greeks 指标
- `price_sensitivity` - 价格敏感度

**10. 市场统计数据（2 个字段）**

- `price_change` - 价格变动
- `price_volatility` - 波动率

**11. 时间戳（8 个字段）**

- `time`、`time_msc` - 最近更新时间（经纪商服务器时区）
- `start_time` - 交易开始时间
- `expiration_time` - 到期时间
- `time_utc`, `time_msc_utc` - UTC 时区下的最后更新时间
- `start_time_utc`, `expiration_time_utc` - UTC 时区下的交易开始/到期时间

**12. 交易模式（9 个字段）**

- `trade_calc_mode` - 计算模式
- `trade_mode` - 交易模式
- `trade_exe_mode` - 执行模式
- `expiration_mode` - 订单到期模式
- `filling_mode` - 订单成交模式
- `order_mode` - 订单模式
- `order_gtc_mode` - GTC 模式
- `chart_mode` - 图表模式
- `ticks_book_depth` - 市场深度

**13. 标识符与说明（11 个字段）**

- `name` - 交易品种名称
- `sym_description` - 交易品种说明（注意：字段名是 `sym_description`，不是 `description`）
- `path` - 交易品种路径
- `currency_base`、`currency_profit`、`currency_margin` - 货币
- `isin` - ISIN 代码
- `basis` - 基础信息
- `category` - 类别
- `page` - 网页
- `formula` - 公式

**14. 分类信息（6 个字段）**

- `sector`、`sector_name` - 板块
- `industry`、`industry_name` - 行业
- `country` - 国家
- `bank` - 银行

**15. 显示与状态（6 个字段）**

- `exist` - 交易品种是否存在
- `select` - 交易品种是否已选中
- `visible` - 交易品种是否可见
- `subscription_delay` - 订阅延迟
- `background_color` - 背景颜色
- `custom` - 自定义数据

**16. 交易所（1 个字段）**

- `exchange` - 交易所名称

**总计：116 个字段**，一次高效调用即可获得完整的交易品种信息。

---

## 🔽 输入参数

| 参数 | 类型 | 描述 |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest`（必填）              | 带筛选和分页参数的 Request 对象                |
| `deadline`    | `datetime`（可选）                             | gRPC 调用截止时间（UTC 时间）                       |
| `cancellation_event` | `asyncio.Event`（可选）                 | 用于取消操作的事件                                   |

### Request 字段：

| 字段 | 类型 | 描述 |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string`（可选）                 | 按交易品种名称筛选（省略或留空表示全部交易品种） |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE`（可选） | 结果排序方式                  |
| `page_number`   | `int32`（可选）                  | 分页页码（从 0 开始，默认值为 0）  |
| `items_per_page`| `int32`（可选）                  | 每页条目数（为 0 或省略时表示全部条目）           |

---

## ⬆️ 输出

| 字段 | 类型 | Python 类型 | 描述 |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | 交易品种参数对象列表         |
| `symbols_total`| `int32`                     | `int`                    | 交易品种总数                  |
| `page_number`  | `int32`（可选）          | `int`                    | 当前页码                      |
| `items_per_page`| `int32`（可选）         | `int`                    | 每页条目数                           |

**返回值：** 方法返回 `SymbolParamsManyData` 对象，包含交易品种参数列表和分页信息。

---

## 🧱 相关 enum（来自 proto）

> **说明：** 所有 enum 均通过 `mt5_term_api_account_helper_pb2` 模块访问。此方法使用 **14 个 enum**，共包含 **231 个常量**。

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE`（Request 参数）

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | 交易品种名称 升序（A-Z） |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | 交易品种名称 降序（Z-A） |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | 按 MQL 索引升序 |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | 按 MQL 索引降序 |

### `BMT5_ENUM_SYMBOL_CHART_MODE`（字段 `chart_mode`）

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | 基于 Bid 价格的柱线 |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | 基于 Last 价格的柱线 |

### `BMT5_ENUM_ORDER_TYPE_FILLING`（字段 `filling_mode`）

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | 全部成交或取消 |
| `BMT5_ORDER_FILLING_IOC` | 1 | 立即成交或取消（成交可用数量） |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return 执行模式 |
| `BMT5_ORDER_FILLING_BOC` | 3 | 入簿或取消（将订单放入订单簿） |

### `BMT5_ENUM_SYMBOL_INDUSTRY`（字段 `industry`）

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | 未定义 |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | 农业投入品 |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | 铝 |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | 建筑材料 |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | 化学品 |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | 炼焦煤 |
| `BMT5_INDUSTRY_COPPER` | 6 | 铜 |
| `BMT5_INDUSTRY_GOLD` | 7 | 黄金 |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | 木材 |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | 工业金属 |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | 贵金属 |
| `BMT5_INDUSTRY_PAPER` | 11 | 纸制品 |
| `BMT5_INDUSTRY_SILVER` | 12 | 白银 |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | 特种化学品 |
| `BMT5_INDUSTRY_STEEL` | 14 | 钢铁 |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | 广告 |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | 广播电视 |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | 游戏与多媒体 |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | 娱乐 |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | 互联网内容 |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | 出版 |
| `BMT5_INDUSTRY_TELECOM` | 21 | 电信 |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | 服装制造 |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | 服装零售 |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | 汽车制造商 |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | 汽车零部件 |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | 汽车经销商 |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | 百货商店 |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | 鞋类与配饰 |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | 家具用品 |
| `BMT5_INDUSTRY_GAMBLING` | 30 | 博彩 |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | 家装零售 |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | 互联网零售 |
| `BMT5_INDUSTRY_LEISURE` | 33 | 休闲 |
| `BMT5_INDUSTRY_LODGING` | 34 | 住宿 |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | 奢侈品 |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | 包装与容器 |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | 个人服务 |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | 休闲车辆 |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | 住宅建设 |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | 度假村与赌场 |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | 餐饮 |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | 专业零售 |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | 纺织品制造 |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | 旅游服务 |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | 啤酒饮料 |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | 非酒精饮料 |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | 葡萄酒饮料 |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | 糖果制造 |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | 折扣商店 |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | 教育与培训 |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | 农产品 |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | 食品分销 |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | 食品杂货店 |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | 家居用品 |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | 包装食品 |
| `BMT5_INDUSTRY_TOBACCO` | 56 | 烟草 |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | 石油与天然气钻探 |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | 石油与天然气勘探开发 |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | 石油与天然气设备 |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | 综合石油与天然气 |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | 石油与天然气中游业务 |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | 石油与天然气炼制 |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | 动力煤 |
| `BMT5_INDUSTRY_URANIUM` | 64 | 铀 |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | 交易所交易基金 |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | 资产管理 |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | 多元化银行 |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | 区域性银行 |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | 资本市场 |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | 封闭式债券基金 |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | 封闭式股票基金 |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | 封闭式海外基金 |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | 信贷服务 |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | 金融集团 |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | 金融数据与交易所 |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | 保险经纪 |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | 多元化保险 |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | 人寿保险 |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | 财产与意外保险 |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | 再保险 |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | 专业保险 |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | 抵押贷款融资 |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | 空壳公司 |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | 生物技术 |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | 诊断与研究 |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | 综合制药商 |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | 专科制药商 |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | 医疗保健计划 |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | 健康信息服务 |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | 医疗设施 |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | 医疗器械 |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | 医疗产品分销 |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | 医疗仪器与用品 |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | 药品零售商 |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | 航空航天与国防 |
| `BMT5_INDUSTRY_AIRLINES` | 96 | 航空公司 |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | 机场与航空服务 |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | 建筑产品与设备 |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | 商业设备与用品 |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | 综合企业集团 |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | 咨询服务 |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | 电气设备与零部件 |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | 工程与建筑 |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | 农用与重型机械 |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | 工业品分销 |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | 基础设施运营 |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | 货运与物流服务 |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | 海运 |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | 金属加工 |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | 污染治理与处理设备 |
| `BMT5_INDUSTRY_RAILROADS` | 111 | 铁路运输 |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | 租赁服务 |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | 安保与防护服务 |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | 专业商业服务 |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | 专用工业机械 |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | 人力资源与就业服务 |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | 工具与配件 |
| `BMT5_INDUSTRY_TRUCKING` | 118 | 卡车运输 |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | 废物管理 |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | 房地产开发 |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | 多元化房地产 |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | 房地产服务 |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | 多元化房地产投资信托 |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | 医疗设施房地产投资信托 |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | 酒店与汽车旅馆房地产投资信托 |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | 工业房地产投资信托 |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | 抵押贷款房地产投资信托 |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | 办公楼房地产投资信托 |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | 住宅房地产投资信托 |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | 零售房地产投资信托 |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | 专业房地产投资信托 |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | 通信设备 |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | 计算机硬件 |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | 消费电子产品 |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | 电子元件 |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | 电子产品与计算机分销 |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | 信息技术服务 |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | 科学与技术仪器 |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | 半导体设备与材料 |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | 半导体 |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | 应用软件 |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | 基础设施软件 |
| `BMT5_INDUSTRY_SOLAR` | 143 | 太阳能 |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | 多元化公用事业 |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | 独立电力生产商 |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | 可再生能源公用事业 |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | 受监管电力公用事业 |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | 受监管燃气公用事业 |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | 受监管供水公用事业 |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | 公用事业类别起始标记 |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | 公用事业类别结束标记 |

### `BMT5_ENUM_SYMBOL_OPTION_MODE`（字段 `option_mode`）

**Python 常量：**

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | 欧式期权：仅可在到期时行权 |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | 美式期权：可随时行权 |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT`（字段 `option_right`）

**Python 常量：**

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | 看涨期权：买入权 |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | 看跌期权：卖出权 |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE`（字段 `order_gtc_mode`）

**Python 常量：**

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | 允许有效至取消的订单 |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | 仅限当日有效订单 |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | 当日有效，但不包括 Stop 订单 |

### `BMT5_ENUM_ORDER_TYPE`（字段 `order_mode`）

**Python 常量：**

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | 市价买入订单 |
| `BMT5_ORDER_TYPE_SELL` | 1 | 市价卖出订单 |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit 挂单 |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit 挂单 |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop 挂单 |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop 挂单 |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit 挂单 |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit 挂单 |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | 反向平仓订单 |

### `BMT5_ENUM_SYMBOL_SECTOR`（字段 `sector`）

**Python 常量：**

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | 未定义 sector |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | 基础材料 |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | 通信服务 |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | 周期性消费品 |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | 必需消费品 |
| `BMT5_SECTOR_CURRENCY` | 5 | Currency |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | 加密货币 |
| `BMT5_SECTOR_ENERGY` | 7 | 能源 |
| `BMT5_SECTOR_FINANCIAL` | 8 | 金融 |
| `BMT5_SECTOR_HEALTHCARE` | 9 | 医疗保健 |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | 工业 |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | 房地产 |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | 科技 |
| `BMT5_SECTOR_UTILITIES` | 13 | 公用事业 |

### `BMT5_ENUM_SYMBOL_SWAP_MODE`（字段 `swap_mode`）

**Python 常量：**

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | 不计算隔夜利息 |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | 以 points 计的隔夜利息 |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | 以交易品种基础货币计的隔夜利息 |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | 以保证金货币计的隔夜利息 |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | 以存款货币计的隔夜利息 |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | 以盈利货币计的隔夜利息 |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | 按当前价格计算的年利率 |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | 按开仓价格计算的年利率 |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | 按当前价格重新开仓 |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | 按 Bid 价格重新开仓 |

### `BMT5_ENUM_DAY_OF_WEEK`（字段 `swap_rollover_3days`）

**Python 常量：**

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | 星期日 |
| `BMT5_MONDAY` | 1 | 星期一 |
| `BMT5_TUESDAY` | 2 | 星期二 |
| `BMT5_WEDNESDAY` | 3 | 星期三 |
| `BMT5_THURSDAY` | 4 | 星期四 |
| `BMT5_FRIDAY` | 5 | 星期五 |
| `BMT5_SATURDAY` | 6 | 星期六 |

### `BMT5_ENUM_SYMBOL_CALC_MODE`（字段 `trade_calc_mode`）

**Python 常量：**

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Forex 模式 |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex 无杠杆模式 |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | 期货 |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | 指数差价合约 |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | 杠杆差价合约 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | 交易所股票 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | 交易所期货 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | FORTS 期货 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | 交易所债券 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | MOEX 股票 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | MOEX 债券 |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | 服务型抵押品 |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION`（字段 `trade_exe_mode`）

**Python 常量：**

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | 请求执行 |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | 即时执行 |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | 市场执行 |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | 交易所执行 |

### `BMT5_ENUM_SYMBOL_TRADE_MODE`（字段 `trade_mode`）

**Python 常量：**

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | 禁止交易 |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | 仅允许做多 |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | 仅允许做空 |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | 仅允许平仓 |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | 完全交易模式 |

---

## 🧩 说明与提示

* **自动重新连接：** 内置机制可防护临时 gRPC 错误，并通过 `execute_with_reconnect` 自动重新连接。
* **默认超时：** 如果 `deadline` 为 `None`，方法会一直等待，直到服务器超时或操作完成。
* **推荐方法：** 这是获取交易品种数据最高效的方法，一次调用即可返回 100 多个字段。
* **性能：** 一次调用获取全部参数，明显快于多次调用 `symbol_info_*`。
* **构造请求：** 创建 `SymbolParamsManyRequest` 对象，并设置所需字段。
* **查询单个交易品种：** 在 Request 中设置 `symbol_name`，即可获取指定品种的数据。
* **查询全部交易品种：** 将 `symbol_name` 留空即可获取全部品种。
* **分页：** 使用 `page_number` 和 `items_per_page` 控制较大列表的数据量。
* **排序方式：** 使用 `sort_type` 设置结果顺序（按名称或 MQL 索引排序）。
* **访问字段：** 可直接从 `SymbolParameters` 对象读取字段（如 `info.bid`、`info.spread`）。
* **完整数据：** 每个 `SymbolParameters` 对象包含 112 个字段，包括价格、交易量、保证金、隔夜利息和时段时间等。
* **零值：** 某些字段不适用于相应交易品种时，其值可能为零。

---

## 🔗 使用示例

### 1) 获取单个交易品种的全部参数（推荐）

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 创建 Request for single symbol
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# 获取 EURUSD 的全部参数
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"交易品种：{info.name}")
    print(f"说明：{info.sym_description}")
    print(f"BID：{info.bid}")
    print(f"ASK：{info.ask}")
    print(f"Spread：{info.spread} 点")
    print(f"小数位数：{info.digits}")
    print(f"合约大小：{info.trade_contract_size}")
    print(f"Tick 值：{info.trade_tick_value}")
    print(f"最小交易量：{info.volume_min}")
    print(f"最大交易量：{info.volume_max}")
    print(f"交易量步长：{info.volume_step}")
    print(f"多头隔夜利息：{info.swap_long}")
    print(f"空头隔夜利息：{info.swap_short}")
```

### 2) 分页获取全部交易品种

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 创建 Request with pagination
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# 获取第一页
data = await account.symbol_params_many(request)

print(f"交易品种总数：{data.symbols_total}")
print(f"第 {data.page_number} 页获取了 {len(data.symbol_infos)} 个交易品种")
print(f"每页条目数: {data.items_per_page}")

# 显示前 10 个交易品种
for info in data.symbol_infos[:10]:
    print(f"{info.name}：Bid={info.bid}，Ask={info.ask}，Spread={info.spread}")
```

### 3) 遍历所有分页

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """使用分页获取全部交易品种"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # 创建 Request for current page
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # 获取当前页
        data = await account.symbol_params_many(request)

        # 将交易品种添加到列表
        all_symbols.extend(data.symbol_infos)

        print(f"第 {page_number} 页：已获取 {len(data.symbol_infos)} 个交易品种")

        # 检查是否已获取全部交易品种
        if len(all_symbols) >= data.symbols_total:
            break

        # 检查当前页是否为空
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"共获取 {len(all_symbols)} 个交易品种")
    return all_symbols

# 用法
symbols = await get_all_symbols(account)
```

### 4) 比较不同交易品种的 spread

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 获取全部交易品种
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# 按 spread 从低到高排序
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Spread 最低的交易品种：")
print(f"{'品种':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) 按指定条件查找可交易品种

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 获取全部交易品种
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# 按条件筛选
tradeable = []
for info in data.symbol_infos:
    # 检查交易品种是否符合交易条件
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

print(f"找到 {len(tradeable)} 个可交易品种：")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) 构建交易品种对比表

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 获取指定交易品种
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread：{info.spread} 点")
        print(f"  Tick 值：{info.trade_tick_value}")
        print(f"  合约大小：{info.trade_contract_size}")
        print(f"  最小/最大交易量：{info.volume_min} / {info.volume_max}")
        print(f"  多头/空头隔夜利息：{info.swap_long} / {info.swap_short}")
        print(f"  初始保证金：{info.margin_initial}")
```

### 7) 设置超时获取交易品种

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# 创建 Request
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# 设置截止时间
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

try:
    data = await account.symbol_params_many(
        request,
        deadline=deadline
    )

    if data.symbol_infos:
        info = data.symbol_infos[0]
        print(f"{info.name}：Bid={info.bid}，Ask={info.ask}")

except Exception as e:
    print(f"超时或发生错误：{e}")
```

### 8) 根据交易品种参数计算交易成本

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """计算 spread 成本和保证金需求"""

    # 获取交易品种参数
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"未找到交易品种 {symbol}")
        return

    info = data.symbol_infos[0]

    # 计算 spread 成本
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # 保证金要求
    margin_initial = info.margin_initial

    print(f"\n{symbol} 交易成本（交易量：{volume}）:")
    print(f"  Spread：{spread_points} 点")
    print(f"  Spread 成本：${spread_cost:.2f}")
    print(f"  初始保证金：${margin_initial:.2f}")
    print(f"  Tick 值：${tick_value:.2f}")
    print(f"  合约大小：{info.trade_contract_size}")
    print(f"  货币：{info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# 用法
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 另请参阅

* [symbol_info_double](./symbol_info_double.md) - 获取单个 double 属性
* [symbol_info_integer](./symbol_info_integer.md) - 获取单个 integer 属性
* [symbol_info_string](./symbol_info_string.md) - 获取单个 string 属性
* [symbol_info_tick](./symbol_info_tick.md) - 获取当前 tick 数据
* [symbol_name](./symbol_name.md) - 根据索引获取交易品种名称
