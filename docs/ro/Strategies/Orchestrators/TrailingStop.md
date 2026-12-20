Orchestratorul Trailing Stop

> Urmărește pozițiile în timp real și mută nivelul Stop Loss în direcția favorabilă. Poate solicita închiderea unei poziții dacă aceasta stagnează sau dacă pierderea atinge pragul configurat.

!!! warning "Exemplu demonstrativ pentru conturi demo"
    Exemplul ilustrează strategia și apelurile API folosite. Rularea în producție ar necesita dimensionarea pozițiilor, controlul abaterii de preț, jurnalizare, monitorizare și teste ample. Rulează exemplul **doar pe un cont demo**.

→ Cod sursă: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Ce face

Pentru o poziție profitabilă, orchestratorul deplasează nivelul Stop Loss pe măsură ce prețul evoluează favorabil. Mai poate solicita ieșirea la atingerea limitei de pierdere sau la expirarea timpului de activare.

Scriptul demonstrativ transmite în `managed_tickets` identificatorii pozițiilor de test. Dacă integrezi clasa direct și lași parametrul la `None`, filtrul după identificator este dezactivat.

## Cum funcționează

1. Scriptul demonstrativ deschide două poziții de test, una de cumpărare și una de vânzare, de câte 0,01 loturi.
2. Orchestratorul urmărește profitul sau pierderea pozițiilor prin `stream_position_profits()`, cu un interval implicit de o secundă.
3. La fiecare actualizare, verifică dacă trebuie să solicite închiderea:
   - pierderea atinge pragul `max_loss_pips`
   - profitul nu a atins `activation_profit_pips` în intervalul `max_wait_minutes`
4. Când profitul atinge pragul `activation_profit_pips`, se activează ajustarea nivelului Stop Loss:
   - nivelul urmărește prețul la distanța `trail_distance_pips`
   - ajustările se fac doar în direcția favorabilă poziției
5. Aproximativ la fiecare 30 de secunde afișează starea și timpul rămas.
6. După `duration_minutes`, afișează un rezumat al profitului sau pierderii.

## Parametri

| Parametru | Tip | Valoare implicită | Descriere |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Fluxuri, cotații și apelul `modify_order()`. |
| `sugar` | `MT5Sugar` | — | Metode de nivel înalt, precum `buy_market()`, `close_position()` și `get_symbol_info()`. |
| `trail_distance_pips` | `float` | `20.0` | Distanța în pips dintre preț și Stop Loss după activare. |
| `activation_profit_pips` | `float` | `30.0` | Profitul minim, în pips, care activează ajustarea. |
| `update_interval_ms` | `int` | `1000` | Intervalul fluxului de poziții, în milisecunde. |
| `symbols` | `list \| None` | `None` | Restricționează monitorizarea la simbolurile indicate. Cu `None` se includ toate simbolurile. |
| `dry_run` | `bool` | `False` | Jurnalizează acțiunile pe care le-ar executa orchestratorul. |
| `max_wait_minutes` | `float` | `2.0` | Timpul maxim de așteptare înainte de a solicita închiderea unei poziții al cărei prag de activare nu a fost atins. |
| `max_loss_pips` | `float` | `50.0` | Pragul de pierdere în pips pentru solicitarea închiderii. |
| `managed_tickets` | `list \| None` | `None` | Identificatorii pozițiilor gestionate. Cu `None` nu se filtrează după identificator. |

`await start(duration_minutes=3.0, cancellation_event=None)` pornește bucla.

## Exemplu

Poziție de cumpărare EURUSD la 1,2000, cu distanță de urmărire de 20 pips, prag de activare de 30 pips, limită de pierdere de 50 pips și timp maxim de așteptare de două minute.

- **Evoluție favorabilă:** la 1,2040 (+40 pips), Stop Loss ajunge la 1,2020. La 1,2060 (+60 pips), se mută la 1,2040. Dacă prețul revine la 1,2038, nivelul se declanșează. Rezultatul efectiv depinde de prețul de executare.
- **Pragul de activare rămâne neatins:** dacă prețul oscilează cu ±10 pips timp de două minute, exemplul solicită închiderea la prețul disponibil.
- **Pierdere la limita configurată:** la aproximativ 1,1950 (−50 pips), orchestratorul solicită închiderea conform pragului setat.

## Rulare

```bash
cd examples
python main.py trailing      # Alternativ: trailingstop sau opțiunea [11] din meniu
```

## Schemă de integrare

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# Preia TrailingStopOrchestrator din 11_trailing_stop.py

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

## Metode API folosite

- **MT5Service:** `stream_position_profits()` pentru actualizări, `get_opened_orders()`, `modify_order()` și `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Note

- Stop Loss se mută numai în sensul favorabil poziției. Prețul efectiv de executare poate diferi de nivelul setat.
- Dimensiunea unui pip depinde de simbol. La cotațiile valutare cu trei sau cinci zecimale, un pip reprezintă, de regulă, zece puncte.
- Fluxul folosește un interval implicit de o secundă. `Ctrl+C` semnalează oprirea prin evenimentul de anulare.
- `dry_run=True` jurnalizează modificările și închiderile pe care le-ar solicita orchestratorul. Scriptul demonstrativ gestionează separat pozițiile sale de test.

## Vezi și

- [Prezentare generală a strategiilor](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [Fluxuri gRPC](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
