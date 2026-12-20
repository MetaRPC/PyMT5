# MT5Account - Thông tin mã giao dịch - Tổng quan

> Giá, thuộc tính, thông số và điều kiện giao dịch của mã giao dịch. Truy vấn từng thuộc tính riêng lẻ hoặc lấy toàn bộ dữ liệu của mã giao dịch.

## 📁 Nội dung trong nhóm này

* **[symbols_total](./symbols_total.md)** - **đếm** số mã giao dịch khả dụng.
* **[symbol_exist](./symbol_exist.md)** - **kiểm tra mã giao dịch có tồn tại** trên nền tảng hay không.
* **[symbol_name](./symbol_name.md)** - **lấy tên mã giao dịch** theo chỉ số.
* **[symbol_select](./symbol_select.md)** - **thêm/bỏ mã giao dịch** khỏi Market Watch.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **kiểm tra dữ liệu mã giao dịch** đã đồng bộ hay chưa.
* **[symbol_info_double](./symbol_info_double.md)** - **một thuộc tính double** (BID, ASK, POINT, v.v.).
* **[symbol_info_integer](./symbol_info_integer.md)** - **một thuộc tính integer** (DIGITS, SPREAD, v.v.).
* **[symbol_info_string](./symbol_info_string.md)** - **một thuộc tính string** (mô tả, CURRENCY_BASE, v.v.).
* **[symbol_info_tick](./symbol_info_tick.md)** - **dữ liệu tick hiện tại** (BID, ASK, khối lượng, thời gian).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **tỷ lệ ký quỹ** theo mã giao dịch và loại lệnh.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **giờ phiên báo giá** theo ngày trong tuần.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **giờ phiên giao dịch** theo ngày trong tuần.
* **[symbol_params_many](./symbol_params_many.md)** - lấy **tất cả tham số mã giao dịch trong một lần gọi** (**ĐƯỢC KHUYẾN NGHỊ** khi cần nhiều thuộc tính).

---

## 📚 Hướng dẫn từng bước

Muốn xem giải thích chi tiết và phân tích code theo từng dòng? Hãy tham khảo các hướng dẫn sau:

* **[symbols_total - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 Giải thích đơn giản

* **symbols_total** - đếm số mã giao dịch khả dụng (tất cả hoặc chỉ Market Watch).
* **symbol_exist** - kiểm tra tên mã giao dịch có hợp lệ hay không.
* **symbol_name** - lấy tên mã giao dịch theo vị trí.
* **symbol_select** - hiển thị/ẩn mã giao dịch trong Market Watch.
* **symbol_is_synchronized** - xác minh dữ liệu mã giao dịch đã cập nhật hay chưa.
* **symbol_info_double** - lấy một giá trị số (giá, spread, v.v.).
* **symbol_info_integer** - lấy một giá trị integer (số chữ số, spread tính theo point, v.v.).
* **symbol_info_string** - lấy một giá trị văn bản (mô tả, tiền tệ, v.v.).
* **symbol_info_tick** - lấy bản chụp nhanh giá hiện tại.
* **symbol_info_margin_rate** - lấy yêu cầu ký quỹ.
* **symbol_info_session_quote/giao dịch** - lấy giờ hoạt động của thị trường.
* **symbol_params_many** - lấy TẤT CẢ thuộc tính chỉ trong một lần gọi (hiệu quả nhất).

> Quy tắc nhanh: cần **tất cả thuộc tính** thì dùng `symbol_params_many()` (**ĐƯỢC KHUYẾN NGHỊ**); cần **một thuộc tính** thì dùng `symbol_info_*`; cần **giá hiện tại** thì dùng `symbol_info_tick()`.

---

## Chọn nhanh

| Nếu bạn cần | Dùng | Giá trị trả về | Tham số chính |
| --- | --- | --- | --- |
| Đếm số mã giao dịch | `symbols_total` | SymbolsTotalData (số lượng) | selected_only (bool) |
| Kiểm tra mã giao dịch tồn tại | `symbol_exist` | SymbolExistData (bool) | tên mã giao dịch |
| Tên mã giao dịch theo vị trí | `symbol_name` | SymbolNameData (string) | chỉ số, selected |
| Thêm/bỏ khỏi Market Watch | `symbol_select` | SymbolSelectData (bool) | mã giao dịch, select |
| Kiểm tra dữ liệu đã đồng bộ | `symbol_is_synchronized` | SymbolIsSynchronizedData | tên mã giao dịch |
| Một giá trị double | `symbol_info_double` | SymbolInfoDoubleData | mã giao dịch, enum thuộc tính |
| Một giá trị integer | `symbol_info_integer` | SymbolInfoIntegerData | mã giao dịch, enum thuộc tính |
| Một giá trị string | `symbol_info_string` | SymbolInfoStringData | mã giao dịch, enum thuộc tính |
| Tick hiện tại (BID/ASK/khối lượng) | `symbol_info_tick` | MrpcMqlTick | tên mã giao dịch |
| Tỷ lệ ký quỹ | `symbol_info_margin_rate` | SymbolInfoMarginRateData | mã giao dịch, order_type |
| Giờ phiên báo giá | `symbol_info_session_quote` | SymbolInfoSessionQuoteData | mã giao dịch, day, session_index |
| Giờ phiên giao dịch | `symbol_info_session_trade` | SymbolInfoSessionTradeData | mã giao dịch, day, session_index |
| TẤT CẢ tham số mã giao dịch (ĐƯỢC KHUYẾN NGHỊ) | `symbol_params_many` | SymbolParamsManyData | symbol_name (không bắt buộc), phân trang |

---

## ℹ️ Tham chiếu và lưu ý

* **symbol_params_many** - ĐƯỢC KHUYẾN NGHỊ khi cần nhiều thuộc tính (một lần gọi thay vì nhiều lần).
* **BID và ASK** - BID là giá bán, ASK là giá mua. Spread = ASK - BID.
* **DIGITS** - số chữ số thập phân của mã giao dịch (ví dụ EURUSD có 5 chữ số: 1.12345).
* **SPREAD** - spread hiện tại tính theo point, không phải pip (với mã giao dịch 5 chữ số: 1 pip = 10 point).
* **Market Watch** - mã giao dịch phải có trong Market Watch để lấy giá.
* **Đồng bộ** - kiểm tra `symbol_is_synchronized()` trước khi giao dịch.
* **Giờ phiên** - được trả về dưới dạng số giây tính từ nửa đêm (chuyển sang giờ:phút).
* **Dữ liệu tick** - dùng `symbol_info_tick()` để lấy bản chụp nhanh giá theo thời gian thực.

---

## 🟢 Ví dụ tối giản

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Lấy toàn bộ tham số mã giao dịch (ĐƯỢC KHUYẾN NGHỊ)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, số chữ số: {info.digits}")
    print(f"Kích thước hợp đồng: {info.trade_contract_size}")
```

```python
# Lấy tick hiện tại
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Lấy các thuộc tính cụ thể
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"BID: {bid_data.value:.{digits_data.value}f}")
```

```python
# Kiểm tra mã giao dịch có tồn tại hay không
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD tồn tại ({'custom' if data.is_custom else 'standard'})")
```

```python
# Lấy tất cả mã giao dịch trong Market Watch
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Các mã giao dịch trong Market Watch: {symbols}")
```

```python
# Thêm mã giao dịch vào Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Đã thêm mã giao dịch vào Market Watch")
```

```python
# Tính spread theo pip
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread: {spread_pips:.1f} pip")
```

```python
# Lấy tất cả mã giao dịch kèm tham số
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Tổng số mã giao dịch: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# Lấy tỷ lệ ký quỹ
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Tỷ lệ ký quỹ ban đầu: {rates.initial_margin_rate}")
print(f"Ký quỹ duy trì: {rates.maintenance_margin_rate}")
```

```python
# Kiểm tra giờ giao dịch
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

from_hours = getattr(session, 'from').seconds // 3600
from_mins = (getattr(session, 'from').seconds % 3600) // 60
to_hours = session.to.seconds // 3600
to_mins = (session.to.seconds % 3600) // 60

print(f"Giờ giao dịch Thứ Hai: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Xem thêm

* **Thông tin tài khoản:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - lấy số dư, vốn chủ sở hữu và đòn bẩy tài khoản
* **các vị thế và lệnh:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - quản lý vị thế và lệnh đang mở
* **Thao tác giao dịch:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - đặt và quản lý giao dịch
