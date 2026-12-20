# MT5 cho người mới bắt đầu: Những bước đầu tiên khi giao dịch

Chào mừng bạn! Hướng dẫn này dành cho người mới hoàn toàn, chưa từng dùng MetaTrader 5 hay giao dịch. Chúng tôi sẽ hướng dẫn những điều cần biết để bạn bắt đầu.

---

## MetaTrader 5 (MT5) là gì?

**MetaTrader 5** là nền tảng giao dịch mạnh mẽ được hàng triệu nhà giao dịch trên thế giới sử dụng. Nền tảng này cho phép bạn:

- Giao dịch forex, cổ phiếu, hàng hóa và tiền mã hóa
- Phân tích thị trường bằng biểu đồ và chỉ báo
- Chạy chiến lược giao dịch tự động
- Theo dõi vị thế theo thời gian thực

Hãy hình dung MT5 như "buồng lái" giúp bạn tiếp cận thị trường tài chính. PyMT5 cho phép bạn điều khiển buồng lái này bằng mã Python.

---

## Tài khoản demo và live: Bắt đầu an toàn

### Vì sao nên bắt đầu bằng tài khoản demo?

**Tài khoản demo** là tài khoản luyện tập không có rủi ro, sử dụng tiền ảo. Chúng tôi **rất khuyến nghị** bạn bắt đầu bằng demo vì những lý do sau:

- ✅ **Không có rủi ro** - luyện tập bằng tiền ảo (thường là $10,000 - $100,000)
- ✅ **Điều kiện thị trường thực tế** - giá trực tiếp và diễn biến thị trường
- ✅ **Làm quen nền tảng** - hiểu cách MT5 hoạt động trước khi dùng tiền thật
- ✅ **Kiểm tra mã nguồn** - phù hợp để phát triển và thử nghiệm ứng dụng PyMT5

### Tài khoản live

**Tài khoản live** sử dụng tiền thật của bạn. Chỉ chuyển sang giao dịch live khi bạn:

- Đã hiểu cách MT5 hoạt động
- Đã kiểm tra kỹ chiến lược trên tài khoản demo
- Đã nắm rõ các rủi ro có thể gặp

---

## Bắt đầu nhanh: Tạo tài khoản demo

Bạn có thể tạo tài khoản demo MT5 theo hai cách — **ngay lập tức với giá $1** qua MetaRPC Explorer hoặc **miễn phí** trong terminal MT5 (hướng dẫn từng bước bên dưới).

### ⚡ Nhanh nhất — một cú nhấp trên mrpc.pro ($1)

**[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (môi trường thử API trực tiếp) tạo tài khoản demo ngay lập tức — không cần cài terminal:

1. Mở **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (đăng nhập trước). **API key** của bạn hiển thị ở trên cùng (*Active* · **Copy key**).
2. Máy chủ demo được **cố định là `MetaQuotes-Demo`**. Nhấn **Open demo account ($1)**. **$1 sẽ được trừ vào số dư MetaRPC** (tài khoản lưu API key của bạn), *không phải* vào tài khoản broker.
3. Tài khoản demo được tạo **ngay lập tức**, kèm **login/password/server** để sử dụng — bạn còn có thể gọi API trực tiếp trên trang đó (API key được đính kèm tự động).

Sao chép **login/password/server** của tài khoản demo rồi chuyển thẳng đến [Bắt đầu](GETTING_STARTED.md) để kết nối bằng Python.

### 🖥️ Miễn phí — tạo demo trong terminal MT5

Cách miễn phí là tạo tài khoản demo MetaQuotes trực tiếp trong ứng dụng terminal MT5. Phần còn lại sẽ hướng dẫn từng bước.

### Bước 1️⃣: Tải và cài đặt terminal MT5

1. Truy cập trang MetaTrader chính thức: [https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. Tải phiên bản phù hợp với hệ điều hành (Windows/Mac/Linux)

3. Cài đặt ứng dụng

---

### Bước 2️⃣: Mở MT5 và tìm bảng Navigator

Khi mở MetaTrader 5, thường sẽ xuất hiện cửa sổ bật lên với các lựa chọn:

- Đăng ký cộng đồng MQL

- Mở tài khoản mới hoặc đăng nhập tài khoản hiện có

Nếu cửa sổ này không tự xuất hiện, hãy tìm bảng **Navigator**.

![Vị trí bảng Navigator](../../Guide_Images/1.%20NAV.png)


**Tìm bảng Navigator:**

Bảng **Navigator** thường nằm ở **bên trái** màn hình, phía dưới bảng **Market Watch**.

**Trong bảng Navigator** có một số mục:

- Tài khoản
- Đăng ký nhận dữ liệu
- Chỉ báo
- Expert Advisors
- Và các mục khác

---

### Bước 3️⃣: Mở tài khoản demo mới

1. Trong bảng **Navigator**, tìm mục **Accounts**.
2. Nhấp chuột phải vào **Accounts**.
3. Trong menu ngữ cảnh, chọn **"Open an account"**.

Thao tác này sẽ mở bảng tìm kiếm máy chủ broker.

---

### Bước 4️⃣: Chọn máy chủ demo MetaQuotes

Trong cửa sổ tìm kiếm broker, bạn sẽ thấy danh sách máy chủ MT5 hiện có.

**Với tài khoản demo đầu tiên, hãy chọn cách đơn giản nhất:**

- Tìm **"MetaQuotes-Demo"** hoặc **"MetaQuotes Ltd"** trong danh sách.
- Đây là máy chủ demo tiêu chuẩn do nhà phát triển MetaTrader cung cấp.
- Nếu chưa thấy, hãy tìm bằng ô tìm kiếm ở phía trên.

**Chọn máy chủ MetaQuotes** rồi nhấn **Next**.

![Chọn server MetaQuotes](../../Guide_Images/2.%20META.png)

---

### Bước 5️⃣: Chọn loại tài khoản

Ở màn hình tiếp theo, bạn sẽ thấy các lựa chọn:

- **Open a new demo account** (lựa chọn đầu tiên)
- Đăng nhập tài khoản hiện có (demo hoặc live)

**Chọn "Open a new demo account"** rồi nhấn **Next**.

![Mở tài khoản demo mới](../../Guide_Images/3.%20OPEN.png)


---

### Bước 6️⃣: Nhập thông tin cá nhân

Bạn sẽ thấy biểu mẫu yêu cầu nhập thông tin:

- **Name**: Tên
- **Last Name**: Họ
- **Email**: Địa chỉ email
- **Phone**: Không bắt buộc (có thể bỏ qua khi tạo demo)
- **Account Type**: Chọn cấu hình tài khoản mong muốn
- **Deposit**: Số tiền ảo (ví dụ: $10,000)
- **Leverage**: 1:100 là mức phù hợp để bắt đầu
- **Currency**: USD, EUR, v.v.

**Đánh dấu vào ô** đồng ý với điều khoản, sau đó nhấn **Next**.

![Biểu mẫu thông tin cá nhân](../../Guide_Images/4.%20creator.png)

---

### Bước 7️⃣: Lưu thông tin đăng nhập tài khoản

MT5 sẽ tạo tài khoản demo và hiển thị thông tin đăng nhập:

**Các thông tin đăng nhập quan trọng:**

- **Login**: Số tài khoản (ví dụ: 591129415)
- **Password**: Mật khẩu chính dùng để giao dịch
- **Investor Password**: Mật khẩu chỉ đọc (dùng để theo dõi)
- **Server**: Tên máy chủ (ví dụ: "MetaQuotes-Demo")

**⚠️ CỰC KỲ QUAN TRỌNG**: **Hãy lưu ngay các thông tin đăng nhập này!** Bạn sẽ cần chúng để:

- Đăng nhập lại vào MT5
- Cấu hình PyMT5 trong `examples/0_common/settings.json`

Nhấn **Finish** để hoàn tất việc tạo tài khoản.

![Thông tin đăng nhập tài khoản](../../Guide_Images/5.%20OKK.png)

---

### Bước 8️⃣: Cấu hình PyMT5 bằng thông tin đăng nhập

Sau khi tạo tài khoản demo MT5, hãy cấu hình PyMT5 để kết nối đến tài khoản đó.

1. Mở dự án PyMT5.
2. Mở file **`examples/0_common/settings.json`**.
3. Điền thông tin đăng nhập vừa lưu:


```json
{
  "user": 591129415,
  "password": "YourPasswordHere",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

**Lưu ý quan trọng:**

- **user**: Thay bằng số login của bạn.
- **password**: Thay bằng mật khẩu của bạn.
- **mt_cluster**: Dùng chính xác tên máy chủ trong MT5 (ví dụ: "MetaQuotes-Demo").
- **host, port, grpc_server**: Do đội ngũ MetaRPC cung cấp (giữ nguyên).
- **api_key**: Key MetaRPC của bạn; `"TRIAL"` dùng được khi thử nghiệm (hoặc đặt biến `MRPC_API_KEY`).

---

### Bước 9️⃣: Xác nhận kết nối MT5

Quay lại terminal MT5:

1. MT5 sẽ tự động đăng nhập vào tài khoản demo mới.
2. Kiểm tra **góc dưới bên phải** cửa sổ terminal. Bạn sẽ thấy:
   - **Chỉ báo kết nối màu xanh** (đã kết nối với máy chủ).
   - **Balance tài khoản** (ví dụ: $10,000).

**Bây giờ bạn đã sẵn sàng thử nghiệm!**

---

### Bước 🔟: Bắt đầu thử PyMT5

Sau khi tạo tài khoản demo MT5 và cấu hình `settings.json`, bạn có thể chạy các ví dụ:

```bash
# Chuyển đến thư mục examples
cd examples

# Chạy ví dụ đầu tiên
python main.py 1

# Hoặc chạy ở chế độ tương tác
python main.py
```

Khi có thao tác giao dịch, balance tài khoản demo sẽ tăng hoặc giảm tương ứng. **Hãy thoải mái thử nghiệm** — đây là tiền ảo nên không có rủi ro!

Mọi giao dịch PyMT5 thực hiện sẽ xuất hiện trong terminal MT5 theo thời gian thực.

---

## 💡 Các khái niệm giao dịch cơ bản

Trước khi tự động hóa giao dịch, hãy nắm một vài khái niệm giúp bạn hiểu phần tài liệu còn lại.

### Các thuật ngữ về tiền

| Thuật ngữ | Giải thích ngắn gọn |
| ---- | ----------- |
| **Balance** | Số dư đã chốt, không tính các giao dịch đang mở. |
| **Equity** | Balance **cộng** lãi/lỗ của các giao dịch đang mở. |
| **Margin** | Khoản tiền được "giữ lại" khi giao dịch đang mở. |
| **Free margin** | Phần còn lại có thể dùng để mở giao dịch mới. |

Khi mở giao dịch, equity thay đổi theo từng tick. Khi đóng giao dịch, kết quả được cộng vào balance. Trong PyMT5, các giá trị này tương ứng với `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()` và `sugar.get_free_margin()`.

### Mua và bán

* **Buy** (mở vị thế long) — có lãi nếu giá **tăng**.
* **Sell** (mở vị thế short) — có lãi nếu giá **giảm**.

Khối lượng giao dịch được tính bằng **lot**. `0.01` là micro lot — mức nhỏ nhất thường dùng, phù hợp để luyện tập.

Có hai cách vào lệnh:

* **Lệnh thị trường** — khớp **ngay** theo giá hiện tại (`sugar.buy_market` / `sugar.sell_market`).
* **Lệnh chờ** — đợi đến khi giá đạt mức đã đặt. **LIMIT** chờ mức giá tốt hơn; **STOP** chờ giá phá ngưỡng (`sugar.buy_limit` / `sugar.sell_stop`, …).

### Bảo vệ giao dịch

* **Stop-Loss (SL)** — tự đóng vị thế khi giá đi ngược hướng đến mức đã đặt, giúp giới hạn khoản lỗ.
* **Take-Profit (TP)** — tự đóng vị thế khi đạt mục tiêu.

Bạn có thể đặt chúng theo giá hoặc để SDK tính từ khoảng cách **pip**:

```python
# Stop 20 pip, mục tiêu 40 pip, tự tính khối lượng (rủi ro 1% balance)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Lệnh, vị thế và deal

Người mới thường nhầm lẫn các khái niệm này, hãy nhớ:

* **Order** là *chỉ thị* giao dịch.
* **Position** là *giao dịch đang mở* được tạo ra.
* **Deal** là mỗi lần *khớp lệnh* tạo nên vị thế.

Trong MT5, đây là các khái niệm **tách biệt** (khác với MT4). Lệnh BUY thị trường được khớp sẽ tạo ra **position**, được xác định bằng **ticket** — chính là số mà `buy_market()` trả về và `close_position(ticket)` nhận vào.

---

## 🧩 Tìm hiểu các loại mật khẩu MT5

MT5 có **hai loại mật khẩu** để đảm bảo bảo mật và linh hoạt:

### Master Password (mật khẩu chính)

- **Toàn quyền truy cập** tài khoản giao dịch
- Có thể mở/đóng giao dịch, nạp/rút tiền và thay đổi cài đặt
- **Đây là mật khẩu bạn tạo** khi đăng ký tài khoản
- Dùng mật khẩu này để:
  - Giao dịch (bao gồm ứng dụng PyMT5)
  - Thay đổi cài đặt tài khoản
  - Rút tiền (với tài khoản live)

### Investor Password (mật khẩu chỉ đọc)

- **Chỉ có quyền xem** tài khoản
- Có thể xem giao dịch, balance và lịch sử — **nhưng không thể giao dịch**
- Hữu ích khi:
  - Chia sẻ kết quả giao dịch với người khác (nhà đầu tư, bạn bè)
  - Theo dõi tài khoản mà không có rủi ro
  - Dùng công cụ kiểm tra và phân tích

**Cách lấy investor password:**

1. Trong MT5, mở **Tools → Options**.
2. Chọn tab **Server**.
3. Nhấn **Change** cạnh mục "Investor Password".
4. Đặt investor password mới.

---

## Chọn broker (không bắt buộc)

Bạn có thể luyện tập trên máy chủ demo MetaQuotes, nhưng cũng có thể chọn broker cụ thể để:

- Giao dịch live sau này
- Có điều kiện demo tốt hơn (spread, sản phẩm)
- Được hỗ trợ phù hợp với khu vực

### Một số broker MT5 phổ biến:

**Lưu ý**: Đây không phải lời khuyên tài chính. Hãy tự tìm hiểu kỹ trước khi chọn broker.

- **IC Markets** - Phổ biến với forex và spread thấp
- **Pepperstone** - Được quản lý tốt, phù hợp cho người mới
- **OANDA** - Uy tín cao, nhận khách hàng tại Mỹ
- **XM** - Mở tài khoản đơn giản, có nhiều loại tài khoản
- **RoboForex** - Phù hợp cho giao dịch tự động
- **FxPro** - Điều kiện giao dịch demo tốt (được dùng trong ví dụ PyMT5)

### Những điều cần xem xét:

- ✅ **Quy định quản lý** - Kiểm tra broker có được FCA, ASIC, CySEC, v.v. quản lý hay không.

- ✅ **Hỗ trợ MT5** - Đảm bảo broker hỗ trợ MT5, không chỉ MT4.

- ✅ **Tài khoản demo** - Demo miễn phí, không hết hạn (dù thường sau 30 ngày tài khoản demo sẽ chuyển sang trạng thái không hoạt động).

- ✅ **Spread tốt** - Spread càng thấp thì chi phí giao dịch càng thấp.

- ✅ **Hỗ trợ khách hàng** - Hỗ trợ nhanh bằng ngôn ngữ bạn sử dụng.

---

## Tiếp theo nên làm gì?

Sau khi có tài khoản demo và nắm các kiến thức cơ bản, bạn có thể:

### 1. Thiết lập PyMT5

Làm theo hướng dẫn bắt đầu để kết nối PyMT5 với tài khoản MT5:

👉 **[Bắt đầu với PyMT5](GETTING_STARTED.md)**

### 2. Tìm hiểu kiến trúc API

PyMT5 gồm **ba lớp**, từ cấp thấp đến cấp cao. Tùy nhu cầu, bạn có thể chọn lớp để bắt đầu:

#### Lớp 1: MT5Account (nền tảng gRPC cấp thấp)
👉 **[Tổng quan MT5Account](../MT5Account/MT5Account.Master.Overview.md)**

- **Gọi gRPC trực tiếp** đến terminal MT5
- **Nền tảng của toàn bộ SDK** - các lớp khác đều dùng lớp này ở bên dưới
- Kiểm soát và tùy chỉnh tối đa
- Phù hợp nhất với: Người dùng nâng cao cần kiểm soát chi tiết

#### Lớp 2: MT5Service (wrapper tiện dụng)
👉 **[Tổng quan MT5Service](../MT5Service/MT5Service.Overview.md)**

- **Phương thức wrapper** cho các lời gọi gRPC của MT5Account
- Đơn giản hóa error-handling và phân tích response
- Dễ dùng hơn gRPC thô
- Phù hợp nhất với: Hầu hết tình huống giao dịch phổ biến

#### Lớp 3: MT5Sugar (helper cấp cao)
👉 **[Tổng quan API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- Cú pháp **syntactic sugar** và các phương thức tiện ích
- Thao tác có thể nối chuỗi, giá trị mặc định thông minh
- Trực quan và thân thiện nhất với người mới
- Phù hợp nhất với: Tạo prototype nhanh và chiến lược đơn giản

---

## Nhắc nhở quan trọng

### 🛡️ Bảo mật

- **Không bao giờ chia sẻ master password** với người khác.
- Dùng investor password cho công cụ theo dõi/phân tích.
- Bảo vệ thông tin đăng nhập (hãy dùng trình quản lý mật khẩu).

### 📊 Quản lý rủi ro

- Tài khoản demo **không có rủi ro tiền thật**, nhưng hãy rèn thói quen tốt:
  - Luôn dùng Stop Loss.
  - Không mạo hiểm quá 1-2% cho mỗi giao dịch.
  - Hiểu cách tính khối lượng vị thế.

### 🧪 Kiểm thử

- Trước tiên hãy chạy thử toàn bộ mã PyMT5 **trên demo**.
- Đánh giá chiến lược trong nhiều tuần/tháng, không chỉ vài ngày.
- Giao dịch mô phỏng (demo) không đảm bảo kết quả tương tự khi giao dịch live.

### 📚 Học hỏi

- Giao dịch cần nhiều thời gian để thành thạo.
- Tập trung học hỏi trước, đừng đặt nặng kiếm tiền.
- Tham khảo khóa học, sách và cộng đồng.

---

## Một số lệnh Python hữu ích

### Cài đặt

```bash
# Cài package PyMT5 cùng toàn bộ dependency
pip install MetaRpcMT5
```

### Chạy ví dụ

```bash
# Trước tiên, chuyển đến thư mục examples
cd examples

# Cách 1: Chạy ví dụ cụ thể theo số thứ tự
python main.py 1

# Cách 2: Dùng menu tương tác
python main.py

# Cách 3: Chạy trực tiếp file ví dụ
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### Kiểm tra môi trường

```bash
# Kiểm tra phiên bản Python (yêu cầu 3.8 trở lên)
python --version
```

---

**Sẵn sàng viết mã chưa?** Mở hướng dẫn [Bắt đầu](GETTING_STARTED.md) để kết nối PyMT5 với tài khoản MT5!

**Chúc bạn có hành trình giao dịch thuận lợi! 🚀**
