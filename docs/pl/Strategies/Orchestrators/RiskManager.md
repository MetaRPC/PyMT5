# Orkiestrator Risk Manager

> Strażnik konta w czasie rzeczywistym: obserwuje kondycję konta i **zamyka wszystko** w momencie przekroczenia dowolnego limitu ryzyka — drawdown, dzienna strata, poziom depozytu lub liczba pozycji.

!!! warning "Tylko demonstracja — nie gotowe do produkcji"
    Ten orkiestrator pokazuje ideę strategii i wywołania API za nią stojące. Rzeczywiste wdrożenie wymaga kompleksowego zarządzania ryzykiem, obsługi błędów, logowania, monitorowania i obszernego testowania. Uruchamiaj go wyłącznie na **koncie demo**.

→ Źródło: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Co robi

Przechwytuje saldo początkowe, a następnie monitoruje **wszystkie** otwarte pozycje w czasie rzeczywistym. Jeśli dowolny skonfigurowany próg zostanie przekroczony, zamyka od razu każdą pozycję, aby chronić konto przed niekontrolowanym drawdownem, margin callami i nadmierną dźwignią. W przeciwieństwie do pozostałych orkiestratorów przyjmuje perspektywę całego konta, a nie zarządza jedną strategią.

## Jak to działa

1. Otwiera 2 pozycje testowe (BUY + SELL, `0.01` lota) dla demo.
2. Zapisuje początkowe saldo konta.
3. Streamuje P&L dla wszystkich pozycji przez `stream_position_profits()`.
4. Co ~10 sekund wyświetla: bieżący drawdown, dzienny P&L %, poziom depozytu, liczbę otwartych pozycji, całkowity P&L.
5. **Automatyczna ochrona** — zamyka wszystkie pozycje, jeśli dowolny limit zostanie przekroczony:
   - drawdown > `max_drawdown_percent`;
   - dzienna strata > `max_daily_loss_percent`;
   - poziom depozytu < `min_margin_level`;
   - otwarte pozycje > `max_positions`.
6. Loguje każde naruszenie i zamknięcie, a następnie wyświetla końcowy raport ryzyka. Pozycje testowe są czyszczone przy wyjściu.

## Parametry

Konstruktor przyjmuje `service` i opcjonalny `RiskLimits`:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

Pola `RiskLimits`:

| Pole | Typ | Domyślnie | Znaczenie |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Zamknij wszystko, jeśli equity spadnie o tyle od salda początkowego. |
| `max_daily_loss_percent` | `float` | `5.0` | Zamknij wszystko, jeśli dzisiejsza strata to przekroczy. |
| `min_margin_level` | `float` | `150.0` | Zamknij wszystko, jeśli poziom depozytu spadnie poniżej tego (%). |
| `max_positions` | `int` | `10` | Zamknij wszystko, jeśli otwarte pozycje to przekroczą. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Zarezerwowane do przyszłego doboru wielkości na transakcję. |

`await start(duration_minutes=3.0)` uruchamia monitor. (Pozycja menu wywołuje wrapper modułu `run_risk_manager_example()`.)

## Przykładowe scenariusze

- **Drawdown:** początek $10,000, limit 10%. Equity → $8,900 (−11%) → zamknij wszystkie 3 pozycje.
- **Dzienna strata:** limit 5% ($500). Dziś −$550 (−5.5%) → zamknij wszystko.
- **Zapobieganie margin call:** poziom depozytu 140% < 150% → zamknij, aby zwolnić depozyt.
- **Limit pozycji:** 12 otwartych > 10 → zamknij wszystko.

## Uruchom

```bash
cd examples
python main.py risk          # lub: riskmanager, albo pozycja menu [14]
```

## Minimalne użycie

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits znajduje się w module orkiestratora (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # więcej miejsca
        max_daily_loss_percent=3.0,  # ściślejszy limit dzienny
        min_margin_level=200.0,      # wyższy bufor depozytu
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Użyte metody API

- **MT5Service:** `stream_position_profits()` (główna), `get_opened_orders()`, `get_account_summary()`, `close_order()` (zbiorcze zamknięcie przy naruszeniu, przez `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` — używane tylko przez pomocnik demo, który otwiera pozycje testowe (sam orkiestrator przyjmuje tylko `service`).

## Uwagi

- To ochrona obejmująca całe konto — działa na **każdą** otwartą pozycję, nie tylko te, które sam otworzył (poza czyszczeniem demo własnych transakcji testowych).
- Progi są sprawdzane przy każdej aktualizacji stream, więc naruszenie wyzwala niemal natychmiastowe zamknięcie.
- Połącz go z dowolnym innym orkiestratorem we własnym runnerze, aby dodać siatkę bezpieczeństwa.

## Zobacz także

- [Strategie — przegląd główny](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
