# Orchestrator quản lý rủi ro (Risk Manager)

> Công cụ giám sát tài khoản theo thời gian thực: theo dõi tình trạng tài khoản và **đóng tất cả position** ngay khi bất kỳ giới hạn rủi ro nào bị vượt — drawdown, khoản lỗ trong ngày, margin level hoặc số lượng position.

!!! warning "Chỉ để minh họa — chưa sẵn sàng cho production"
    Orchestrator này minh họa ý tưởng strategy và các API call liên quan. Khi triển khai thực tế cần có risk management toàn diện, error-handling, logging, monitoring và kiểm thử kỹ lưỡng. Chỉ chạy trên **tài khoản demo**.

→ Mã nguồn: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Chức năng

Ghi nhận balance ban đầu, sau đó theo dõi **tất cả** position đang mở theo thời gian thực. Nếu vượt bất kỳ ngưỡng nào đã cấu hình, orchestrator lập tức đóng mọi position để bảo vệ tài khoản khỏi drawdown tăng mạnh, margin call và dùng đòn bẩy quá mức. Khác với các orchestrator khác, nó giám sát toàn tài khoản thay vì quản lý một strategy riêng.

## Cách hoạt động

1. Tự mở 2 position thử nghiệm (BUY + SELL, mỗi position `0.01` lot) cho bản demo.
2. Ghi nhận balance ban đầu của tài khoản.
3. Nhận P&L của tất cả position qua `stream_position_profits()`.
4. Khoảng mỗi 10 giây, in ra: drawdown hiện tại, P&L trong ngày (%), margin level, số position đang mở và tổng P&L.
5. **Bảo vệ tự động** — đóng toàn bộ position nếu vượt bất kỳ giới hạn nào:
   - drawdown > `max_drawdown_percent`;
   - khoản lỗ trong ngày > `max_daily_loss_percent`;
   - margin level < `min_margin_level`;
   - số position đang mở > `max_positions`.
6. Ghi log từng lần vi phạm và đóng lệnh, sau đó in báo cáo rủi ro cuối cùng. Khi thoát, các position thử nghiệm sẽ được dọn dẹp.

## Tham số

Constructor nhận `service` và một `RiskLimits` tùy chọn:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

Các field của `RiskLimits`:

| Field | Kiểu | Mặc định | Ý nghĩa |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Đóng tất cả nếu equity giảm quá mức này so với balance ban đầu. |
| `max_daily_loss_percent` | `float` | `5.0` | Đóng tất cả nếu khoản lỗ hôm nay vượt mức này. |
| `min_margin_level` | `float` | `150.0` | Đóng tất cả nếu margin level giảm dưới mức này (%). |
| `max_positions` | `int` | `10` | Đóng tất cả nếu số position đang mở vượt mức này. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Dành cho position sizing theo từng giao dịch trong tương lai. |

`await start(duration_minutes=3.0)` chạy bộ giám sát. (Mục trong menu gọi wrapper `run_risk_manager_example()` của module.)

## Tình huống ví dụ

- **Drawdown:** bắt đầu với $10,000, giới hạn 10%. Equity còn $8,900 (−11%) → đóng cả 3 position.
- **Khoản lỗ trong ngày:** giới hạn 5% ($500). Hôm nay lỗ −$550 (−5.5%) → đóng tất cả.
- **Ngăn margin call:** margin level 140% < 150% → đóng lệnh để giải phóng margin.
- **Giới hạn position:** đang mở 12 > 10 → đóng tất cả.

## Chạy

```bash
cd examples
python main.py risk          # hoặc: riskmanager, hoặc chọn mục [14] trong menu
```

## Cách dùng tối thiểu

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits nằm trong module orchestrator (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # nới giới hạn
        max_daily_loss_percent=3.0,  # giới hạn lỗ trong ngày chặt hơn
        min_margin_level=200.0,      # vùng đệm margin cao hơn
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## API method được sử dụng

- **MT5Service:** `stream_position_profits()` (chức năng chính), `get_opened_orders()`, `get_account_summary()`, `close_order()` (đóng hàng loạt khi vượt giới hạn qua `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` — chỉ được helper của bản demo dùng để mở position thử nghiệm (bản thân orchestrator chỉ nhận `service`).

## Ghi chú

- Đây là cơ chế bảo vệ toàn tài khoản — tác động đến **mọi** position đang mở, không chỉ những position do orchestrator mở (ngoại trừ phần dọn dẹp các giao dịch thử nghiệm của chính bản demo).
- Các ngưỡng được kiểm tra ở mỗi lần cập nhật stream, vì vậy khi vượt ngưỡng, lệnh đóng sẽ được kích hoạt gần như ngay lập tức.
- Có thể kết hợp với bất kỳ orchestrator nào khác trong runner của bạn để bổ sung lớp bảo vệ.

## Xem thêm

- [Strategies — Tổng quan chính](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
