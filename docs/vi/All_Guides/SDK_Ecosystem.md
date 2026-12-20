# Hệ sinh thái SDK MetaRPC

> PyMT5 nằm ở đâu trong hệ sinh thái — và cách kết hợp với **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) để sao chép chiến lược giữa các tài khoản.

MetaRPC cung cấp hai nhóm SDK. Cả hai dùng chung **owner API key**, **transport gRPC-over-TLS** đến `*.mrpc.pro`, cùng [cổng mrpc.pro](https://mrpc.pro/explorer/mt5-client) và quy trình bắt đầu với tài khoản demo — nhưng phục vụ các mục đích khác nhau.

| Nhóm | Chức năng | Endpoint | SDK |
| ------ | --- | -------- | ---- |
| **Terminal SDK** | thao tác trên **một** tài khoản giao dịch — kết nối, đọc dữ liệu, giao dịch, streaming | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (và các bản MT4) |
| **Copier SDK** | sao chép giao dịch **giữa** các tài khoản (master → follower) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 là Terminal SDK.** Khi muốn *sao chép* hoạt động từ một tài khoản sang các tài khoản khác, hãy dùng SDK **Copier** — với Python, đó là **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## PyMT5 và PyCopier phối hợp với nhau như thế nào

|  | **PyMT5** (this SDK) | **PyCopier** |
| --- | --- | --- |
| Phạm vi | một tài khoản | **cặp** master → follower |
| Chức năng | `quick_connect`, báo giá, `buy_market_with_sltp`, stream | `start` · `list` · `pause` · `remove` copier |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Làm việc với | tick, vị thế, lệnh | tính khối lượng theo rủi ro, pause/resume, log sao chép |
| Kiểu lập trình | **async** (`await`) | **async** (`await`) |

**Tóm lại:** PyMT5 dùng để *tạo và theo dõi* giao dịch trên một tài khoản; PyCopier dùng để *phân phối* giao dịch đó đến các follower.

Cả hai đều tương thích với `asyncio` nên có thể chạy trong cùng event loop — bạn có thể điều khiển tài khoản master bằng PyMT5 và tạo copier bằng PyCopier trong cùng `async def main()`.

---

## Copier kết nối các tài khoản như thế nào

Copier đăng ký **hai** tài khoản — `master` và `slave` — mỗi tài khoản được mô tả bằng `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Trường | Ý nghĩa |
| ----- | ------- |
| `type` | loại tài khoản — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), cùng các biến thể `*_MTAPI` / `*_MRPC`. Route cần được bật trong deployment. |
| `user` | login (int) |
| `password` | mật khẩu tài khoản |
| `server` | máy chủ / cluster của broker |
| `id` | ID terminal/session đã kết nối — **chỉ bắt buộc với `CT` / `TL`**; với MT5 hãy để trống để copier kết nối bằng thông tin đăng nhập. Nếu truyền giá trị, giữ nguyên định dạng chính xác. |

> PyCopier **không có helper cầu nối GUID** (khác với một số SDK cùng hệ). Với MT4/MT5, copier tự kết nối master và slave bằng `user` / `password` / `server` — bạn **không** truyền session handle của PyMT5 vào copier.

---

## Cài đặt PyCopier

PyCopier được cài trực tiếp từ **mã nguồn** (không cần tải runtime riêng), yêu cầu Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Sau đó:

```python
from pycopier import CopierService, StartRequest, Account
```

### Owner key (`user_key`)

Copier xác thực bằng **owner API key** của bạn, truyền qua `user_key` (được gửi trong header metadata gRPC `apikey`):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` không bắt buộc và mặc định lấy giá trị từ `user_key`.
- Copier **không chấp nhận `TRIAL`** — cần owner key hợp lệ (ASCII có thể in, không chứa khoảng trắng). Gọi `CopierService.start` với key `TRIAL`/rỗng sẽ phát sinh `ValueError`, không trả về reply `ok=False`.

---

## Quy trình đầy đủ: chạy chiến lược trên master rồi sao chép sang follower

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # owner key — copier KHÔNG chấp nhận TRIAL

async def main():
    # 1 · Thao tác trên tài khoản MASTER bằng PyMT5 (Terminal SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... tạo/theo dõi giao dịch trên master như bình thường, ví dụ:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Khởi chạy copier: MASTER -> FOLLOWER (PyCopier, trên copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # hoặc "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # STRING dạng thập phân — số lot hoặc hệ số
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"copier start failed: {rep.error}")
    print(f"copier #{rep.copier_id} đang chạy")

    # 3 · Quản lý copier
    await svc.pause(rep.copier_id, True)    # tạm dừng
    await svc.pause(rep.copier_id, False)   # tiếp tục (không có resume() riêng — dùng pause(id, False))
    # await svc.remove(rep.copier_id)       # gỡ copier
    await svc.close()

asyncio.run(main())
```

### Làm tương tự bằng fluent builder (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # hoặc .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## Các thao tác chính của copier

Tất cả phương thức đều là **async** và trả về các reply object đơn giản:

| Lời gọi | Giá trị trả về | Ghi chú |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | bắt đầu sao chép từ master → slave; timeout khoảng 180 giây |
| `await svc.list()` | `ListReply(ok, copiers, error)` | mỗi `CopierSummary` có `id`, `type`/`user`/`server` của master/slave, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` để tạm dừng, `paused=False` để tiếp tục |
| `await svc.remove(copier_id)` | `SimpleReply` | xóa copier |
| `async for log in svc.stream_trade_logs(copier_id)` | stream `TradeLog` | event sao chép trực tiếp |
| `await svc.close()` | — | đóng channel client |

### Tính khối lượng theo rủi ro (`risk_type`)

| `risk_type` | Ý nghĩa của `risk_value` |
| ----------- | ------------------ |
| `LotMultiplier` (mặc định) | nhân khối lượng lot của master với hệ số này |
| `FixedLot` | luôn mở số lot này trên follower |
| `FixedBalanceMultiplier` | điều chỉnh theo tỷ lệ balance (đặt `fixed_master_balance` làm mẫu số) |

(Còn hai chính sách tính khối lượng khác nhưng không được trình bày ở đây.)

---

## Một số điểm cần lưu ý

- **`start` / `list` / `pause` / `remove` chuyển lỗi gRPC thành reply `ok=False`**; lỗi *cấu hình* (key sai/rỗng/`TRIAL`) sẽ phát sinh exception — cần xử lý cả hai trường hợp.
- **Hủy client không dừng copier trên máy chủ.** Gọi `remove()` để thực sự gỡ copier; `close()` chỉ đóng channel cục bộ.
- **Thanh toán có thể ngăn tiếp tục chạy** — lời gọi `pause(id, False)` có thể trả về `ok=False` kèm `pause_reason`.
- Wrapper cung cấp các thao tác **chính** (`start` / `list` / `pause` / `remove` và stream trade log), không bao gồm mọi REST route của service.

---

### Xem thêm

- **[PyCopier trên GitHub](https://github.com/MetaRPC/PyCopier)** — mã nguồn, ví dụ (`examples/list.py`, `examples/sizing_preview.py`) và tài liệu tham khảo.
- [Bắt đầu](./GETTING_STARTED.md) · [Dự án đầu tiên](./Your_First_Project.md) — phần PyMT5 (Terminal SDK).
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — owner key và các proto thô.
