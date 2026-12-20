# Orkiestrator Portfolio Rebalancer

> Utrzymuje portfel wielosymbolowy przy docelowych wagach. Dobiera wielkość pozycji na podstawie equity konta, obserwuje udział każdego symbolu i handluje, aby przywrócić alokacje, gdy odchylą się poza próg.

!!! warning "Tylko demonstracja — nie gotowe do produkcji"
    Ten orkiestrator pokazuje ideę strategii i wywołania API za nią stojące. Rzeczywiste wdrożenie wymaga właściwego doboru wielkości pozycji, kontroli poślizgu, logowania, monitorowania i obszernego testowania. Uruchamiaj go wyłącznie na **koncie demo**.

→ Źródło: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Co robi

Utrzymuje docelową alokację pomiędzy kilkoma symbolami (np. EURUSD 40% / GBPUSD 30% / USDJPY 30%). Oblicza odpowiedni wolumen dla każdego celu na podstawie bieżącego equity, otwiera pozycje, a następnie monitoruje udział każdego symbolu w equity. Gdy symbol odchyli się poza `rebalance_threshold`, handluje, aby przywrócić cele.

## Jak to działa

1. Odczytuje equity konta i oblicza wolumeny poszczególnych symboli na podstawie docelowych procentów.
   *(np. equity $9,600 → EURUSD 40% ≈ 0.64 lota, GBPUSD 30% ≈ 0.48 lota)*
2. Otwiera pozycje portfela (jedną na cel).
3. Streamuje P&L przez `stream_position_profits()` i ponownie oblicza bieżący udział każdego symbolu.
4. Gdy odchylenie dowolnego symbolu przekroczy `rebalance_threshold`, wyzwala rebalans — zmniejsza nadważone symbole, dodaje do niedoważonych.
5. Działa przez `duration_minutes`, a następnie zamyka wszystkie pozycje portfela przy wyjściu.

## Parametry

| Parametr | Typ | Domyślnie | Znaczenie |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming i notowania. |
| `sugar` | `MT5Sugar` | — | Informacje o koncie, pozycje, informacje o symbolach, otwieranie/zamykanie. |
| `targets` | `list[PortfolioTarget]` | — | Docelowa alokacja (zobacz poniżej). |
| `rebalance_threshold` | `float` | `5.0` | Minimalne odchylenie %, które wyzwala rebalans. |
| `check_interval_ms` | `int` | `5000` | Jak często ponownie sprawdzać alokację (ms). |
| `dry_run` | `bool` | `False` | Loguj rebalanse bez wykonywania. |

Pola `PortfolioTarget`: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` lub `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` uruchamia pętlę.

## Przykładowy scenariusz

Cel EURUSD 40% / GBPUSD 30% / USDJPY 30%. Po ruchach cen: EURUSD odchyla się do 50% (+10%), GBPUSD i USDJPY do 25% każdy (−5%). Rebalans → zmniejsz EURUSD, dodaj do GBPUSD i USDJPY → z powrotem do 40/30/30.

## Uruchom

```bash
cd examples
python main.py rebalancer    # lub: portfolio, albo pozycja menu [15]
```

## Minimalne użycie

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget znajduje się w module orkiestratora (15_portfolio_rebalancer.py)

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

## Użyte metody API

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (zamykanie pozycji przez `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Uwagi

- Wolumeny są obliczane na podstawie equity i docelowych procentów, więc pozycje demo mogą być dość duże (często 0.5–1.0 lota każda); obowiązuje limit bezpieczeństwa 5.0 lotów.
- Demo jest **kompatybilne z DEMO**: używa prostego szacunku depozytu (≈ $6,000 na lot) i pomija `order_check()` / `order_calc_margin()`.
- Wszystkie pozycje portfela są zamykane automatycznie, gdy działanie się kończy.

## Zobacz także

- [Strategie — przegląd główny](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
