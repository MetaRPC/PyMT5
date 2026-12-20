# Orchestrator tái cân bằng danh mục (Portfolio Rebalancer)

> Duy trì tỷ trọng mục tiêu cho danh mục gồm nhiều symbol. Orchestrator tính volume position dựa trên equity của tài khoản, theo dõi tỷ trọng từng symbol và giao dịch để đưa phân bổ về mức mục tiêu khi sai lệch vượt ngưỡng.

!!! warning "Chỉ để minh họa — chưa sẵn sàng cho production"
    Orchestrator này minh họa ý tưởng strategy và các API call liên quan. Khi triển khai thực tế cần có position sizing phù hợp, kiểm soát slippage, logging, monitoring và kiểm thử kỹ lưỡng. Chỉ chạy trên **tài khoản demo**.

→ Mã nguồn: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Chức năng

Duy trì tỷ trọng mục tiêu giữa một số symbol (ví dụ: EURUSD 40% / GBPUSD 30% / USDJPY 30%). Orchestrator tính volume phù hợp cho từng mục tiêu dựa trên equity hiện tại, mở các position rồi theo dõi tỷ trọng equity của mỗi symbol. Nếu tỷ trọng lệch quá `rebalance_threshold`, nó sẽ giao dịch để đưa tỷ trọng về mục tiêu.

## Cách hoạt động

1. Đọc equity của tài khoản và tính volume cho từng symbol theo tỷ lệ mục tiêu.
   *(ví dụ: equity $9,600 → EURUSD 40% ≈ 0.64 lot, GBPUSD 30% ≈ 0.48 lot)*
2. Mở các position trong danh mục (mỗi mục tiêu một position).
3. Nhận P&L qua `stream_position_profits()` và tính lại tỷ trọng hiện tại của từng symbol.
4. Khi độ lệch của bất kỳ symbol nào vượt `rebalance_threshold`, thực hiện rebalance — giảm tỷ trọng ở các symbol đang vượt mục tiêu và tăng ở các symbol thấp hơn mục tiêu.
5. Chạy trong `duration_minutes`, sau đó đóng mọi position thuộc danh mục khi thoát.

## Tham số

| Tham số | Kiểu | Mặc định | Ý nghĩa |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming và báo giá. |
| `sugar` | `MT5Sugar` | — | Thông tin tài khoản, position, symbol và thao tác mở/đóng. |
| `targets` | `list[PortfolioTarget]` | — | Tỷ trọng mục tiêu (xem bên dưới). |
| `rebalance_threshold` | `float` | `5.0` | Độ lệch tối thiểu (%) để kích hoạt rebalance. |
| `check_interval_ms` | `int` | `5000` | Khoảng thời gian giữa các lần kiểm tra lại tỷ trọng (ms). |
| `dry_run` | `bool` | `False` | Ghi log các lần rebalance mà không thực thi. |

Các field của `PortfolioTarget`: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` hoặc `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` chạy vòng lặp.

## Tình huống ví dụ

Tỷ trọng mục tiêu: EURUSD 40% / GBPUSD 30% / USDJPY 30%. Sau khi giá biến động: EURUSD tăng lên 50% (+10%), GBPUSD và USDJPY còn 25% mỗi symbol (−5%). Rebalance sẽ giảm EURUSD, tăng GBPUSD và USDJPY, đưa tỷ trọng về 40/30/30.

## Chạy

```bash
cd examples
python main.py rebalancer    # hoặc: portfolio, hoặc chọn mục [15] trong menu
```

## Cách dùng tối thiểu

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget nằm trong module orchestrator (15_portfolio_rebalancer.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    targets = [
        PortfolioTarget("EURUSD", 40.0, "BUY"),
        PortfolioTarget("GBPUSD", 30.0, "BUY"),
        PortfolioTarget("USDJPY", 30.0, "BUY"),
    ]
    orch = PortfolioRebalancerOrchestrator(
        service, sugar,
        targets=targets,
        rebalance_threshold=5.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## API method được sử dụng

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (đóng position qua `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Ghi chú

- Volume được tính từ equity và tỷ lệ mục tiêu, vì vậy position demo có thể khá lớn (thường 0.5–1.0 lot mỗi position); có áp dụng giới hạn an toàn 5.0 lot.
- Ví dụ tương thích với **DEMO**: dùng ước tính margin đơn giản (≈ $6,000 mỗi lot) và bỏ qua `order_check()` / `order_calc_margin()`.
- Tất cả position trong danh mục sẽ tự động được đóng khi chương trình kết thúc.

## Xem thêm

- [Strategies — Tổng quan chính](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
