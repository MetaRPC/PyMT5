# Strategies — Tổng quan chính

> Trang tổng quan nhanh: PyMT5 SDK cung cấp những orchestrator nào, cách chọn, cách chạy và liên kết đến tài liệu chi tiết của từng strategy.

---

!!! warning "Chỉ nhằm mục đích học tập và minh họa"
    Tất cả orchestrator ở đây đều là **ví dụ minh họa**, giới thiệu PyMT5 API và làm mẫu để bạn tự xây dựng strategy. Chúng **chưa sẵn sàng cho môi trường production**: phân tích thị trường còn đơn giản, biện pháp kiểm soát rủi ro ở mức tối thiểu và logic thực thi cơ bản (không xử lý slippage hay phát hiện điều kiện bất lợi).

    **Chỉ dùng tài khoản demo.** Trước khi giao dịch thật: hãy hiểu từng dòng, backtest, forward-test trên tài khoản demo trong thời gian dài, bổ sung risk management thực tế và monitoring/alerting. Giao dịch có rủi ro thua lỗ đáng kể; bạn tự chịu trách nhiệm với các quyết định của mình.

---

## Các orchestrator

Cả năm orchestrator đều nằm trong [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) và có thể chạy từ menu tương tác (`examples/main.py`).

| # | Strategy | Chức năng | Phù hợp nhất với | Lệnh chạy |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | Dời stop-loss theo lệnh đang có lời; tự đóng các lệnh bị đình trệ hoặc thua lỗ. | Để lợi nhuận tiếp tục tăng trong khi vẫn kiểm soát rủi ro | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Tăng volume tại các mức giá — theo kiểu pyramiding hoặc averaging — nhưng không vượt giới hạn volume. | Tăng dần position theo một xu hướng | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Đặt lưới pending order và bổ sung các mức sau khi lệnh được khớp. | Thị trường đi ngang hoặc dao động | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Giám sát toàn tài khoản; đóng mọi lệnh khi vượt giới hạn. | Bảo vệ tài khoản | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Duy trì tỷ trọng mục tiêu cho danh mục gồm nhiều symbol. | Danh mục nhiều symbol | `python main.py rebalancer` |

## Chọn theo mục tiêu

- **Bảo vệ position đang có lời** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Tăng position từng bước** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Tự động giao dịch trong vùng giá đi ngang** → [Grid Trader](Orchestrators/GridTrader.md)
- **Áp dụng giới hạn rủi ro cấp tài khoản** → [Risk Manager](Orchestrators/RiskManager.md)
- **Giữ nhiều symbol theo tỷ trọng cố định** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Orchestrator trong SDK

Orchestrator nằm trên API ba lớp: đây là các lớp Python thông thường điều khiển `MT5Service` và `MT5Sugar`:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  vòng lặp async, stream P&L của position, ra quyết định và giao dịch
        ▼
MT5Sugar      helper cấp cao  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    facade có kiểu dữ liệu  (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    gRPC cấp thấp
```

Mỗi orchestrator chạy **async**, theo dõi position bằng một phương thức streaming (phần lớn dùng `stream_position_profits()`) và dừng an toàn khi nhận `Ctrl+C` thông qua cancellation event. Xem [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) để tìm hiểu cơ chế streaming.

## Quy trình chạy thường dùng

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) kết nối
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) cấu hình và chạy một orchestrator
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) ngắt kết nối
    await account.disconnect()

asyncio.run(main())
```

Cách nhanh nhất để thử các orchestrator là dùng menu:

```bash
cd examples
python main.py              # menu tương tác
python main.py trailing     # hoặc chạy trực tiếp: trailing / scaler / grid / risk / rebalancer
```

## Hành vi dùng chung

- **An toàn cho tài khoản demo:** mỗi ví dụ tự mở các position thử nghiệm nhỏ và khi thoát chỉ đóng **những position đó**.
- **Pip và point:** kích thước pip được tính theo từng symbol (với symbol có 3/5 chữ số, 1 pip = 10 point).
- **Dry run:** phần lớn orchestrator nhận `dry_run=True` để ghi lại các giao dịch dự kiến mà không tác động đến tài khoản.
- **Dừng an toàn:** `Ctrl+C` hủy stream và dọn các pending order/position.

---

## Tài liệu liên quan

- [MT5Account — Tổng quan chính](../MT5Account/MT5Account.Master.Overview.md) — gRPC API cấp thấp.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — các method wrapper có kiểu dữ liệu.
- [MT5Sugar — Tổng quan chính](../MT5Sugar/MT5Sugar.Master.Overview.md) — helper cấp cao.
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — subscription và cancellation.
- [Sync và Async](../All_Guides/SYNC_VS_ASYNC.md) — các mẫu async.
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — tự viết strategy.

## Chuyển nhanh đến tài liệu

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
