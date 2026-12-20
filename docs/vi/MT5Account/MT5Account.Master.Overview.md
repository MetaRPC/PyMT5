# MT5Account - Tổng quan chính

> Một trang giúp **nắm nhanh** nội dung từng phần, chọn API phù hợp và truy cập trực tiếp mọi trang **tổng quan** cùng **mô tả phương thức** trong bộ tài liệu này.

---

## 🚦 Bắt đầu tại đây - Tổng quan các phần

* **[1. Thông tin tài khoản - Tổng quan](./1.%20Account_Information/Account_Information.Overview.md)**
  Số dư, vốn chủ sở hữu, ký quỹ và đòn bẩy của tài khoản; bản tổng hợp đầy đủ hoặc từng thuộc tính riêng lẻ.

* **[2. Thông tin mã giao dịch - Tổng quan](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Báo giá, thuộc tính mã giao dịch, quy tắc giao dịch và quản lý Market Watch.

* **[3. Vị thế và lệnh - Tổng quan](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Vị thế đang mở, lệnh chờ, giao dịch lịch sử và lịch sử lệnh.

* **[4. Độ sâu thị trường (DOM) - Tổng quan](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Báo giá Level II, dữ liệu sổ lệnh và đăng ký theo dõi độ sâu thị trường.

* **[5. Thao tác giao dịch - Tổng quan](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Thực thi lệnh, quản lý vị thế, tính ký quỹ và xác thực giao dịch.

* **[6. Phương thức streaming - Tổng quan](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Stream thời gian thực: tick, giao dịch, cập nhật lợi nhuận và nhật ký giao dịch.

---

## 🧭 Cách chọn API

| Nếu bạn cần...                   | Mở phần...                    | Phương thức thường dùng                                                       |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Bản tổng hợp tài khoản                   | Thông tin tài khoản           | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Báo giá và thuộc tính mã giao dịch       | Thông tin mã giao dịch            | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| Vị thế và lệnh hiện tại                  | Vị thế và lệnh            | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| Giao dịch lịch sử                        | Vị thế và lệnh            | `order_history()`, `positions_history()`                                     |
| Giá trị tick để tính P/L                 | Vị thế và lệnh            | `tick_value_with_size()`                                                     |
| Level II / sổ lệnh                       | Độ sâu thị trường (DOM)            | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| Thao tác giao dịch                       | Thao tác giao dịch            | `order_send()`, `order_modify()`, `order_close()`                            |
| Tính toán trước giao dịch                | Thao tác giao dịch            | `order_calc_margin()`, `order_check()`                                       |
| Cập nhật theo thời gian thực             | Phương thức streaming             | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌 Cách sử dụng (Python async/await)

Mọi phương thức đều theo mô hình async và sử dụng gRPC ở bên dưới:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Tạo instance MT5Account bằng create() - KHUYẾN NGHỊ
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Kết nối tới terminal MT5
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Gọi phương thức async - dùng account_summary() (KHUYẾN NGHỊ)
        summary = await account.account_summary()
        print(f"Số dư tài khoản: ${summary.account_balance:.2f}")
        print(f"Vốn chủ sở hữu: ${summary.account_equity:.2f}")

    finally:
        # Luôn đóng kết nối
        await account.channel.close()

asyncio.run(main())
```

---

Mọi phương thức đều có cách hoạt động chung:

* **Async/Await:** Các phương thức request-response là `async` — gọi bằng `await`. Phương thức streaming trả về async generator và được duyệt bằng `async for` (không dùng `await`)
* **Tự động kết nối lại:** Các RPC call thông thường dùng wrapper `execute_with_reconnect`; phương thức streaming dùng `execute_stream_with_reconnect`
* **Thông điệp Protobuf:** Request/Response sử dụng cấu trúc protobuf ở bên dưới
* **Mã trả về:** Thao tác giao dịch trả về mã trạng thái (10009 = thành công)
* **Phương thức streaming:** Dùng `async for` để nhận stream dữ liệu thời gian thực

**Timestamp:** Unix timestamp (số giây tính từ epoch) hoặc object `datetime`.

**Phương thức streaming:** Trả về async generator — dùng vòng lặp `async for` để nhận bản cập nhật.

---

# 📚 Mục lục đầy đủ - Mô tả tất cả phương thức

---

## 📄 1. Thông tin tài khoản

* **Tổng quan:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Bản tổng hợp đầy đủ

* [account_summary.md](./1.%20Account_Information/account_summary.md) - Lấy toàn bộ thông tin tài khoản trong một lần (số dư, vốn chủ sở hữu, ký quỹ, v.v.)

### Từng thuộc tính riêng lẻ

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - Một giá trị double (số dư, vốn chủ sở hữu, ký quỹ, lợi nhuận, v.v.)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - Một giá trị integer (mã đăng nhập, đòn bẩy, lệnh LIMIT, v.v.)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - Một giá trị string (tên, máy chủ, tiền tệ, công ty)

---

## 📊 2. Thông tin mã giao dịch

* **Tổng quan:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Quản lý mã giao dịch

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - Đếm số mã giao dịch khả dụng
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - Kiểm tra mã giao dịch có tồn tại trên nền tảng hay không
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - Lấy tên mã giao dịch theo chỉ số
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Thêm/xóa mã giao dịch khỏi Market Watch
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - Kiểm tra dữ liệu mã giao dịch đã đồng bộ hay chưa

### Thuộc tính mã giao dịch

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - Một thuộc tính double (BID, ASK, POINT, v.v.)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - Một thuộc tính integer (DIGITS, SPREAD, v.v.)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - Một thuộc tính string (DESCRIPTION, CURRENCY_BASE, v.v.)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - Dữ liệu tick hiện tại (BID, ASK, khối lượng, time)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - Lấy toàn bộ tham số mã giao dịch trong một lần (KHUYẾN NGHỊ)

### Điều kiện giao dịch

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - Tỷ lệ ký quỹ theo mã giao dịch và loại lệnh
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - Thời gian phiên báo giá theo ngày trong tuần
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - Thời gian phiên giao dịch theo ngày trong tuần

---

## 📦 3. Vị thế và lệnh

* **Tổng quan:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Vị thế và lệnh hiện tại

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - Đếm vị thế đang mở (dữ liệu gọn nhẹ)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - Thông tin đầy đủ về mọi lệnh/vị thế đang mở
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - Chỉ lấy ID ticket (payload gọn hơn)

### Dữ liệu lịch sử

* [order_history.md](./3.%20Positions_Orders/order_history.md) - lệnh/giao dịch lịch sử trong khoảng thời gian chỉ định
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - Lịch sử các vị thế đã đóng

### Tính toán

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - Giá trị tick và kích thước hợp đồng để tính P/L

---

## 📈 4. Độ sâu thị trường (DOM)

* **Tổng quan:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Báo giá Level II

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - Đăng ký theo dõi độ sâu thị trường của mã giao dịch
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - Lấy dữ liệu sổ lệnh hiện tại
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Hủy đăng ký theo dõi độ sâu thị trường

---

## 🛠 5. Thao tác giao dịch

* **Tổng quan:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Thực thi và quản lý lệnh

* [order_send.md](./5.%20Trading_Operations/order_send.md) - Đặt lệnh MARKET hoặc lệnh chờ
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - Sửa SL/TP hoặc tham số lệnh
* [order_close.md](./5.%20Trading_Operations/order_close.md) - Đóng vị thế (toàn bộ hoặc một phần)

### Tính toán trước giao dịch

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - Tính ký quỹ cần thiết cho giao dịch
* [order_check.md](./5.%20Trading_Operations/order_check.md) - Xác thực request giao dịch trước khi thực thi

---

## 📡 6. Phương thức streaming

* **Tổng quan:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Cập nhật giá theo thời gian thực

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - Tick stream theo thời gian thực của các mã giao dịch

### Sự kiện giao dịch

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Thay đổi vị thế/lệnh (mở, đóng, sửa)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Nhật ký giao dịch chi tiết (đầy đủ dấu vết audit)

### Theo dõi vị thế

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Cập nhật lãi/lỗ định kỳ
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Danh sách ticket định kỳ (dữ liệu gọn nhẹ)

---

## 🎯 Điều hướng nhanh theo nhu cầu sử dụng

| Tôi muốn...                           | Dùng phương thức này                                                        |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **THÔNG TIN TÀI KHOẢN**               |                                                                              |
| Lấy bản chụp nhanh đầy đủ của tài khoản      | [account_summary](./1.%20Account_Information/account_summary.md)             |
| Lấy số dư tài khoản                 | [account_info_double](./1.%20Account_Information/account_info_double.md) (số dư) |
| Lấy vốn chủ sở hữu tài khoản                  | [account_info_double](./1.%20Account_Information/account_info_double.md) (vốn chủ sở hữu) |
| Lấy đòn bẩy tài khoản                | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (đòn bẩy) |
| Lấy đơn vị tiền tệ của tài khoản       | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **VỊ THẾ VÀ LỆNH**                   |                                                                              |
| Đếm số vị thế đang mở                  | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| Lấy mọi lệnh/vị thế đang mở           | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| Chỉ lấy ID ticket                      | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| Lấy lịch sử lệnh                      | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| Lấy lịch sử vị thế đã đóng             | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| Lấy giá trị tick để tính P/L           | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **ĐỘ SÂU THỊ TRƯỜNG**                 |                                                                              |
| Đăng ký nhận báo giá Level II          | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| Lấy dữ liệu lệnh book                 | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Hủy đăng ký Level II                   | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **THAO TÁC GIAO DỊCH**                |                                                                              |
| Mở vị thế BUY theo giá thị trường              | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Mở vị thế SELL theo giá thị trường             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| Đặt lệnh BUY LIMIT                    | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| Đặt lệnh SELL LIMIT                   | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| Đặt lệnh BUY STOP                     | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| Đặt lệnh SELL STOP                    | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| Sửa SL/TP của vị thế                   | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Đóng vị thế                            | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| Tính ký quỹ trước giao dịch            | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| Xác thực giao dịch trước khi thực thi  | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **ĐĂNG KÝ THEO DÕI THỜI GIAN THỰC**   |                                                                              |
| Nhận stream giá trực tiếp              | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| Theo dõi sự kiện giao dịch             | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Theo dõi thay đổi lợi nhuận            | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Theo dõi thay đổi ticket               | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Xem nhật ký giao dịch chi tiết       | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 Khái niệm chính

### Mã trả về (thao tác giao dịch)

* **10009** = Thành công / DONE
* **10004** = Báo giá lại (Requote)
* **10006** = Request bị từ chối
* **10013** = Request không hợp lệ
* **10014** = khối lượng không hợp lệ
* **10015** = Giá không hợp lệ
* **10016** = Mức stop không hợp lệ
* **10018** = Thị trường đã đóng
* **10019** = Không đủ tiền
* **10031** = Không có kết nối tới giao dịch máy chủ

Luôn kiểm tra trường `returned_code` trong kết quả thao tác giao dịch.

---

## Lưu ý quan trọng

* **Kiểm tra mã trả về:** Mọi thao tác giao dịch đều trả về mã trạng thái (10009 = thành công)
* **Xác thực tham số:** Dùng `order_check()` trước `order_send()`
* **Xử lý exception:** Có thể xảy ra lỗi mạng hoặc giao thức
* **Ngữ cảnh async:** Mọi phương thức phải được gọi trong ngữ cảnh async
* **Dọn dẹp stream:** Hủy stream đúng cách bằng `cancellation_event`
* **Timestamp:** Không phải mọi thời gian đều theo UTC. Các trường `*_utc` (ví dụ: `time_utc`, `time_msc_utc`) dùng UTC; `time`/`time_msc` theo múi giờ của máy chủ của nhà môi giới, còn thời gian phiên giao dịch được tính riêng cho từng phiên. Hãy kiểm tra kiểu dữ liệu của từng trường.
* **Giới hạn của nhà môi giới:** Không phải nhà môi giới nào cũng hỗ trợ mọi tính năng (DOM, hedging, v.v.)
* **Tự động kết nối lại:** Mọi phương thức đều có logic kết nối lại tích hợp sẵn

---

"Giao dịch an toàn, code gọn gàng, chúc các async stream của bạn luôn chạy mượt mà."
