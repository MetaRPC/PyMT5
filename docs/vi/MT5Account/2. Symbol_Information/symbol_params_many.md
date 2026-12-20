# Lấy toàn bộ tham số của mã giao dịch

> **Yêu cầu:** lấy tất cả tham số của mã giao dịch trong một lần gọi (ĐƯỢC KHUYẾN NGHỊ để truy xuất nhiều thuộc tính hiệu quả).

**Thông tin API:**

* **API cấp thấp:** `MT5Account.symbol_params_many(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.AccountHelper`
* **Định nghĩa proto:** `SymbolParamsMany` (được định nghĩa trong `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **phương thức:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Client cấp thấp (được tạo tự động):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Lấy toàn bộ tham số mã giao dịch trong một lần gọi (hơn 100 trường: giá, spread, ký quỹ, swap, khối lượng).
* **Dùng để làm gì.** Đây là cách hiệu quả nhất để lấy nhiều thuộc tính mã giao dịch — chỉ một lần gọi thay vì hàng chục lần gọi `symbol_info_*`.
* **Khi nào nên dùng.** Dùng phương thức này để lấy thông tin mã giao dịch đầy đủ. Chỉ dùng `symbol_info_*` khi cần một thuộc tính cụ thể.

---

## 🎯 Mục đích

Dùng phương thức này để truy xuất dữ liệu mã giao dịch hiệu quả:

* Lấy tất cả tham số mã giao dịch chỉ trong một lần gọi
* Lấy dữ liệu của một mã giao dịch cụ thể hoặc tất cả mã giao dịch
* Tạo bảng so sánh mã giao dịch toàn diện
* Tính chi phí giao dịch và ký quỹ hiệu quả
* Lọc và sắp xếp mã giao dịch theo nhiều tiêu chí
* Phân trang danh sách mã giao dịch lớn
* Tránh gọi RPC nhiều lần cho cùng một mã giao dịch

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng cùng các ví dụ, hãy xem:
**-> [symbol_params_many - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Chữ ký phương thức

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Thông điệp request:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Thông điệp reply:**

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

**Cấu trúc SymbolParameters:**

Thông điệp `SymbolParameters` gồm **116 trường**, được chia theo nhóm:

**1. Dữ liệu giá (9 trường)**

- `bid`, `ask`, `last` - Giá hiện tại
- `bid_high`, `bid_low` - Khoảng giá Bid
- `ask_high`, `ask_low` - Khoảng giá Ask
- `last_high`, `last_low` - Khoảng giá Last

**2. Dữ liệu khối lượng (10 trường)**

- `volume`, `volume_high`, `volume_low` - khối lượng tính bằng lot
- `volume_real`, `volume_high_real`, `volume_low_real` - khối lượng thực
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - Giới hạn khối lượng

**3. Spread và độ chính xác (4 trường)**

- `spread` - Spread hiện tại tính theo point
- `spread_float` - Cờ spread thả nổi
- `digits` - Số chữ số thập phân
- `point` - Giá trị point

**4. Thông số hợp đồng và giao dịch (10 trường)**

- `trade_contract_size` - Kích thước hợp đồng
- `trade_tick_size` - Kích thước tick
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - Giá trị tick

- `trade_accrued_interest` - Tiền lãi đã tích lũy
- `trade_face_value` - Mệnh giá
- `trade_liquidity_rate` - Tỷ lệ thanh khoản
- `trade_stops_level`, `trade_freeze_level` - Mức stop

**5. Yêu cầu ký quỹ (4 trường)**

- `margin_initial`, `margin_maintenance` - Ký quỹ ban đầu và ký quỹ duy trì
- `margin_hedged` - ký quỹ cho vị thế phòng hộ
- `margin_hedged_use_leg` - Dùng vế để tính ký quỹ phòng hộ

**6. Dữ liệu swap (11 trường)**

- `swap_long`, `swap_short` - Swap cho Long/Short
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - Swap theo từng ngày
- `swap_mode` - Chế độ tính swap
- `swap_rollover_3days` - Ngày tính swap gấp ba

**7. Thống kê phiên (14 trường)**

- `session_volume`, `session_turnover`, `session_interest` - Tổng số liệu phiên
- `session_buy_orders_volume`, `session_sell_orders_volume` - khối lượng lệnh
- `session_open`, `session_close`, `session_aw` - Giá trong phiên
- `session_price_settlement` - Giá thanh toán
- `session_price_limit_min`, `session_price_limit_max` - Giới hạn giá
- `session_deals` - Số giao dịch
- `session_buy_orders`, `session_sell_orders` - Số lượng lệnh

**8. Dữ liệu quyền chọn (3 trường)**

- `option_strike` - Giá thực hiện
- `option_mode` - Chế độ quyền chọn
- `option_right` - Quyền chọn (call/put)

**9. Greeks và định giá (8 trường)**

- `price_theoretical` - Giá lý thuyết
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Các chỉ số Greeks
- `price_sensitivity` - Độ nhạy giá

**10. Thống kê thị trường (2 trường)**

- `price_change` - Mức thay đổi giá
- `price_volatility` - Độ biến động

**11. Timestamp (8 trường)**

- `time`, `time_msc` - Thời điểm cập nhật gần nhất (múi giờ máy chủ của nhà môi giới)
- `start_time` - Thời điểm bắt đầu giao dịch
- `expiration_time` - Thời điểm hết hạn
- `time_utc`, `time_msc_utc` - Thời điểm cập nhật gần nhất theo UTC
- `start_time_utc`, `expiration_time_utc` - Thời điểm bắt đầu giao dịch/hết hạn theo UTC

**12. Chế độ giao dịch (9 trường)**

- `trade_calc_mode` - Chế độ tính toán
- `trade_mode` - Chế độ giao dịch
- `trade_exe_mode` - Chế độ khớp lệnh
- `expiration_mode` - Chế độ hết hạn lệnh
- `filling_mode` - Chế độ filling lệnh
- `order_mode` - Chế độ lệnh
- `order_gtc_mode` - Chế độ GTC
- `chart_mode` - Chế độ biểu đồ
- `ticks_book_depth` - Độ sâu DOM

**13. Mã định danh và mô tả (11 trường)**

- `name` - Tên mã giao dịch
- `sym_description` - Mô tả mã giao dịch (lưu ý: tên trường là `sym_description`, không phải `description`)
- `path` - Đường dẫn mã giao dịch
- `currency_base`, `currency_profit`, `currency_margin` - Các loại tiền tệ
- `isin` - Mã ISIN
- `basis` - Cơ sở
- `category` - Danh mục
- `page` - Trang
- `formula` - Công thức

**14. Phân loại (6 trường)**

- `sector`, `sector_name` - Lĩnh vực
- `industry`, `industry_name` - Ngành
- `country` - Quốc gia
- `bank` - Ngân hàng

**15. Hiển thị và trạng thái (6 trường)**

- `exist` - mã giao dịch tồn tại
- `select` - mã giao dịch đã chọn
- `visible` - mã giao dịch hiển thị
- `subscription_delay` - Độ trễ subscription
- `background_color` - Màu nền
- `custom` - Dữ liệu tùy chỉnh

**16. Sàn giao dịch (1 trường)**

- `exchange` - Tên sàn giao dịch

**Tổng cộng: 116 trường** cung cấp thông tin mã giao dịch toàn diện chỉ trong một lần gọi hiệu quả.

---

## 🔽 Đầu vào

| Tham số | Kiểu | Mô tả |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request` | `SymbolParamsManyRequest` (required) | Đối tượng request gồm các tham số lọc/phân trang |
| `deadline` | `datetime` (optional) | Thời hạn của lệnh gọi gRPC (datetime theo UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event dùng để hủy thao tác |

### Các trường của request:

| Trường | Kiểu | Mô tả |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name` | `string` (optional) | Lọc theo tên mã giao dịch (bỏ qua hoặc để trống = tất cả mã giao dịch) |
| `sort_type` | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (optional) | Thứ tự sắp xếp kết quả |
| `page_number` | `int32` (optional) | Số trang để phân trang (bắt đầu từ 0, mặc định 0) |
| `items_per_page` | `int32` (optional) | Số mục mỗi trang (0 hoặc bỏ qua = lấy tất cả) |

---

## ⬆️ Đầu ra

| Trường | Kiểu | Kiểu Python | Mô tả |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | Danh sách đối tượng tham số mã giao dịch |
| `symbols_total` | `int32` | `int` | Tổng số mã giao dịch |
| `page_number` | `int32` (optional) | `int` | Số trang hiện tại |
| `items_per_page` | `int32` (optional) | `int` | Số mục mỗi trang |

**Giá trị trả về:** phương thức trả về đối tượng `SymbolParamsManyData` gồm danh sách tham số mã giao dịch và thông tin phân trang.

---

## 🧱 Các enum liên quan (từ proto)

> **Lưu ý:** Có thể truy cập tất cả enum từ module `mt5_term_api_account_helper_pb2`. phương thức này dùng **14 enum** với tổng cộng **231 constant**.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (tham số request)

| Constant | Giá trị | Mô tả |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | Tên mã giao dịch tăng dần (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | Tên mã giao dịch giảm dần (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | chỉ số MQL tăng dần |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | chỉ số MQL giảm dần |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (cho trường `chart_mode`)

| Constant | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Nến dựa trên giá Bid |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Nến dựa trên giá Last |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (cho trường `filling_mode`)

| Constant | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - khớp toàn bộ hoặc hủy |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - khớp phần khối lượng khả dụng |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Chế độ khớp lệnh Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - đưa lệnh vào sổ lệnh |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (cho trường `industry`)

| Constant | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | Chưa xác định |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | Đầu vào nông nghiệp |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | Nhôm |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | Vật liệu xây dựng |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | Hóa chất |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | Than luyện cốc |
| `BMT5_INDUSTRY_COPPER` | 6 | Đồng |
| `BMT5_INDUSTRY_GOLD` | 7 | Vàng |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | Gỗ xẻ và gỗ nguyên liệu |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | Kim loại công nghiệp |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | Kim loại quý |
| `BMT5_INDUSTRY_PAPER` | 11 | Giấy |
| `BMT5_INDUSTRY_SILVER` | 12 | Bạc |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Specialty Hóa chất |
| `BMT5_INDUSTRY_STEEL` | 14 | Thép |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | Quảng cáo |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | Phát thanh và truyền hình |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | Trò chơi và đa phương tiện |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | Giải trí |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | Nội dung Internet |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | Xuất bản |
| `BMT5_INDUSTRY_TELECOM` | 21 | Viễn thông |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | Sản xuất trang phục |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | Bán lẻ trang phục |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | Nhà sản xuất ô tô |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | Phụ tùng ô tô |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | Đại lý ô tô |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | Cửa hàng bách hóa |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | Giày dép và phụ kiện |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | Đồ nội thất |
| `BMT5_INDUSTRY_GAMBLING` | 30 | Cờ bạc |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | Bán lẻ vật liệu và thiết bị cải thiện nhà cửa |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | Bán lẻ qua Internet |
| `BMT5_INDUSTRY_LEISURE` | 33 | Giải trí và thư giãn |
| `BMT5_INDUSTRY_LODGING` | 34 | Dịch vụ lưu trú |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | Hàng xa xỉ |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | Bao bì và container |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | Dịch vụ cá nhân |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | Phương tiện giải trí |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | Xây dựng nhà ở |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | Khu nghỉ dưỡng và casino |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | Nhà hàng |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | Bán lẻ chuyên ngành |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | Sản xuất hàng dệt may |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | Dịch vụ du lịch |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | Đồ uống - bia |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | Đồ uống không cồn |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | Đồ uống - rượu vang |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | Bánh kẹo |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | Cửa hàng giảm giá |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | Giáo dục và đào tạo |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | Nông sản |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | Phân phối thực phẩm |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | Cửa hàng tạp hóa |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | Sản phẩm gia dụng |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | Thực phẩm đóng gói |
| `BMT5_INDUSTRY_TOBACCO` | 56 | Thuốc lá |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | Khoan dầu khí |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | Thăm dò và khai thác dầu khí |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | Thiết bị dầu khí |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | Dầu khí tích hợp |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | Vận chuyển và lưu trữ dầu khí |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | Lọc dầu khí |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | Than nhiệt |
| `BMT5_INDUSTRY_URANIUM` | 64 | Urani |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Quỹ hoán đổi danh mục (ETF) |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | Quản lý tài sản |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | Ngân hàng đa ngành |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | Ngân hàng khu vực |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | Thị trường vốn |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Quỹ đóng - trái phiếu |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Quỹ đóng - cổ phiếu |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Quỹ đóng - tài sản nước ngoài |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | Dịch vụ tín dụng |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | Tập đoàn tài chính |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | Dữ liệu tài chính và sàn giao dịch |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | Môi giới bảo hiểm |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | Bảo hiểm đa ngành |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | Bảo hiểm nhân thọ |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | Bảo hiểm tài sản và thiệt hại |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | Tái bảo hiểm |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | Bảo hiểm chuyên biệt |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | Tài chính thế chấp |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Công ty vỏ bọc |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | Công nghệ sinh học |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | Chẩn đoán và nghiên cứu |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | Nhà sản xuất dược phẩm - tổng hợp |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | Nhà sản xuất dược phẩm - chuyên biệt |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | Chương trình chăm sóc sức khỏe |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | Dịch vụ thông tin y tế |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | Cơ sở khám chữa bệnh |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | Thiết bị y tế |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | Phân phối thiết bị và vật tư y tế |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | Dụng cụ và vật tư y tế |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | Nhà bán lẻ dược phẩm |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | Hàng không vũ trụ và quốc phòng |
| `BMT5_INDUSTRY_AIRLINES` | 96 | Hãng hàng không |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | Sân bay và dịch vụ hàng không |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | Sản phẩm và thiết bị xây dựng |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | Thiết bị và vật tư văn phòng |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | Tập đoàn đa ngành |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | Dịch vụ tư vấn |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | Thiết bị và linh kiện điện |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | Kỹ thuật và xây dựng |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | Máy nông nghiệp và máy móc hạng nặng |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | Phân phối công nghiệp |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | Vận hành cơ sở hạ tầng |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | Dịch vụ vận tải hàng hóa và logistics |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | Vận tải biển |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | Gia công kim loại |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | Kiểm soát ô nhiễm và xử lý chất thải |
| `BMT5_INDUSTRY_RAILROADS` | 111 | Đường sắt |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | Dịch vụ cho thuê và thuê mua |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | Dịch vụ an ninh và bảo vệ |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | Dịch vụ kinh doanh chuyên biệt |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | Máy móc công nghiệp chuyên dụng |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | Dịch vụ nhân sự và việc làm |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | Dụng cụ và phụ kiện |
| `BMT5_INDUSTRY_TRUCKING` | 118 | Vận tải đường bộ |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | Quản lý chất thải |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | Bất động sản - phát triển |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | Bất động sản đa ngành |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | Dịch vụ bất động sản |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT đa ngành |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT cơ sở y tế |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT khách sạn và motel |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT công nghiệp |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT thế chấp |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT văn phòng |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT nhà ở |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT bán lẻ |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT chuyên biệt |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | Thiết bị truyền thông |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | Phần cứng máy tính |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | Điện tử tiêu dùng |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | Linh kiện điện tử |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | Phân phối thiết bị điện tử và máy tính |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | Dịch vụ công nghệ thông tin |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | Thiết bị khoa học và kỹ thuật |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | Thiết bị và vật liệu bán dẫn |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | Chất bán dẫn |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | Phần mềm ứng dụng |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | Phần mềm hạ tầng |
| `BMT5_INDUSTRY_SOLAR` | 143 | Năng lượng mặt trời |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | Dịch vụ tiện ích đa ngành |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | Nhà sản xuất điện độc lập |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | Năng lượng tái tạo |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | Điện lực chịu sự quản lý |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | Khí đốt chịu sự quản lý |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | Cấp nước chịu sự quản lý |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Mốc đầu của dải lĩnh vực tiện ích |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Mốc cuối của dải lĩnh vực tiện ích |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (cho trường `option_mode`)

**Các constant Python:**

| Constant | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Quyền chọn châu Âu - chỉ được thực hiện khi đáo hạn |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Quyền chọn Mỹ - có thể thực hiện bất kỳ lúc nào |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (cho trường `option_right`)

**Các constant Python:**

| Constant | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Quyền chọn Call - quyền mua |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Quyền chọn Put - quyền bán |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (cho trường `order_gtc_mode`)

**Các constant Python:**

| Constant | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Cho phép lệnh Good Till Cancelled (GTC) |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Chỉ cho phép lệnh trong ngày |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | lệnh trong ngày, không bao gồm lệnh stop |

### `BMT5_ENUM_ORDER_TYPE` (cho trường `order_mode`)

**Các constant Python:**

| Constant | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Market lệnh BUY |
| `BMT5_ORDER_TYPE_SELL` | 1 | Market lệnh SELL |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Pending lệnh Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Pending lệnh Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Pending lệnh Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Pending lệnh Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Pending lệnh Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Pending lệnh Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Lệnh đóng vị thế đối ứng |

### `BMT5_ENUM_SYMBOL_SECTOR` (cho trường `sector`)

**Các constant Python:**

| Constant | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | Chưa xác định sector |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | Nguyên vật liệu cơ bản |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | Dịch vụ truyền thông |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | Hàng tiêu dùng không thiết yếu |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | Hàng tiêu dùng thiết yếu |
| `BMT5_SECTOR_CURRENCY` | 5 | Tiền tệ |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | Tiền mã hóa |
| `BMT5_SECTOR_ENERGY` | 7 | Năng lượng |
| `BMT5_SECTOR_FINANCIAL` | 8 | Tài chính |
| `BMT5_SECTOR_HEALTHCARE` | 9 | Chăm sóc sức khỏe |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | Công nghiệp |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | Bất động sản |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | Công nghệ |
| `BMT5_SECTOR_UTILITIES` | 13 | Dịch vụ tiện ích |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (cho trường `swap_mode`)

**Các constant Python:**

| Constant | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | Không tính swap |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Swap tính bằng point |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Swap tính bằng đồng tiền cơ sở của mã giao dịch |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Swap tính bằng đồng tiền ký quỹ |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Swap tính bằng đồng tiền nạp |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Swap tính bằng đồng tiền lợi nhuận |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | Lãi suất hằng năm tính theo giá hiện tại |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | Lãi suất hằng năm tính theo giá mở cửa |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | Mở lại theo giá hiện tại |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Mở lại theo giá Bid |

### `BMT5_ENUM_DAY_OF_WEEK` (cho trường `swap_rollover_3days`)

**Các constant Python:**

| Constant | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | Chủ nhật |
| `BMT5_MONDAY` | 1 | Thứ Hai |
| `BMT5_TUESDAY` | 2 | Thứ Ba |
| `BMT5_WEDNESDAY` | 3 | Thứ Tư |
| `BMT5_THURSDAY` | 4 | Thứ Năm |
| `BMT5_FRIDAY` | 5 | Thứ Sáu |
| `BMT5_SATURDAY` | 6 | Thứ Bảy |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (cho trường `trade_calc_mode`)

**Các constant Python:**

| Constant | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Chế độ Forex |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex không dùng đòn bẩy |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD chỉ số |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD đòn bẩy |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | Cổ phiếu trên sàn giao dịch |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Hợp đồng futures trên sàn giao dịch |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | Hợp đồng futures FORTS |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | Trái phiếu trên sàn giao dịch |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | Cổ phiếu MOEX |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | Trái phiếu MOEX |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | Tài sản thế chấp dịch vụ |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (cho trường `trade_exe_mode`)

**Các constant Python:**

| Constant | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Khớp lệnh theo yêu cầu |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | Khớp lệnh tức thời |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | Khớp lệnh thị trường |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | Khớp lệnh trên sàn |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (cho trường `trade_mode`)

**Các constant Python:**

| Constant | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | Tắt giao dịch |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | Chỉ cho phép Long |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | Chỉ cho phép Short |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | Chỉ cho phép đóng vị thế |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | Cho phép giao dịch đầy đủ |

---

## 🧩 Lưu ý và mẹo

* **Tự động kết nối lại:** Có sẵn cơ chế bảo vệ trước các lỗi gRPC tạm thời và tự động kết nối lại thông qua `execute_with_reconnect`.
* **Timeout mặc định:** Nếu `deadline` là `None`, phương thức sẽ chờ vô thời hạn (hoặc đến khi máy chủ timeout).
* **phương thức ĐƯỢC KHUYẾN NGHỊ:** Đây là cách hiệu quả nhất để lấy dữ liệu mã giao dịch — một lần gọi trả về hơn 100 trường.
* **Hiệu năng:** Lấy tất cả tham số trong một lần gọi nhanh hơn đáng kể so với gọi `symbol_info_*` nhiều lần.
* **Tạo request:** Khởi tạo đối tượng `SymbolParamsManyRequest` rồi thiết lập các trường cần thiết.
* **Truy vấn một mã giao dịch:** Đặt `symbol_name` trong request để lấy dữ liệu của một mã giao dịch cụ thể.
* **Truy vấn tất cả mã giao dịch:** Để `symbol_name` trống để lấy toàn bộ mã giao dịch.
* **Phân trang:** Dùng `page_number` và `items_per_page` với danh sách mã giao dịch lớn để kiểm soát kích thước payload.
* **Thứ tự sắp xếp:** Dùng `sort_type` để chọn thứ tự kết quả (theo bảng chữ cái hoặc theo chỉ số MQL).
* **Truy cập trường:** Truy cập trực tiếp trường từ đối tượng `SymbolParameters` (ví dụ: `info.bid`, `info.spread`).
* **Dữ liệu toàn diện:** Mỗi `SymbolParameters` gồm 112 trường như giá, khối lượng, ký quỹ, swap, giờ phiên, v.v.
* **Giá trị bằng 0:** Một số trường có thể bằng 0 nếu không áp dụng cho loại mã giao dịch đó.

---

## 🔗 Ví dụ sử dụng

### 1) Lấy toàn bộ tham số của một mã giao dịch (ĐƯỢC KHUYẾN NGHỊ)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Tạo request cho một mã giao dịch
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Lấy toàn bộ tham số EURUSD
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Mã mã giao dịch: {info.name}")
    print(f"Mô tả: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} point")
    print(f"Số chữ số: {info.digits}")
    print(f"Kích thước hợp đồng: {info.trade_contract_size}")
    print(f"Giá trị tick: {info.trade_tick_value}")
    print(f"khối lượng tối thiểu: {info.volume_min}")
    print(f"khối lượng tối đa: {info.volume_max}")
    print(f"Bước khối lượng: {info.volume_step}")
    print(f"Swap Long: {info.swap_long}")
    print(f"Swap Short: {info.swap_short}")
```

### 2) Lấy tất cả mã giao dịch theo từng trang

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Tạo request có phân trang
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# Lấy trang đầu tiên
data = await account.symbol_params_many(request)

print(f"Tổng số mã giao dịch: {data.symbols_total}")
print(f"Đã lấy {len(data.symbol_infos)} mã giao dịch ở trang {data.page_number}")
print(f"Số mục mỗi trang: {data.items_per_page}")

# Hiển thị 10 mã giao dịch đầu tiên
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) Duyệt lần lượt tất cả các trang

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Retrieve all các mã giao dịch using pagination"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Tạo request cho trang hiện tại
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Lấy trang
        data = await account.symbol_params_many(request)

        # Thêm mã giao dịch vào danh sách
        all_symbols.extend(data.symbol_infos)

        print(f"Trang {page_number}: Đã lấy {len(data.symbol_infos)} mã giao dịch")

        # Kiểm tra đã lấy hết mã giao dịch chưa
        if len(all_symbols) >= data.symbols_total:
            break

        # Kiểm tra trang này có rỗng không
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Tổng số mã giao dịch đã lấy: {len(all_symbols)}")
    return all_symbols

# Cách dùng
symbols = await get_all_symbols(account)
```

### 4) So sánh spread giữa các mã giao dịch

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Lấy tất cả mã giao dịch
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Sắp xếp theo spread (từ thấp đến cao)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Các mã giao dịch có spread thấp nhất:")
print(f"{'Mã giao dịch':<12} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) Tìm mã giao dịch có thể giao dịch theo tiêu chí cụ thể

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Lấy tất cả mã giao dịch
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Lọc theo tiêu chí
tradeable = []
for info in data.symbol_infos:
    # Kiểm tra mã giao dịch có đáp ứng tiêu chí giao dịch không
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

print(f"Tìm thấy {len(tradeable)} mã giao dịch có thể giao dịch:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) Tạo bảng so sánh mã giao dịch

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Lấy các mã giao dịch cụ thể
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} point")
        print(f"  Giá trị tick: {info.trade_tick_value}")
        print(f"  Kích thước hợp đồng: {info.trade_contract_size}")
        print(f"  khối lượng tối thiểu/tối đa: {info.volume_min} / {info.volume_max}")
        print(f"  Swap Long/Short: {info.swap_long} / {info.swap_short}")
        print(f"  Ký quỹ ban đầu: {info.margin_initial}")
```

### 7) Lấy mã giao dịch kèm timeout

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Tạo request
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Đặt deadline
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
    print(f"Timeout hoặc lỗi: {e}")
```

### 8) Tính chi phí giao dịch từ tham số mã giao dịch

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Tính chi phí spread và mức ký quỹ cần thiết"""

    # Lấy tham số mã giao dịch
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Không tìm thấy mã giao dịch {symbol}")
        return

    info = data.symbol_infos[0]

    # Tính chi phí spread
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Yêu cầu ký quỹ
    margin_initial = info.margin_initial

    print(f"\nChi phí giao dịch {symbol} (khối lượng: {volume}):")
    print(f"  Spread: {spread_points} point")
    print(f"  Chi phí spread: ${spread_cost:.2f}")
    print(f"  Ký quỹ ban đầu: ${margin_initial:.2f}")
    print(f"  Giá trị tick: ${tick_value:.2f}")
    print(f"  Kích thước hợp đồng: {info.trade_contract_size}")
    print(f"  Tiền tệ: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# Cách dùng
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 Xem thêm

* [symbol_info_double](./symbol_info_double.md) - Lấy một thuộc tính double
* [symbol_info_integer](./symbol_info_integer.md) - Lấy một thuộc tính integer
* [symbol_info_string](./symbol_info_string.md) - Lấy một thuộc tính string
* [symbol_info_tick](./symbol_info_tick.md) - Lấy dữ liệu tick hiện tại
* [symbol_name](./symbol_name.md) - Lấy tên mã giao dịch theo chỉ số
