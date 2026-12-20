# Orchestrator tăng dần vị thế (Position Scaler)

> Tăng volume cho position hiện có tại các mức giá định trước — theo kiểu **pyramiding** khi position đang có lời hoặc **averaging** khi position đang lỗ — đồng thời tuân thủ giới hạn tổng volume.

!!! warning "Chỉ để minh họa — chưa sẵn sàng cho production"
    Orchestrator này minh họa ý tưởng strategy và các API call liên quan. Khi triển khai thực tế cần có position sizing phù hợp, kiểm soát slippage, logging, monitoring và kiểm thử kỹ lưỡng. Chỉ chạy trên **tài khoản demo**.

→ Mã nguồn: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Chức năng

Tăng quy mô một position cơ sở theo từng bước. Mỗi khi giá chạm mức tiếp theo đã cấu hình, orchestrator sẽ bổ sung một phần volume và ghi nhận mức đó đã được kích hoạt (để không cộng volume lần thứ hai ở cùng mức). Tổng mức phơi nhiễm luôn được giới hạn ở `max_total_volume`.

## Cách hoạt động

1. Chọn một position cơ sở (nếu không truyền position, chương trình sẽ tự mở position thử nghiệm) và nhận P&L qua `stream_position_profits()`.
2. Ở mỗi lần cập nhật, tính lãi/lỗ theo pip so với các mức `scale_levels_pips` đã cấu hình.
3. Khi giá chạm một mức, bổ sung volume bằng `scale_volume_percent` của volume cơ sở — miễn là tổng mới không vượt `max_total_volume` và margin cho phép.
4. Mỗi mức chỉ kích hoạt **một lần**. Thanh tiến độ trực tiếp và trạng thái định kỳ hiển thị tổng volume cùng số mức đã scale.

### Hai chế độ

- **Pyramiding** (theo xu hướng): tăng position đang **có lời** tại các mức `+30/+60/+90` pip. Rủi ro thấp hơn, nhưng cần xu hướng thực sự.
- **Averaging** (hồi quy về trung bình): tăng position đang **thua lỗ** tại các mức `−30/−60/−90` pip. Rủi ro cao hơn — cần đặt giới hạn chặt chẽ.

## Tham số

| Tham số | Kiểu | Mặc định | Ý nghĩa |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming, báo giá và tóm tắt tài khoản. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, helper margin và symbol, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` hoặc `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Các mức pip tại đó sẽ tăng volume. |
| `scale_volume_percent` | `float` | `50.0` | Phần trăm volume cơ sở được cộng ở mỗi mức. |
| `max_total_volume` | `float` | `0.50` | Giới hạn cứng cho tổng volume (lot). |
| `update_interval_ms` | `int` | `1000` | Khoảng thời gian cập nhật position stream (ms). |
| `dry_run` | `bool` | `False` | Mô phỏng việc tăng volume mà không thực thi. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` chạy vòng lặp. Nếu bỏ qua `base_ticket`, chương trình demo sẽ tự mở các position thử nghiệm.

## Tình huống ví dụ (pyramiding)

BUY EURUSD tại 1.2000, volume cơ sở `0.10`, các mức `+30/+60/+90`, cộng 50% (`0.05`) ở mỗi mức, giới hạn `0.30`:

- giá → 1.2030 (+30p) → cộng 0.05 → tổng 0.15
- giá → 1.2060 (+60p) → cộng 0.05 → tổng 0.20
- giá → 1.2090 (+90p) → cộng 0.05 → tổng 0.25

## Chạy

```bash
cd examples
python main.py scaler        # hoặc: positionscaler, hoặc chọn mục [12] trong menu
```

## Cách dùng tối thiểu

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType nằm trong module orchestrator (12_position_scaler.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = PositionScalerOrchestrator(
        service, sugar,
        scale_type=ScaleType.PYRAMIDING,
        scale_levels_pips=[30.0, 60.0, 90.0],
        scale_volume_percent=50.0,
        max_total_volume=0.30,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## API method được sử dụng

- **MT5Service:** `stream_position_profits()` (chức năng chính), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Ghi chú

- Luôn tuân thủ `max_total_volume` và kiểm tra free margin trước khi tăng volume.
- **Averaging** tăng position đang thua lỗ nên là chế độ rủi ro cao hơn; hãy đặt `max_total_volume` thật chặt.
- Bản demo mở 2 position thử nghiệm nhỏ, dùng position đầu làm cơ sở và position thứ hai làm dự phòng; khi thoát chỉ đóng **các position thử nghiệm do chính nó mở**.

## Xem thêm

- [Strategies — Tổng quan chính](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
