# Orchestrator trailing stop (Trailing Stop)

> Tự động quản lý trailing stop-loss và đóng lệnh thông minh. Orchestrator mở position thử nghiệm, theo dõi chúng theo thời gian thực và dời stop-loss lại gần giá hơn để khóa lợi nhuận — đồng thời đóng position bị đình trệ hoặc thua lỗ.

!!! warning "Chỉ để minh họa — chưa sẵn sàng cho production"
    Orchestrator này minh họa ý tưởng strategy và các API call liên quan. Khi triển khai thực tế cần có position sizing phù hợp, kiểm soát slippage, logging, monitoring và kiểm thử kỹ lưỡng. Chỉ chạy trên **tài khoản demo**.

→ Mã nguồn: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Chức năng

Duy trì stop-loss bảo vệ phía sau position đang có lời để khi giá đảo chiều, bạn giữ lại phần lớn lợi nhuận thay vì để mất hết. Orchestrator còn áp dụng hai điều kiện thoát an toàn: giới hạn lỗ cứng và thời gian chờ tối đa nếu strategy không hoạt động như dự kiến.

Nó **chỉ quản lý các position do chính nó mở** (theo dõi bằng ticket), nên không tác động đến những position khác trong tài khoản.

## Cách hoạt động

1. Tự động mở 2 position thử nghiệm (BUY + SELL, mỗi position `0.01` lot).
2. Mỗi giây nhận P&L trực tiếp của chúng qua `stream_position_profits()`.
3. **Kiểm tra điều kiện tự đóng** (ở mỗi lần cập nhật):
   - khoản lỗ vượt `max_loss_pips` → đóng ngay;
   - lợi nhuận chưa đạt `activation_profit_pips` trong `max_wait_minutes` → đóng.
4. **Kích hoạt trailing** (lợi nhuận ≥ `activation_profit_pips`):
   - stop bắt đầu bám theo giá, cách giá một khoảng `trail_distance_pips`;
   - stop chỉ dịch chuyển theo hướng có lợi (không bao giờ nới lỏng).
5. Cứ 30 giây in trạng thái chi tiết kèm đồng hồ đếm ngược.
6. Chạy trong `duration_minutes`, sau đó in tổng kết P&L.

## Tham số

| Tham số | Kiểu | Mặc định | Ý nghĩa |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Facade có kiểu dữ liệu, dùng cho streaming, báo giá và `modify_order`. |
| `sugar` | `MT5Sugar` | — | Helper cấp cao (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Khoảng cách giữa giá và stop khi trailing đã kích hoạt. |
| `activation_profit_pips` | `float` | `30.0` | Mức lợi nhuận tối thiểu để bật trailing. |
| `update_interval_ms` | `int` | `1000` | Tần suất position stream gửi dữ liệu (ms). |
| `symbols` | `list \| None` | `None` | Chỉ giới hạn ở các symbol này (`None` = tất cả). |
| `dry_run` | `bool` | `False` | Ghi log hành động dự kiến mà không sửa order. |
| `max_wait_minutes` | `float` | `2.0` | Tự đóng nếu trailing không kích hoạt trong khoảng thời gian này. |
| `max_loss_pips` | `float` | `50.0` | Tự đóng khi khoản lỗ vượt mức này. |
| `managed_tickets` | `list \| None` | `None` | Chỉ quản lý các ticket này (`None` = mọi position). |

`await start(duration_minutes=3.0, cancellation_event=None)` chạy vòng lặp.

## Tình huống ví dụ

BUY EURUSD tại 1.2000 — trailing 20 pip, kích hoạt ở 30 pip lợi nhuận, lỗ tối đa 50 pip, chờ tối đa 2 phút.

- **Có lời:** giá → 1.2040 (+40p), trailing kích hoạt, SL đặt tại 1.2020. Giá → 1.2060 (+60p), SL → 1.2040. Giá đảo chiều về 1.2038 → SL tại 1.2040 được khớp = **khóa được +40 pip**.
- **Không kích hoạt:** giá dao động ±10p trong 2 phút (không đạt +30p) → tự đóng gần mức hòa vốn.
- **Lỗ lớn:** giá giảm xuống 1.1950 (−50p) → tự đóng tại giới hạn lỗ.

## Chạy

```bash
cd examples
python main.py trailing      # hoặc: trailingstop, hoặc chọn mục [11] trong menu
```

## Cách dùng tối thiểu

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = TrailingStopOrchestrator(
        service, sugar,
        trail_distance_pips=20.0,
        activation_profit_pips=30.0,
        max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## API method được sử dụng

- **MT5Service:** `stream_position_profits()` (chức năng chính), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Ghi chú

- Stop chỉ dịch chuyển theo hướng có lợi — giúp khóa lợi nhuận và không làm tăng rủi ro.
- Kích thước pip được tính theo từng symbol: với symbol có 3/5 chữ số, 1 pip = 10 point.
- Streaming mỗi 1 giây giúp giảm độ trễ; `Ctrl+C` khởi động quá trình dừng an toàn thông qua cancellation event.
- `dry_run=True` ghi log mọi thao tác sửa/đóng dự kiến mà không tác động đến tài khoản — có thể dùng để quan sát logic an toàn.

## Xem thêm

- [Strategies — Tổng quan chính](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
