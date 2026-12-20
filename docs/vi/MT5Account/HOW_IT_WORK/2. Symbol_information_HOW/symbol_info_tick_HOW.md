## symbol_info_tick — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức bất đồng bộ cấp thấp `symbol_info_tick()` để lấy tick hiện tại của mã giao dịch và **tự xác thực dữ liệu thị trường trước khi giao dịch**.

Tick là thông tin thị trường mới nhất hiện có (Bid, Ask, time, v.v.). Bản thân tick không đảm bảo dữ liệu phù hợp để giao dịch, vì vậy ví dụ này cũng minh họa cách ứng dụng tự xác thực dữ liệu.

---

## Chữ ký phương thức

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* Phương thức bất đồng bộ và được gọi bằng `await`
* `symbol` — tên mã giao dịch
* Phương thức trả về object chứa tick mới nhất đã biết
* Phương thức không kiểm tra tính chính xác của dữ liệu

---

## 🧩 Ví dụ mã — Xác thực tick trước khi giao dịch

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Giá không hợp lệ: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread không hợp lệ: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick đã quá cũ: {age} giây")
                return False

        print("Tick đã vượt qua bước xác thực")
        return True

    except Exception as e:
        print(f"Lỗi xác thực: {e}")
        return False
```

Ví dụ này minh họa bước kiểm tra an toàn thường được thực hiện **trước khi gửi lệnh giao dịch**.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Lấy tick mới nhất

```python
tick = await account.symbol_info_tick(symbol)
```

Ở bước này:

* một lời gọi bất đồng bộ được thực hiện
* terminal trả về tick mới nhất đã biết của mã giao dịch
* object `tick` chứa giá và thời gian

Phương thức trả về dữ liệu "nguyên trạng", không diễn giải.

---

### 2️⃣ Kiểm tra giá Bid và Ask

```python
if tick.bid <= 0 or tick.ask <= 0:
```

Kiểm tra xem giá có hợp lệ hay không:

* giá trị `<= 0` cho biết không có báo giá hợp lệ
* không thể dùng dữ liệu như vậy để giao dịch

---

### 3️⃣ Kiểm tra spread

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

Ở đây kiểm tra tính hợp lý của các mức giá:

* Ask phải lớn hơn Bid
* spread phải là số dương

---

### 4️⃣ Kiểm tra độ mới của tick

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

Thời gian của tick được so sánh với thời gian hiện tại:

* `tick.time_utc` — Unix timestamp
* tuổi của tick được tính bằng giây

---

```python
if age > 10:
```

Ví dụ này áp dụng quy tắc tùy chỉnh:

* tick cũ hơn 10 giây được xem là không phù hợp để giao dịch

Đây không phải quy tắc của API mà là quyết định do mã ứng dụng đặt ra.

---

### 5️⃣ Xác thực thành công

```python
print("Tick đã vượt qua bước xác thực")
return True
```

Nếu vượt qua tất cả bước kiểm tra, tick được xem là hợp lệ.

---

### 6️⃣ Xử lý error

```python
except Exception:
    return False
```

Bất kỳ error nào xảy ra khi lấy hoặc kiểm tra tick đều khiến ứng dụng không cho phép giao dịch.

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`symbol_info_tick()`**:

* trả về tick mới nhất
* không kiểm tra tính hợp lệ của tick
* không đánh giá độ mới của dữ liệu

**`validate_tick()`**:

* kiểm tra giá
* kiểm tra spread
* kiểm tra tuổi của tick
* quyết định có cho phép giao dịch hay không

---

## Tóm tắt

Ví dụ này minh họa quy trình cơ bản khi làm việc với API cấp thấp:

> **dữ liệu cấp thấp → kiểm tra tùy chỉnh → quyết định giao dịch**

Phương thức `symbol_info_tick()` cung cấp dữ liệu thị trường thô; toàn bộ logic diễn giải và xác thực dữ liệu do ứng dụng đảm nhiệm.
