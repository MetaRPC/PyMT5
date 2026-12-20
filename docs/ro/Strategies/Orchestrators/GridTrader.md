Orchestratorul Grid Trader

> Plasează o grilă de ordine stop la intervale fixe în jurul prețului curent. Când o poziție rezultată din grilă se închide, încearcă să refacă ordinul la nivelul respectiv.

!!! warning "Exemplu demonstrativ pentru conturi demo"
    Exemplul ilustrează strategia și apelurile API folosite. Rularea în producție ar necesita dimensionarea pozițiilor, controlul abaterii de preț, jurnalizare, monitorizare și teste ample. Rulează exemplul **doar pe un cont demo**.

→ Cod sursă: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Ce face

Orchestratorul plasează ordine în așteptare la distanțe egale deasupra și sub un preț central. În configurația implicită, nivelul Take Profit se află la un pas de grilă. Când poziția rezultată se închide, orchestratorul încearcă să refacă ordinul la același nivel.

## Cum funcționează

1. Citește prețul curent și calculează nivelurile grilei în jurul acestuia.
2. În modul bidirecțional, plasează ordine `BUY_STOP` deasupra și `SELL_STOP` dedesubt.
3. Urmărește periodic identificatorii ordinelor și ai pozițiilor prin `stream_opened_tickets()`.
4. Când poziția asociată unui nivel se închide, încearcă să plaseze un nou ordin la acel nivel.
5. Rulează timp de `duration_minutes`, apoi încearcă să anuleze ordinele în așteptare create de grilă.

### Moduri de lucru

- **Bidirecțional (`HEDGING`)** — `BUY_STOP` deasupra și `SELL_STOP` dedesubt.
- **Direcțional (`DIRECTIONAL`)** — în implementarea demonstrativă, plasează numai ordine `BUY_STOP` deasupra centrului.

## Parametri

| Parametru | Tip | Valoare implicită | Descriere |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Plasarea ordinelor, fluxul de identificatori și cotațiile. |
| `sugar` | `MT5Sugar` | — | Proprietățile simbolului, inclusiv valoarea punctului și numărul de zecimale, prin `get_symbol_info()`. |
| `grid_type` | `GridType` | `HEDGING` | Modul `HEDGING` sau `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Distanța între niveluri, în pips. |
| `levels_above` | `int` | `3` | Numărul de niveluri deasupra centrului. |
| `levels_below` | `int` | `3` | Numărul de niveluri sub centru. |
| `volume_per_level` | `float` | `0.01` | Volumul fiecărui ordin. |
| `take_profit_pips` | `float \| None` | `None` | Distanța până la TP. Cu `None` se folosește `grid_step_pips`. |
| `update_interval_ms` | `int` | `1000` | Intervalul de verificare, în milisecunde. |
| `dry_run` | `bool` | `False` | Simulează plasarea ordinelor. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` pornește bucla.

## Exemplu de grilă

EURUSD, centru la 1,2000, pas de 20 pips și câte trei niveluri deasupra și dedesubt, în modul bidirecțional.

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTRU
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

Dacă ordinul de cumpărare de la 1,2020 se execută, iar poziția se închide la TP (1,2040), orchestratorul încearcă să plaseze din nou un `BUY_STOP` la 1,2020.

## Rulare

```bash
cd examples
python main.py grid          # Alternativ: gridtrading sau opțiunea [13] din meniu
```

## Schemă de integrare

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# Preia GridTradingOrchestrator și GridType din 13_grid_trader.py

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

## Metode API folosite

- **MT5Service:** `stream_opened_tickets()` pentru verificarea periodică, `place_order()`, `close_order()` și `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Note

- Grila bidirecțională ilustrează tranzacționarea într-un interval. Un trend puternic poate accentua expunerea pe o singură parte.
- Ordinele folosesc `TMT5_ORDER_TYPE_BUY_STOP` și `TMT5_ORDER_TYPE_SELL_STOP` în `OrderSendRequest`. Anularea se solicită prin `close_order()`.
- Identificatorii sunt verificați periodic prin `stream_opened_tickets()`. `stream_trade_updates()` transmite separat evenimente de tranzacționare.
- La oprire, orchestratorul încearcă să anuleze ordinele în așteptare pe care le-a creat.

## Vezi și

- [Prezentare generală a strategiilor](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [Fluxuri gRPC](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
