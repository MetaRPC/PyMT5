# ดึงพารามิเตอร์ของ Symbol แบบครบถ้วน

> **Request:** ดึงพารามิเตอร์ของ Symbol ทั้งหมดในครั้งเดียว (แนะนำเมื่อต้องการหลาย Property เพื่อให้ทำงานได้อย่างมีประสิทธิภาพ)

**ข้อมูล API:**

* **API ระดับ Low-level:** `MT5Account.symbol_params_many(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.AccountHelper`
* **ไฟล์ Proto:** `SymbolParamsMany` (ประกาศไว้ใน `mt5-term-api-account-helper.proto`)

### RPC

* **บริการ:** `mt5_term_api.AccountHelper`
* **เมธอด:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร** ใช้ดึงพารามิเตอร์ของ Symbol อย่างครบถ้วนด้วยการเรียกครั้งเดียว (มีมากกว่า 100 ฟิลด์ เช่น ราคา Spread margin Swap และปริมาณ)
* **ใช้ทำไม** เป็นวิธีที่มีประสิทธิภาพที่สุดเมื่อต้องการหลาย Property เพราะเรียกครั้งเดียวแทนการเรียก `symbol_info_*` หลายสิบครั้ง
* **ควรใช้เมื่อใด** ใช้เมื่อต้องการข้อมูล Symbol ทั้งหมด และใช้ `symbol_info_*` เมื่อต้องการ Property เฉพาะเพียงรายการเดียว

---

## 🎯 จุดประสงค์

ใช้ดึงข้อมูล Symbol อย่างมีประสิทธิภาพ เช่น:

* ดึงพารามิเตอร์ Symbol ทั้งหมดด้วยการเรียกเพียงครั้งเดียว
* ดึงข้อมูลของ Symbol ที่ระบุหรือ Symbol ทั้งหมด
* สร้างตารางเปรียบเทียบ Symbol อย่างครบถ้วน
* คำนวณต้นทุนการเทรดและ margin ได้อย่างมีประสิทธิภาพ
* กรองและเรียง Symbol ตามเกณฑ์ต่าง ๆ
* แบ่งดูรายการ Symbol จำนวนมากเป็นหน้า ๆ
* ลดการเรียก RPC ซ้ำหลายครั้งสำหรับ Symbol เดียวกัน

---

## 📚 บทแนะนำ

ดูคำอธิบายโดยละเอียดทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [symbol_params_many - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## รูปแบบเมธอด

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**ข้อความ Request:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**ข้อความ Reply:**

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

**โครงสร้าง SymbolParameters:**

ข้อความ `SymbolParameters` มี **116 ฟิลด์** แบ่งตามหมวดหมู่ดังนี้:

**1. ข้อมูลราคา (9 ฟิลด์)**

- `bid`, `ask`, `last` - ราคาปัจจุบัน
- `bid_high`, `bid_low` - ช่วงราคา Bid
- `ask_high`, `ask_low` - ช่วงราคา Ask
- `last_high`, `last_low` - ช่วงราคา Last

**2. ข้อมูลปริมาณ (10 ฟิลด์)**

- `volume`, `volume_high`, `volume_low` - ปริมาณเป็น lot
- `volume_real`, `volume_high_real`, `volume_low_real` - ปริมาณจริง
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - ข้อจำกัดด้านปริมาณ

**3. Spread และความละเอียดราคา (4 ฟิลด์)**

- `spread` - Spread ปัจจุบันในหน่วย point
- `spread_float` - แฟล็กแสดงว่า Spread เป็นแบบลอยตัว
- `digits` - จำนวนหลักทศนิยม
- `point` - มูลค่า point

**4. พารามิเตอร์สัญญาและการเทรด (10 ฟิลด์)**

- `trade_contract_size` - ขนาดสัญญา
- `trade_tick_size` - ขนาด tick
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - มูลค่า tick

- `trade_accrued_interest` - ดอกเบี้ยค้างรับ
- `trade_face_value` - มูลค่าที่ตราไว้
- `trade_liquidity_rate` - อัตราสภาพคล่อง
- `trade_stops_level`, `trade_freeze_level` - ระดับ Stop

**5. ข้อกำหนด Margin (4 ฟิลด์)**

- `margin_initial`, `margin_maintenance` - initial margin และ maintenance margin
- `margin_hedged` - margin สำหรับ position ที่ hedge
- `margin_hedged_use_leg` - ใช้ position ฝั่งหนึ่งคำนวณ margin สำหรับ hedge

**6. ข้อมูล Swap (11 ฟิลด์)**

- `swap_long`, `swap_short` - Swap ฝั่ง Long/Short
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - swap รายวัน
- `swap_mode` - โหมดคำนวณ Swap
- `swap_rollover_3days` - วันที่คิด Swap สามเท่า

**7. สถิติ Session (14 ฟิลด์)**

- `session_volume`, `session_turnover`, `session_interest` - ยอดรวมของ session
- `session_buy_orders_volume`, `session_sell_orders_volume` - ปริมาณคำสั่งซื้อและขาย
- `session_open`, `session_close`, `session_aw` - ราคาของ session
- `session_price_settlement` - ราคาชำระบัญชี
- `session_price_limit_min`, `session_price_limit_max` - ขีดจำกัดราคา
- `session_deals` - จำนวนดีล
- `session_buy_orders`, `session_sell_orders` - จำนวนคำสั่งซื้อและขาย

**8. ข้อมูล Options (3 ฟิลด์)**

- `option_strike` - ราคาใช้สิทธิ
- `option_mode` - โหมด Option
- `option_right` - สิทธิของ Option (call/put)

**9. Greeks และราคา (8 ฟิลด์)**

- `price_theoretical` - ราคาตามทฤษฎี
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - ค่า Greeks
- `price_sensitivity` - ความอ่อนไหวของราคา

**10. สถิติตลาด (2 ฟิลด์)**

- `price_change` - การเปลี่ยนแปลงราคา
- `price_volatility` - ความผันผวน

**11. Timestamp (8 ฟิลด์)**

- `time`, `time_msc` - เวลาอัปเดตล่าสุด (เขตเวลาของ server broker)
- `start_time` - เวลาเริ่มเทรด
- `expiration_time` - เวลาหมดอายุ
- `time_utc`, `time_msc_utc` - เวลาอัปเดตล่าสุดใน UTC
- `start_time_utc`, `expiration_time_utc` - เวลาเริ่มเทรดและเวลาหมดอายุใน UTC

**12. โหมดการเทรด (9 ฟิลด์)**

- `trade_calc_mode` - โหมดการคำนวณ
- `trade_mode` - โหมดการเทรด
- `trade_exe_mode` - โหมดดำเนินการคำสั่ง
- `expiration_mode` - โหมดหมดอายุของคำสั่ง
- `filling_mode` - โหมดจับคู่คำสั่ง
- `order_mode` - โหมดคำสั่ง
- `order_gtc_mode` - โหมด GTC
- `chart_mode` - โหมดกราฟ
- `ticks_book_depth` - ความลึกของสมุดคำสั่ง

**13. ตัวระบุและคำอธิบาย (11 ฟิลด์)**

- `name` - ชื่อ Symbol
- `sym_description` - คำอธิบาย Symbol (ชื่อฟิลด์คือ `sym_description` ไม่ใช่ `description`)
- `path` - ตำแหน่ง Symbol
- `currency_base`, `currency_profit`, `currency_margin` - สกุลเงิน
- `isin` - รหัส ISIN
- `basis` - สินทรัพย์อ้างอิง
- `category` - หมวดหมู่
- `page` - หน้าเว็บ
- `formula` - สูตร

**14. การจัดหมวดหมู่ (6 ฟิลด์)**

- `sector`, `sector_name` - ภาคธุรกิจ
- `industry`, `industry_name` - อุตสาหกรรม
- `country` - ประเทศ
- `bank` - ธนาคาร

**15. การแสดงผลและสถานะ (6 ฟิลด์)**

- `exist` - มี Symbol อยู่
- `select` - เลือก Symbol แล้ว
- `visible` - Symbol แสดงอยู่
- `subscription_delay` - ความล่าช้าของการสมัครรับข้อมูล
- `background_color` - สีพื้นหลัง
- `custom` - ข้อมูลที่กำหนดเอง

**16. ตลาดหลักทรัพย์ (1 ฟิลด์)**

- `exchange` - ชื่อตลาดหลักทรัพย์

**รวม 116 ฟิลด์** ให้ข้อมูล Symbol อย่างครบถ้วนด้วยการเรียกเพียงครั้งเดียว

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์     | ประเภท                                              | คำอธิบาย                                                     |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (required)              | ออบเจ็กต์ Request ที่มีพารามิเตอร์สำหรับกรองและแบ่งหน้า        |
| `deadline`    | `datetime` (optional)                             | กำหนดเวลาสิ้นสุดของการเรียก gRPC (วันเวลา UTC)                  |
| `cancellation_event` | `asyncio.Event` (optional)                 | Event สำหรับยกเลิกการทำงาน                                     |

### ฟิลด์ของ Request:

| ฟิลด์           | ประเภท                                | คำอธิบาย                                      |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (optional)                 | กรองตามชื่อ Symbol (ไม่ระบุหรือเว้นว่าง = ทุก Symbol) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (optional) | ลำดับการเรียงผลลัพธ์                  |
| `page_number`   | `int32` (optional)                  | หมายเลขหน้า (เริ่มจาก 0 ค่าเริ่มต้นคือ 0)       |
| `items_per_page`| `int32` (optional)                  | จำนวนรายการต่อหน้า (0 หรือไม่ระบุ = ทั้งหมด)     |

---

## ⬆️ ข้อมูลขาออก

| ฟิลด์          | ประเภท                        | ชนิดข้อมูล Python         | คำอธิบาย                              |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | รายการออบเจ็กต์พารามิเตอร์ของ Symbol        |
| `symbols_total`| `int32`                     | `int`                    | จำนวน Symbol ทั้งหมด                     |
| `page_number`  | `int32` (optional)          | `int`                    | หมายเลขหน้าปัจจุบัน                     |
| `items_per_page`| `int32` (optional)         | `int`                    | จำนวนรายการต่อหน้า                      |

**ค่าที่ส่งกลับ:** เมธอดจะส่งคืน `SymbolParamsManyData` ออบเจ็กต์ที่มีรายการพารามิเตอร์ Symbol และข้อมูลการแบ่งหน้า

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

> **หมายเหตุ:** เรียกใช้ enum จากโมดูล `mt5_term_api_account_helper_pb2` เมธอดนี้ใช้ **14 enum** รวม **231 constant**.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (พารามิเตอร์ Request)

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | เรียงชื่อ Symbol จากน้อยไปมาก (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | เรียงชื่อ Symbol จากมากไปน้อย (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | เรียง MQL index จากน้อยไปมาก |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | เรียง MQL index จากมากไปน้อย |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (สำหรับฟิลด์ `chart_mode`)

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | แท่งกราฟอ้างอิงราคา Bid |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | แท่งกราฟอ้างอิงราคา Last |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (สำหรับฟิลด์ `filling_mode`)

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill — ต้องจับคู่ครบทั้งหมด มิฉะนั้นยกเลิก |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel — จับคู่ปริมาณที่มีได้ทันที |
| `BMT5_ORDER_FILLING_RETURN` | 2 | โหมดดำเนินการแบบ Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel — วางคำสั่งในสมุดคำสั่งหรือยกเลิก |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (สำหรับฟิลด์ `industry`)

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | ไม่ระบุ |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | ปัจจัยการผลิตทางการเกษตร |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | อะลูมิเนียม |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | วัสดุก่อสร้าง |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | เคมีภัณฑ์ |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | ถ่านหินโค้ก |
| `BMT5_INDUSTRY_COPPER` | 6 | ทองแดง |
| `BMT5_INDUSTRY_GOLD` | 7 | ทองคำ |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | ไม้แปรรูปและผลิตภัณฑ์ไม้ |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | โลหะอุตสาหกรรม |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | โลหะมีค่า |
| `BMT5_INDUSTRY_PAPER` | 11 | กระดาษ |
| `BMT5_INDUSTRY_SILVER` | 12 | เงิน |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | เคมีภัณฑ์เฉพาะทาง |
| `BMT5_INDUSTRY_STEEL` | 14 | เหล็กกล้า |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | โฆษณา |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | กิจการกระจายเสียงและโทรทัศน์ |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | เกมและมัลติมีเดีย |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | สื่อบันเทิง |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | เนื้อหาบนอินเทอร์เน็ต |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | สำนักพิมพ์และสิ่งพิมพ์ |
| `BMT5_INDUSTRY_TELECOM` | 21 | โทรคมนาคม |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | การผลิตเครื่องแต่งกาย |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | ค้าปลีกเครื่องแต่งกาย |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | ผู้ผลิตรถยนต์ |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | ชิ้นส่วนรถยนต์ |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | ตัวแทนจำหน่ายรถยนต์ |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | ห้างสรรพสินค้า |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | รองเท้าและเครื่องประดับ |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | เครื่องตกแต่งบ้าน |
| `BMT5_INDUSTRY_GAMBLING` | 30 | การพนัน |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | ค้าปลีกสินค้าเพื่อการปรับปรุงบ้าน |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | ค้าปลีกทางอินเทอร์เน็ต |
| `BMT5_INDUSTRY_LEISURE` | 33 | นันทนาการ |
| `BMT5_INDUSTRY_LODGING` | 34 | ที่พัก |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | สินค้าหรูหรา |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | บรรจุภัณฑ์และภาชนะ |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | บริการส่วนบุคคล |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | ยานพาหนะเพื่อการพักผ่อน |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | การก่อสร้างที่อยู่อาศัย |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | รีสอร์ตและคาสิโน |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | ร้านอาหาร |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | ค้าปลีกสินค้าเฉพาะทาง |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | การผลิตสิ่งทอ |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | บริการท่องเที่ยว |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | เครื่องดื่ม — ผู้ผลิตเบียร์ |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | เครื่องดื่มไม่มีแอลกอฮอล์ |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | เครื่องดื่ม — ผู้ผลิตไวน์ |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | ผู้ผลิตขนมหวาน |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | ร้านค้าราคาประหยัด |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | การศึกษาและฝึกอบรม |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | ผลิตภัณฑ์จากฟาร์ม |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | การจัดจำหน่ายอาหาร |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | ร้านขายของชำ |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | สินค้าในครัวเรือน |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | อาหารบรรจุหีบห่อ |
| `BMT5_INDUSTRY_TOBACCO` | 56 | ยาสูบ |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | การขุดเจาะน้ำมันและก๊าซ |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | การสำรวจและผลิตน้ำมันและก๊าซ |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | อุปกรณ์สำหรับอุตสาหกรรมน้ำมันและก๊าซ |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | ธุรกิจน้ำมันและก๊าซครบวงจร |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | ธุรกิจขนส่งและจัดเก็บน้ำมันและก๊าซ |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | การกลั่นน้ำมันและก๊าซ |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | ถ่านหินให้ความร้อน |
| `BMT5_INDUSTRY_URANIUM` | 64 | ยูเรเนียม |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | กองทุน ETF |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | การบริหารสินทรัพย์ |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | ธนาคารครบวงจร |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | ธนาคารระดับภูมิภาค |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | ตลาดทุน |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | กองทุนปิด — ตราสารหนี้ |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | กองทุนปิด — ตราสารทุน |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | กองทุนปิด — สินทรัพย์ต่างประเทศ |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | บริการสินเชื่อ |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | กลุ่มธุรกิจการเงิน |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | ข้อมูลการเงินและตลาดหลักทรัพย์ |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | นายหน้าประกันภัย |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | ประกันภัยครบวงจร |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | ประกันชีวิต |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | ประกันภัยทรัพย์สินและอุบัติเหตุ |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | ประกันภัยต่อ |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | ประกันภัยเฉพาะทาง |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | สินเชื่อที่อยู่อาศัย |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | บริษัทจัดตั้งขึ้นเพื่อควบรวมกิจการ |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | เทคโนโลยีชีวภาพ |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | การตรวจวินิจฉัยและวิจัย |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | ผู้ผลิตยาทั่วไป |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | ผู้ผลิตยาเฉพาะทาง |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | แผนบริการสุขภาพ |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | บริการข้อมูลด้านสุขภาพ |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | สถานพยาบาล |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | อุปกรณ์การแพทย์ |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | การจัดจำหน่ายเวชภัณฑ์ |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | เครื่องมือและเวชภัณฑ์ |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | ร้านค้าปลีกยาและเวชภัณฑ์ |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | อากาศยานและกลาโหม |
| `BMT5_INDUSTRY_AIRLINES` | 96 | สายการบิน |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | สนามบินและบริการทางอากาศ |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | ผลิตภัณฑ์และอุปกรณ์ก่อสร้าง |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | อุปกรณ์และวัสดุสำนักงาน |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | กลุ่มบริษัทหลากหลายธุรกิจ |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | บริการที่ปรึกษา |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | อุปกรณ์และชิ้นส่วนไฟฟ้า |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | วิศวกรรมและก่อสร้าง |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | เครื่องจักรกลการเกษตรและเครื่องจักรหนัก |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | การจัดจำหน่ายสินค้าอุตสาหกรรม |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | การดำเนินงานโครงสร้างพื้นฐาน |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | บริการขนส่งสินค้าและโลจิสติกส์ |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | การขนส่งทางทะเล |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | การแปรรูปโลหะ |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | การควบคุมมลพิษและบำบัด |
| `BMT5_INDUSTRY_RAILROADS` | 111 | กิจการรถไฟ |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | บริการเช่าและลีสซิ่ง |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | บริการรักษาความปลอดภัยและคุ้มครอง |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | บริการธุรกิจเฉพาะทาง |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | เครื่องจักรอุตสาหกรรมเฉพาะทาง |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | บริการจัดหาบุคลากรและการจ้างงาน |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | เครื่องมือและอุปกรณ์เสริม |
| `BMT5_INDUSTRY_TRUCKING` | 118 | การขนส่งทางรถบรรทุก |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | การจัดการของเสีย |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | อสังหาริมทรัพย์ — พัฒนาโครงการ |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | อสังหาริมทรัพย์ — หลากหลายประเภท |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | บริการด้านอสังหาริมทรัพย์ |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT — หลากหลายประเภท |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT — สถานพยาบาล |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT — โรงแรมและโมเทล |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT — อุตสาหกรรม |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT — สินเชื่อที่อยู่อาศัย |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT — สำนักงาน |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT — ที่อยู่อาศัย |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT — ค้าปลีก |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT — เฉพาะทาง |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | อุปกรณ์สื่อสาร |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | ฮาร์ดแวร์คอมพิวเตอร์ |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | เครื่องใช้ไฟฟ้าและอุปกรณ์อิเล็กทรอนิกส์สำหรับผู้บริโภค |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | ชิ้นส่วนอิเล็กทรอนิกส์ |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | การจัดจำหน่ายอุปกรณ์อิเล็กทรอนิกส์และคอมพิวเตอร์ |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | บริการเทคโนโลยีสารสนเทศ |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | เครื่องมือวิทยาศาสตร์และเทคนิค |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | อุปกรณ์และวัสดุเซมิคอนดักเตอร์ |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | เซมิคอนดักเตอร์ |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | ซอฟต์แวร์ — แอปพลิเคชัน |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | ซอฟต์แวร์ — โครงสร้างพื้นฐาน |
| `BMT5_INDUSTRY_SOLAR` | 143 | พลังงานแสงอาทิตย์ |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | สาธารณูปโภค — หลากหลายประเภท |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | สาธารณูปโภค — ผู้ผลิตไฟฟ้าอิสระ |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | สาธารณูปโภค — พลังงานหมุนเวียน |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | สาธารณูปโภค — ไฟฟ้าที่อยู่ภายใต้การกำกับดูแล |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | สาธารณูปโภค — ก๊าซที่อยู่ภายใต้การกำกับดูแล |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | สาธารณูปโภค — น้ำที่อยู่ภายใต้การกำกับดูแล |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | รายการแรกของกลุ่มสาธารณูปโภค (ตัวบอกช่วง) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | รายการสุดท้ายของกลุ่มสาธารณูปโภค (ตัวบอกช่วง) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (สำหรับฟิลด์ `option_mode`)

**Constant ใน Python:**

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Option แบบยุโรป — ใช้สิทธิได้เมื่อถึงวันหมดอายุเท่านั้น |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Option แบบอเมริกัน — ใช้สิทธิได้ทุกเวลา |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (สำหรับฟิลด์ `option_right`)

**Constant ใน Python:**

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Call option — สิทธิในการซื้อ |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Put option — สิทธิในการขาย |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (สำหรับฟิลด์ `order_gtc_mode`)

**Constant ใน Python:**

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | อนุญาตคำสั่งที่มีผลจนกว่าจะถูกยกเลิก |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | อนุญาตเฉพาะคำสั่งรายวัน |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | คำสั่งรายวัน ยกเว้นคำสั่ง Stop |

### `BMT5_ENUM_ORDER_TYPE` (สำหรับฟิลด์ `order_mode`)

**Constant ใน Python:**

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | คำสั่งซื้อแบบ Market |
| `BMT5_ORDER_TYPE_SELL` | 1 | คำสั่งขายแบบ Market |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | pending order แบบ Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | pending order แบบ Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | pending order แบบ Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | pending order แบบ Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | pending order แบบ Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | pending order แบบ Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | คำสั่ง Close By |

### `BMT5_ENUM_SYMBOL_SECTOR` (สำหรับฟิลด์ `sector`)

**Constant ใน Python:**

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | ไม่ระบุภาคธุรกิจ |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | วัสดุพื้นฐาน |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | บริการสื่อสาร |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | สินค้าอุปโภคบริโภคที่อ่อนไหวต่อวัฏจักรเศรษฐกิจ |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | สินค้าอุปโภคบริโภคที่จำเป็น |
| `BMT5_SECTOR_CURRENCY` | 5 | สกุลเงิน |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | คริปโทเคอร์เรนซี |
| `BMT5_SECTOR_ENERGY` | 7 | พลังงาน |
| `BMT5_SECTOR_FINANCIAL` | 8 | การเงิน |
| `BMT5_SECTOR_HEALTHCARE` | 9 | การดูแลสุขภาพ |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | อุตสาหกรรม |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | อสังหาริมทรัพย์ |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | เทคโนโลยี |
| `BMT5_SECTOR_UTILITIES` | 13 | สาธารณูปโภค |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (สำหรับฟิลด์ `swap_mode`)

**Constant ใน Python:**

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | ไม่มี Swap |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Swap คิดเป็น point |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Swap คิดเป็นสกุลเงินหลักของ Symbol |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Swap คิดเป็นสกุลเงินของ margin |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Swap คิดเป็นสกุลเงินฝาก |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Swap คิดเป็นสกุลเงินกำไร |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | ดอกเบี้ยรายปีจากราคาปัจจุบัน |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | ดอกเบี้ยรายปีจากราคาเปิด |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | เปิดใหม่โดยอ้างอิงราคาปัจจุบัน |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | เปิดใหม่โดยอ้างอิงราคา Bid |

### `BMT5_ENUM_DAY_OF_WEEK` (สำหรับฟิลด์ `swap_rollover_3days`)

**Constant ใน Python:**

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | วันอาทิตย์ |
| `BMT5_MONDAY` | 1 | วันจันทร์ |
| `BMT5_TUESDAY` | 2 | วันอังคาร |
| `BMT5_WEDNESDAY` | 3 | วันพุธ |
| `BMT5_THURSDAY` | 4 | วันพฤหัสบดี |
| `BMT5_FRIDAY` | 5 | วันศุกร์ |
| `BMT5_SATURDAY` | 6 | วันเสาร์ |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (สำหรับฟิลด์ `trade_calc_mode`)

**Constant ใน Python:**

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | โหมด Forex |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex แบบไม่มี Leverage |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | ฟิวเจอร์ส |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | ดัชนี CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD แบบมี Leverage |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | หุ้นในตลาดหลักทรัพย์ |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Futures ในตลาดหลักทรัพย์ |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | Futures ในตลาด FORTS |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | พันธบัตรในตลาดหลักทรัพย์ |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | หุ้น MOEX |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | พันธบัตร MOEX |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | หลักประกันสำหรับบริการ |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (สำหรับฟิลด์ `trade_exe_mode`)

**Constant ใน Python:**

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | ดำเนินการตาม Request |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | ดำเนินการทันที |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | ดำเนินการแบบ Market |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | ดำเนินการผ่านตลาดหลักทรัพย์ |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (สำหรับฟิลด์ `trade_mode`)

**Constant ใน Python:**

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | ปิดการเทรด |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | อนุญาตเฉพาะ Long |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | อนุญาตเฉพาะ Short |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | อนุญาตเฉพาะการปิด position |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | โหมดเทรดเต็มรูปแบบ |

---

## 🧩 หมายเหตุและเคล็ดลับ

* **การเชื่อมต่อใหม่อัตโนมัติ:** มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว โดยเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` ให้อัตโนมัติ
* **Timeout เริ่มต้น:** หาก `deadline` เป็น `None` เมธอดจะรอไปเรื่อย ๆ หรือจนกว่า server จะหมดเวลา
* **เมธอดที่แนะนำ:** เป็นวิธีดึงข้อมูล Symbol ที่มีประสิทธิภาพสูงสุด โดยการเรียกครั้งเดียวจะส่งกลับมากกว่า 100 ฟิลด์
* **ประสิทธิภาพ:** การดึงพารามิเตอร์ทั้งหมดครั้งเดียวเร็วกว่าการเรียก `symbol_info_*` หลายครั้งอย่างชัดเจน
* **สร้าง Request:** สร้างออบเจ็กต์ `SymbolParamsManyRequest` แล้วกำหนดฟิลด์ที่ต้องการ
* **ดึง Symbol เดียว:** ระบุ `symbol_name` ใน Request เพื่อดึงข้อมูล Symbol นั้น
* **ดึงทุก Symbol:** เว้น `symbol_name` ว่างไว้เพื่อดึงข้อมูลทั้งหมด
* **แบ่งหน้า:** ใช้ `page_number` และ `items_per_page` กับรายการ Symbol จำนวนมากเพื่อควบคุมขนาด payload
* **ลำดับการเรียง:** ใช้ `sort_type` เพื่อกำหนดการเรียงผลลัพธ์ตามตัวอักษรหรือตาม MQL index
* **การอ่านฟิลด์:** อ่านฟิลด์ได้โดยตรงจากออบเจ็กต์ `SymbolParameters` เช่น `info.bid` และ `info.spread`
* **ข้อมูลครบถ้วน:** `SymbolParameters` แต่ละรายการมี 112 ฟิลด์ เช่น ราคา ปริมาณ margin Swap และเวลา session
* **ค่าเป็นศูนย์:** ฟิลด์บางรายการอาจเป็นศูนย์ หากไม่เกี่ยวข้องกับประเภท Symbol นั้น

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดึงพารามิเตอร์ทั้งหมดของ Symbol เดียว (แนะนำ)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# สร้าง Request สำหรับ Symbol เดียว
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# ดึงพารามิเตอร์ทั้งหมดของ EURUSD
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Symbol: {info.name}")
    print(f"คำอธิบาย: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"จำนวนหลักทศนิยม: {info.digits}")
    print(f"ขนาดสัญญา: {info.trade_contract_size}")
    print(f"มูลค่า tick: {info.trade_tick_value}")
    print(f"ปริมาณขั้นต่ำ: {info.volume_min}")
    print(f"ปริมาณสูงสุด: {info.volume_max}")
    print(f"ขั้นปริมาณ: {info.volume_step}")
    print(f"Swap ฝั่ง Long: {info.swap_long}")
    print(f"Swap ฝั่ง Short: {info.swap_short}")
```

### 2) ดึง Symbol ทั้งหมดโดยแบ่งหน้า

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# สร้าง Request ที่แบ่งหน้า
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# ดึงหน้าแรก
data = await account.symbol_params_many(request)

print(f"จำนวน Symbol ทั้งหมด: {data.symbols_total}")
print(f"ดึงได้ {len(data.symbol_infos)} Symbol ในหน้า {data.page_number}")
print(f"จำนวนรายการต่อหน้า: {data.items_per_page}")

# แสดง Symbol 10 รายการแรก
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) วนดูทุกหน้า

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """ดึง Symbol ทั้งหมดโดยแบ่งหน้า"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # สร้าง Request สำหรับหน้าปัจจุบัน
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # ดึงข้อมูลหน้า
        data = await account.symbol_params_many(request)

        # เพิ่ม Symbol ลงในรายการ
        all_symbols.extend(data.symbol_infos)

        print(f"หน้า {page_number}: ดึงข้อมูลแล้ว {len(data.symbol_infos)} Symbol")

        # ตรวจสอบว่าดึง Symbol ครบแล้วหรือไม่
        if len(all_symbols) >= data.symbols_total:
            break

        # ตรวจสอบว่าหน้านี้ไม่มีรายการหรือไม่
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"ดึง Symbol ทั้งหมดได้ {len(all_symbols)} รายการ")
    return all_symbols

# วิธีใช้
symbols = await get_all_symbols(account)
```

### 4) เปรียบเทียบ Spread ของหลาย Symbol

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ดึง Symbol ทั้งหมด
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# เรียงตาม Spread จากน้อยไปมาก
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Symbol ที่มี Spread ต่ำสุด:")
print(f"{'Symbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) ค้นหา Symbol ที่เทรดได้ตามเกณฑ์ที่กำหนด

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ดึง Symbol ทั้งหมด
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# กรองตามเงื่อนไข
tradeable = []
for info in data.symbol_infos:
    # ตรวจสอบว่า Symbol เป็นไปตามเกณฑ์การเทรดหรือไม่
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

print(f"พบ Symbol ที่เทรดได้ {len(tradeable)} รายการ:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) สร้างตารางเปรียบเทียบ Symbol

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ดึงข้อมูล Symbol ที่ระบุ
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  มูลค่า tick: {info.trade_tick_value}")
        print(f"  ขนาดสัญญา: {info.trade_contract_size}")
        print(f"  Min/ปริมาณสูงสุด: {info.volume_min} / {info.volume_max}")
        print(f"  Swap ฝั่ง Long/Short: {info.swap_long} / {info.swap_short}")
        print(f"  Margin เริ่มต้น: {info.margin_initial}")
```

### 7) ดึงข้อมูล Symbol พร้อมกำหนด timeout

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# สร้าง Request
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# กำหนด deadline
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
    print(f"หมดเวลา หรือเกิด error: {e}")
```

### 8) คำนวณต้นทุนการเทรดจากพารามิเตอร์ Symbol

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """คำนวณต้นทุน Spread และ margin ที่ต้องใช้"""

    # ดึงพารามิเตอร์ของ Symbol
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"ไม่พบ Symbol {symbol}")
        return

    info = data.symbol_infos[0]

    # คำนวณต้นทุน Spread
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # ข้อกำหนด margin
    margin_initial = info.margin_initial

    print(f"\n{symbol} ต้นทุนการเทรด (ปริมาณ: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  ต้นทุน Spread: ${spread_cost:.2f}")
    print(f"  Margin เริ่มต้น: ${margin_initial:.2f}")
    print(f"  มูลค่า tick: ${tick_value:.2f}")
    print(f"  ขนาดสัญญา: {info.trade_contract_size}")
    print(f"  สกุลเงิน: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# วิธีใช้
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 ดูเพิ่มเติม

* [symbol_info_double](./symbol_info_double.md) - ดู property ชนิด double รายการเดียว
* [symbol_info_integer](./symbol_info_integer.md) - ดู property ชนิด integer รายการเดียว
* [symbol_info_string](./symbol_info_string.md) - ดู property ชนิด string รายการเดียว
* [symbol_info_tick](./symbol_info_tick.md) - ดูข้อมูล tick ปัจจุบัน
* [symbol_name](./symbol_name.md) - ดูชื่อ Symbol ตาม index
