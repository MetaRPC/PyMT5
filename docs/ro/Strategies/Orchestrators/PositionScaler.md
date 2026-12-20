Orchestratorul Position Scaler

> Adaugă volum unei poziții existente la niveluri de preț prestabilite. Poate mări o poziție profitabilă (piramidare) sau una aflată în pierdere (mediere), în limita volumului total configurat.

!!! warning "Exemplu demonstrativ pentru conturi demo"
    Exemplul ilustrează strategia și apelurile API folosite. Rularea în producție ar necesita dimensionarea pozițiilor, controlul abaterii de preț, jurnalizare, monitorizare și teste ample. Rulează exemplul **doar pe un cont demo**.

→ Cod sursă: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Ce face

Orchestratorul mărește treptat volumul unei poziții de bază. Când prețul atinge un prag configurat, adaugă o tranșă și marchează nivelul ca utilizat. La calculul tranșei ține cont de `max_total_volume`.

## Cum funcționează

1. Selectează poziția de bază și urmărește profitul sau pierderea prin `stream_position_profits()`. Scriptul demonstrativ poate crea pozițiile de test.
2. La fiecare actualizare, compară variația în pips cu nivelurile din `scale_levels_pips`.
3. Când este atins un prag, încearcă să adauge `scale_volume_percent` din volumul de bază, în limita `max_total_volume` și a marjei disponibile.
4. Fiecare nivel se folosește o singură dată. Afișarea periodică indică volumul total și numărul de adăugări.

### Moduri de lucru

- **Piramidare (`PYRAMIDING`)** — adaugă volum unei poziții profitabile, de exemplu la `+30/+60/+90` pips.
- **Mediere (`AVERAGING`)** — adaugă volum unei poziții aflate în pierdere, de exemplu la `−30/−60/−90` pips. Expunerea crește dacă prețul continuă în direcția nefavorabilă.

## Parametri

| Parametru | Tip | Valoare implicită | Descriere |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Fluxuri, cotații și datele contului. |
| `sugar` | `MT5Sugar` | — | `buy_market()` și `sell_market()`, date de marjă și simbol, precum și `close_position()`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | Modul `PYRAMIDING` sau `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Pragurile în pips la care se adaugă volum. |
| `scale_volume_percent` | `float` | `50.0` | Procentul din volumul de bază adăugat la fiecare nivel. |
| `max_total_volume` | `float` | `0.50` | Plafonul volumului total, în loturi. |
| `update_interval_ms` | `int` | `1000` | Intervalul fluxului de poziții, în milisecunde. |
| `dry_run` | `bool` | `False` | Simulează adăugările fără a trimite ordine. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` pornește bucla. Cu `base_ticket=None`, orchestratorul caută cea mai veche poziție deschisă pentru simbol.

## Exemplu de piramidare

Poziție de cumpărare EURUSD la 1,2000, volum inițial de 0,10 loturi, praguri de +30, +60 și +90 pips, tranșe de 50% (0,05 loturi) și plafon de 0,30 loturi.

- La 1,2030 (+30 pips), adaugă 0,05 loturi. Total: 0,15.
- La 1,2060 (+60 pips), adaugă 0,05 loturi. Total: 0,20.
- La 1,2090 (+90 pips), adaugă 0,05 loturi. Total: 0,25.

## Rulare

```bash
cd examples
python main.py scaler        # Alternativ: positionscaler sau opțiunea [12] din meniu
```

## Schemă de integrare

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# Preia PositionScalerOrchestrator și ScaleType din 12_position_scaler.py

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

## Metode API folosite

- **MT5Service:** `stream_position_profits()` pentru actualizări, `get_opened_orders()`, `get_symbol_tick()` și `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Note

- Înainte de adăugare, orchestratorul verifică volumul disponibil până la plafon și marja liberă.
- Medierea crește expunerea unei poziții aflate deja în pierdere. `max_total_volume` limitează volumul adăugat.
- Demonstrația deschide două poziții mici de test. Folosește prima drept bază și a doua drept rezervă, iar la ieșire încearcă să închidă pozițiile de test urmărite.

## Vezi și

- [Prezentare generală a strategiilor](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
