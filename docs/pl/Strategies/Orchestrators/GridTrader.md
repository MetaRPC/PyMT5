# Orkiestrator Grid Trading

> Umieszcza sieć oczekujących zleceń stop w stałych odstępach cenowych wokół bieżącej ceny, a następnie odnawia poziom za każdym razem, gdy jego zlecenie uruchamia się i zamyka — utrzymując siatkę nienaruszoną przez cały czas działania.

!!! warning "Tylko demonstracja — nie gotowe do produkcji"
    Ten orkiestrator pokazuje ideę strategii i wywołania API za nią stojące. Rzeczywiste wdrożenie wymaga właściwego doboru wielkości pozycji, kontroli poślizgu, logowania, monitorowania i obszernego testowania. Uruchamiaj go wyłącznie na **koncie demo**.

→ Źródło: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Co robi

Buduje siatkę zleceń oczekujących w stałym odstępie pipsowym powyżej i poniżej ceny centralnej, każde z take-profit ustawionym na następny poziom. Gdy uruchomione zlecenia zamykają się na swoim TP, umieszcza nowe zlecenie z powrotem na tym poziomie, aby siatka działała dalej — idealne dla rynków w konsolidacji, oscylujących.

## Jak to działa

1. Odczytuje bieżącą cenę i oblicza poziomy siatki wokół niej (centrum).
2. Umieszcza zlecenia oczekujące — `BUY_STOP` powyżej i `SELL_STOP` poniżej dla siatki hedgingowej.
3. Odpytuje tickety zleceń/pozycji przez `stream_opened_tickets()`.
4. Gdy zlecenie poziomu uruchamia się i zamyka na TP, umieszcza nowe zlecenie z powrotem na tym poziomie.
5. Utrzymuje strukturę przez `duration_minutes`, a następnie anuluje wszystkie zlecenia oczekujące przy zamknięciu.

### Dwa tryby

- **Hedging** (dwukierunkowy): `BUY_STOP` powyżej + `SELL_STOP` poniżej — zarabia na oscylacjach w obie strony.
- **Directional** (jednokierunkowy): tylko `BUY_STOP` lub tylko `SELL_STOP` — podąża za wyraźnym trendem, mniejsza aktywność.

## Parametry

| Parametr | Typ | Domyślnie | Znaczenie |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Składanie zleceń, stream ticketów, notowania. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` dla point/digits. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` lub `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Odległość między poziomami. |
| `levels_above` | `int` | `3` | Liczba poziomów powyżej centrum. |
| `levels_below` | `int` | `3` | Liczba poziomów poniżej centrum. |
| `volume_per_level` | `float` | `0.01` | Wolumen dla każdego zlecenia. |
| `take_profit_pips` | `float \| None` | `None` | Odległość TP (`None` → użyj `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | Interwał odpytywania (ms). |
| `dry_run` | `bool` | `False` | Symuluj bez składania prawdziwych zleceń. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` uruchamia pętlę.

## Przykładowa siatka

EURUSD, centrum 1.2000, krok 20 pips, 3 powyżej / 3 poniżej (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTRUM
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

Gdy BUY na 1.2020 uruchamia się i zamyka na swoim TP (1.2040), nowy `BUY_STOP` jest umieszczany z powrotem na 1.2020.

## Uruchom

```bash
cd examples
python main.py grid          # lub: gridtrading, albo pozycja menu [13]
```

## Minimalne użycie

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType znajduje się w module orkiestratora (13_grid_trader.py)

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

## Użyte metody API

- **MT5Service:** `stream_opened_tickets()` (główna, odpytywanie), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Uwagi

- Działa najlepiej na rynkach w **konsolidacji**; silny jednokierunkowy trend będzie stale uruchamiał stopy po niewłaściwej stronie (użyj wtedy `DIRECTIONAL`).
- Używa `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` z `OrderSendRequest`; zlecenia oczekujące są anulowane przez `close_order()`.
- Śledzenie ticketów opiera się na **odpytywaniu** (`stream_opened_tickets()`), a nie na zdarzeniowym `stream_trade_updates()`.
- Zgrabne zamknięcie anuluje każde zlecenie oczekujące utworzone przez siatkę.

## Zobacz także

- [Strategie — przegląd główny](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [Streaming gRPC](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
