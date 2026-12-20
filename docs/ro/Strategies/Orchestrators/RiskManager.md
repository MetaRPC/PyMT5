Orchestratorul Risk Manager

> Monitorizează riscul la nivel de cont și încearcă să închidă toate pozițiile deschise când este depășită o limită privind declinul capitalului, pierderea estimată pentru ziua curentă, nivelul marjei sau numărul de poziții.

!!! warning "Exemplu demonstrativ pentru conturi demo"
    Exemplul prezintă strategia și apelurile API folosite. Rularea în producție ar necesita reguli de risc complete, tratarea erorilor, jurnalizare, monitorizare și teste ample. Rulează exemplul **doar pe un cont demo**.

→ Cod sursă: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Ce face

Orchestratorul memorează soldul inițial și urmărește toate pozițiile deschise. Dacă o limită este depășită, trimite cereri de închidere pentru pozițiile din cont, inclusiv cele deschise de alte strategii.

## Cum funcționează

1. Scriptul demonstrativ deschide două poziții de test, una de cumpărare și una de vânzare, de câte 0,01 loturi.
2. Orchestratorul înregistrează soldul inițial al contului.
3. Urmărește actualizările prin `stream_position_profits()`.
4. Aproximativ la fiecare 10 secunde afișează declinul capitalului, rezultatul estimat pentru ziua curentă, nivelul marjei, numărul pozițiilor și profitul sau pierderea totală.
5. Încearcă să închidă toate pozițiile dacă este îndeplinită una dintre condiții:
   - declinul capitalului depășește `max_drawdown_percent`
   - pierderea estimată pentru ziua curentă depășește `max_daily_loss_percent`
   - nivelul marjei coboară sub `min_margin_level`
   - numărul pozițiilor deschise depășește `max_positions`
6. Jurnalizează depășirile de prag și rezultatele închiderilor, apoi afișează raportul final. Scriptul demonstrativ încearcă și închiderea pozițiilor de test la ieșire.

## Parametri

Constructorul primește `service` și, opțional, un obiect `RiskLimits`.

```python
RiskManagerOrchestrator(service, limits=None)
```

**Câmpurile `RiskLimits`**

| Câmp | Tip | Valoare implicită | Descriere |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Pragul de scădere procentuală a capitalului propriu față de soldul inițial. |
| `max_daily_loss_percent` | `float` | `5.0` | Pragul procentual al pierderii estimate pentru ziua curentă. |
| `min_margin_level` | `float` | `150.0` | Nivelul minim al marjei, în procente. |
| `max_positions` | `int` | `10` | Numărul maxim de poziții deschise. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Rezervat pentru calculul viitor al volumului în funcție de riscul per tranzacție. |

`await start(duration_minutes=3.0)` pornește monitorizarea. Opțiunea din meniu apelează funcția `run_risk_manager_example()`.

## Exemple de depășire a pragurilor

- **Declinul capitalului:** la un sold inițial de 10.000 USD și un prag de 10%, capitalul propriu de 8.900 USD (−11%) declanșează cererile de închidere.
- **Pierderea estimată pentru ziua curentă:** la un prag de 5% (500 USD), o pierdere estimată de 550 USD (5,5%) declanșează cererile de închidere.
- **Nivelul marjei:** dacă scade la 140% în raport cu pragul de 150%, se trimit cereri de închidere pentru a elibera marjă.
- **Numărul pozițiilor:** dacă sunt deschise 12 poziții, iar limita este de 10, se trimit cereri de închidere pentru toate.

## Rulare

```bash
cd examples
python main.py risk          # Alternativ: riskmanager sau opțiunea [14] din meniu
```

## Schemă de integrare

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# Preia RiskManagerOrchestrator și RiskLimits din 14_risk_manager.py

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # Prag mai permisiv pentru declinul capitalului
        max_daily_loss_percent=3.0,  # Prag zilnic mai strict
        min_margin_level=200.0,      # Nivel minim al marjei mai ridicat
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Metode API folosite

- **MT5Service:** `stream_position_profits()`, `get_opened_orders()`, `get_account_summary()` și `close_order()` pentru închiderile solicitate prin `OrderCloseRequest`.
- **MT5Sugar:** `buy_market()` și `sell_market()` sunt folosite de scriptul demonstrativ pentru pozițiile de test. Orchestratorul primește direct `service`.

## Note

- La depășirea pragului, închiderea vizează **toate pozițiile deschise din cont**.
- Limitele se verifică la primirea actualizărilor. Rezultatul fiecărei închideri depinde de răspunsul serverului.
- Indicatorul zilnic este estimat din profitul nerealizat al pozițiilor deschise în ziua curentă. Dacă estimarea eșuează, codul folosește profitul nerealizat total.

## Vezi și

- [Prezentare generală a strategiilor](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
