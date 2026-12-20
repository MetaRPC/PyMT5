## symbol_info_session_trade — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách xác định **mã giao dịch có được phép giao dịch vào thời điểm hiện tại hay không** bằng phương thức bất đồng bộ cấp thấp `symbol_info_session_trade()`.

Khác với phiên báo giá, phiên giao dịch trả lời một câu hỏi khác:

> *Ngay lúc này, bạn có thể **mở và đóng giao dịch** với mã giao dịch này không?*

Đây là bước kiểm tra an toàn thường dùng trước khi gửi order.

---

## Chữ ký phương thức

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* Phương thức bất đồng bộ và được gọi bằng `await`
* `symbol` — tên mã giao dịch
* `day_of_week` — ngày trong tuần cần kiểm tra phiên giao dịch
* `session_index` — chỉ số phiên giao dịch trong ngày (bắt đầu từ `0`)
* Phương thức trả về object chứa thời điểm bắt đầu và kết thúc phiên giao dịch

---

## 🧩 Ví dụ mã — Kiểm tra hiện tại có được phép giao dịch không

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # Chủ nhật
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

Trong ví dụ này, phương thức được dùng để kiểm tra **một phiên giao dịch duy nhất** tại thời điểm hiện tại.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Xác định ngày hiện tại trong tuần

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

Ở đây, dữ liệu được chuẩn bị cho lời gọi API.

* `datetime.weekday()` trả về số từ `0` (thứ Hai) đến `6` (Chủ nhật)
* Enum `DayOfWeek` trong MT5 quy ước:

  * `0` — Chủ nhật
  * `1` — thứ Hai
  * …

Đoạn mã chuyển giá trị sang định dạng mà phương thức `symbol_info_session_trade()` yêu cầu.

---

### 2️⃣ Truy vấn phiên giao dịch

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

Ở bước này, một lời gọi bất đồng bộ được thực hiện.

Phương thức trả lời câu hỏi:

> *Ngày này mã giao dịch có phiên giao dịch chỉ số 0 hay không?*

Nếu phiên tồn tại:

* phương thức trả về object chứa thời điểm bắt đầu và kết thúc phiên giao dịch

Nếu phiên không tồn tại:

* máy chủ trả về error
* luồng thực thi chuyển tới block `except`

---

### 3️⃣ Chuyển thời gian hiện tại sang định dạng API

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

Thời gian phiên giao dịch được trả về dưới dạng **số giây tính từ đầu ngày**.

Để so sánh chính xác thời gian hiện tại với ranh giới phiên, thời gian hiện tại cũng được chuyển sang cùng định dạng.

---

### 4️⃣ Kiểm tra thời gian có nằm trong phiên không

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

Đây là bước kiểm tra chính trong ví dụ.

* nếu thời gian hiện tại nằm trong phiên giao dịch
* giao dịch được xem là khả dụng

Nếu thời gian hiện tại nằm ngoài khoảng này, thị trường không mở giao dịch trong phiên đó.

---

### 5️⃣ Xử lý khi không có phiên giao dịch

```python
except Exception:
    return False
```

Nếu:

* phiên giao dịch không tồn tại
* ngày đó không có giao dịch
* không có phiên mang chỉ số đã yêu cầu

Hàm trả về `False`.

Không có phiên giao dịch được xem là tình huống bình thường.

---

## Tóm tắt

Trong ví dụ này, `symbol_info_session_trade()` được dùng để kiểm tra mã giao dịch có được phép giao dịch vào thời điểm hiện tại hay không.

Phương thức trả về ranh giới thời gian của một phiên giao dịch; logic xác định thời gian hiện tại, so sánh và diễn giải kết quả được thực hiện ở phía mã ứng dụng.
