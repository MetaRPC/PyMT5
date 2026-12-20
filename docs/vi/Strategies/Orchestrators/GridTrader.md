# Orchestrator giao dịch theo lưới (Grid Trader)

> Đặt một mạng lưới pending stop order tại các bước giá cố định quanh giá hiện tại, sau đó đặt lại một mức mỗi khi order ở mức đó được khớp và đóng — nhờ vậy lưới vẫn được duy trì trong suốt thời gian chạy.

!!! warning "Chỉ để minh họa — chưa sẵn sàng cho production"
    Orchestrator này minh họa ý tưởng strategy và các API call liên quan. Khi triển khai thực tế cần có position sizing phù hợp, kiểm soát slippage, logging, monitoring và kiểm thử kỹ lưỡng. Chỉ chạy trên **tài khoản demo**.

→ Mã nguồn: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Chức năng

Tạo lưới pending order với bước pip cố định phía trên và phía dưới mức giá trung tâm; mỗi order có take-profit ở mức kế tiếp. Khi order được khớp và đóng tại TP, orchestrator đặt một order mới ở lại mức đó để lưới tiếp tục hoạt động — phù hợp với thị trường đi ngang, dao động.

## Cách hoạt động

1. Đọc giá hiện tại và tính các mức của lưới quanh giá đó (mức trung tâm).
2. Đặt pending order — `BUY_STOP` phía trên và `SELL_STOP` phía dưới trong chế độ hedging.
3. Theo dõi ticket của order/position qua `stream_opened_tickets()`.
4. Khi order ở một mức được kích hoạt rồi đóng tại TP, đặt order mới trở lại mức đó.
5. Duy trì lưới trong `duration_minutes`, sau đó hủy tất cả pending order khi dừng.

### Hai chế độ

- **Hedging** (hai chiều): `BUY_STOP` phía trên + `SELL_STOP` phía dưới — có thể thu lợi từ dao động theo cả hai hướng.
- **Directional** (một chiều): chỉ dùng `BUY_STOP` hoặc `SELL_STOP` — đi theo xu hướng rõ ràng với tần suất hoạt động thấp hơn.

## Tham số

| Tham số | Kiểu | Mặc định | Ý nghĩa |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Đặt order, stream ticket và lấy báo giá. |
| `sugar` | `MT5Sugar` | — | Dùng `get_symbol_info()` để lấy point/digits. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` hoặc `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Khoảng cách giữa các mức. |
| `levels_above` | `int` | `3` | Số mức phía trên tâm lưới. |
| `levels_below` | `int` | `3` | Số mức phía dưới tâm lưới. |
| `volume_per_level` | `float` | `0.01` | Volume của mỗi order. |
| `take_profit_pips` | `float \| None` | `None` | Khoảng cách đến TP (`None` → dùng `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | Khoảng thời gian polling (ms). |
| `dry_run` | `bool` | `False` | Mô phỏng mà không đặt order thật. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` chạy vòng lặp.

## Ví dụ về lưới

EURUSD, tâm 1.2000, bước 20 pip, 3 mức phía trên / 3 mức phía dưới (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

Khi lệnh BUY tại 1.2020 được kích hoạt và đóng tại TP (1.2040), một `BUY_STOP` mới sẽ được đặt lại tại 1.2020.

## Chạy

```bash
cd examples
python main.py grid          # hoặc: gridtrading, hoặc chọn mục [13] trong menu
```

## Cách dùng tối thiểu

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType nằm trong module orchestrator (13_grid_trader.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = GridTradingOrchestrator(
        service, sugar,
        grid_type=GridType.HEDGING,
        grid_step_pips=20.0,
        levels_above=3,
        levels_below=3,
        volume_per_level=0.01,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## API method được sử dụng

- **MT5Service:** `stream_opened_tickets()` (chức năng chính, polling), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Ghi chú

- Hoạt động tốt nhất trong thị trường **đi ngang**; nếu xu hướng một chiều mạnh, giá có thể liên tục chạm stop ở phía ngược lại (khi đó hãy dùng `DIRECTIONAL`).
- Sử dụng `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` cùng `OrderSendRequest`; hủy pending order bằng `close_order()`.
- Theo dõi ticket bằng **polling** (`stream_opened_tickets()`), không phải bằng event trong `stream_trade_updates()`.
- Khi dừng an toàn, orchestrator hủy tất cả pending order do lưới tạo ra.

## Xem thêm

- [Strategies — Tổng quan chính](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
