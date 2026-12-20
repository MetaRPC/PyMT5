# Async trong PyMT5 (và cách tự tạo giao diện sync)

> **PyMT5 chỉ hỗ trợ async.** Mọi phương thức của `MT5Account`, `MT5Service` và `MT5Sugar` đều là coroutine cần `await` — không có phiên bản synchronous. Trang này giải thích *lý do* và hướng dẫn cách tự bọc API async bằng giao diện synchronous nếu dự án của bạn cần.

---

## Vì sao dùng async?

SDK giao tiếp với terminal qua **gRPC**, và phần lớn thời gian chương trình chờ phản hồi mạng. `asyncio` phù hợp với cách hoạt động này:

- **Streaming diễn ra liên tục.** Tick, event giao dịch và cập nhật lãi/lỗ vị thế đến dưới dạng stream không kết thúc. Async generator (`async for`) cho phép một thread xử lý stream và vẫn phản hồi giữa các event — nếu mỗi lần cập nhật dùng lời gọi blocking, chương trình sẽ bị treo.
- **Nhiều lời gọi chạy chồng lấp.** Có thể gửi yêu cầu báo giá, lệnh và đọc thông tin tài khoản cho nhiều symbol đồng thời bằng `asyncio.gather` thay vì gọi lần lượt, nhờ đó thời gian chờ mạng được chồng lấp.
- **Không cần một thread cho mỗi kết nối.** Một event loop điều phối hàng nghìn lời gọi đang chờ mà không cần thread pool, phù hợp với bot hoặc service.
- **Phù hợp với transport.** SDK được xây trên `grpc.aio` (gRPC async), vì vậy toàn bộ hệ thống dùng chung một mô hình thực thi nhất quán.

Vì vậy SDK chỉ chọn một mô hình — async — thay vì cung cấp hai API song song.

```python
summary = await service.get_account_summary()   # ✅ phải dùng await
summary = service.get_account_summary()          # ❌ Đây là coroutine object, không phải dữ liệu
```

### Chạy async từ script thông thường

Bạn không cần framework — chỉ cần bọc coroutine đầu vào bằng `asyncio.run(...)`:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"Số dư: {summary.balance}, vốn chủ sở hữu: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

Trong Jupyter, event loop đã chạy sẵn nên bạn có thể `await` trực tiếp trong cell.

---

## Tự xây wrapper synchronous

Đôi khi bạn *bắt buộc* phải gọi từ mã synchronous — chẳng hạn trong codebase cũ, web framework sync, script REPL đơn giản hoặc thư viện cần cung cấp API blocking. Bạn có thể tự bọc PyMT5; SDK không hạn chế việc đó.

### ⚠️ Vì sao không gọi `asyncio.run()` cho từng thao tác

Mỗi lần gọi `asyncio.run()` sẽ tạo một **event loop mới** rồi đóng loop đó khi hoàn tất. Channel gRPC của SDK gắn với loop đã tạo ra nó, vì vậy bạn **không thể** kết nối bằng một lần `asyncio.run()` rồi dùng lại `account` trong lần gọi `asyncio.run()` khác — lần gọi sau chạy trên loop khác và channel sẽ lỗi.

Do đó, chỉ nên dùng `asyncio.run()` cho một coroutine **tự chứa hoàn toàn**, thực hiện kết nối, công việc cần làm và ngắt kết nối trong cùng một lượt:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

def get_balance_once() -> float:
    async def _run():
        account = await create_and_connect_mt5(load_settings())
        try:
            return (await MT5Service(account).get_account_summary()).balance
        finally:
            await account.disconnect()
    return asyncio.run(_run())   # connect + đọc dữ liệu + disconnect trong một lần chạy

balance = get_balance_once()
```

### ✅ Mẫu có thể tái sử dụng: event loop chạy liên tục trong thread nền

Để kết nối một lần rồi thực hiện **nhiều** lời gọi synchronous, hãy chạy một event loop duy nhất trong daemon thread và gửi coroutine đến đó bằng `run_coroutine_threadsafe`. Mọi thao tác — kể cả kết nối — đều chạy trên cùng loop nên channel vẫn hợp lệ:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """Gọi API async của PyMT5 từ mã synchronous thông qua một loop nền."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Gửi coroutine đến loop nền và chờ kết quả."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- cách dùng: giao diện trông như synchronous, bên dưới SDK vẫn chạy async ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # connect trên background loop
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # blocking call
print(f"Số dư: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # một blocking call khác
print(f"Đã mở lệnh #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Mỗi lời gọi `mt5.run(...)` sẽ chờ coroutine hoàn tất rồi trả về giá trị (hoặc phát sinh lại exception), nhờ vậy phần còn lại của mã có thể viết theo kiểu synchronous thông thường.

### Khi nào nên dùng, khi nào không

- **Nên dùng:** script chạy một lần, mã kết nối trong ứng dụng synchronous hoặc helper blocking nhỏ dành cho đồng nghiệp không dùng `asyncio`.
- **Không dùng cho streaming.** Stream là generator `async for`; ép chạy qua facade sync sẽ khiến caller bị chặn ở mỗi event, làm mất lợi ích của streaming. Hãy đọc stream bằng mã async.
- **Không dùng khi cần concurrency hiệu năng cao.** Async giúp các lời gọi chạy chồng lấp; wrapper sync sẽ buộc chúng chạy tuần tự trở lại. Nếu cần thông lượng cao, hãy viết async.

---

## Tóm tắt

- SDK **chỉ hỗ trợ async** — dùng `await` cho mọi lời gọi; không có phương thức sync.
- Chạy từ script bằng **`asyncio.run(main())`**; trong ứng dụng async hoặc Jupyter, `await` trực tiếp.
- Cần giao diện blocking? Tự xây wrapper: dùng `asyncio.run()` cho một lời gọi tự chứa, hoặc **wrapper loop nền chạy liên tục** (`run_coroutine_threadsafe`) để kết nối một lần và thực hiện nhiều lời gọi sync.
- Hãy viết **streaming và tác vụ concurrency cao bằng async** — đó là mục đích của mô hình này.

## Xem thêm

- [Bắt đầu](GETTING_STARTED.md) — cài đặt và kết nối lần đầu.
- [gRPC Streaming](GRPC_STREAM_MANAGEMENT.md) — đăng ký, hủy và kết nối lại.
- [Dự án đầu tiên](Your_First_Project.md) — script hoàn chỉnh có thể chạy.
