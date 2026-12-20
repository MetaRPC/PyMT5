# Strategii — Prezentare generală

> Ce orchestratoare include SDK-ul PyMT5, cum alegi unul, cum îl rulezi și unde găsești documentația fiecărei strategii.

---

!!! warning "Doar în scop educativ și demonstrativ"
    Fiecare orchestrator este un **exemplu demonstrativ** al API-ului PyMT5 și poate servi drept punct de plecare pentru o strategie proprie. Exemplele sunt destinate testării. Analiza pieței este simplificată, controalele de risc sunt limitate, iar logica de executare nu tratează abaterea de preț sau condițiile nefavorabile.

    **Folosește doar conturi demo.** Înainte de a folosi o strategie pe un cont real, înțelege codul, testează-l pe date istorice și apoi pe un cont demo pe o perioadă suficientă. Adaugă reguli de gestionare a riscului, monitorizare și alerte. Tranzacționarea implică riscul unor pierderi semnificative, iar deciziile îți aparțin.

---

## Orchestratoare disponibile

Cele cinci exemple se află în [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/tree/main/examples/4_orchestrators) și pot fi pornite din meniul interactiv (`examples/main.py`).

| Nr. | Strategie | Ce face | Scop | Comandă |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | Ajustează Stop Loss pe măsură ce o poziție avansează în direcția favorabilă și poate închide pozițiile care stagnează sau acumulează pierderi. | Urmărirea pozițiilor profitabile | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Adaugă volum la niveluri de preț prestabilite, în limita unui plafon. | Mărirea treptată a unei poziții | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Plasează o grilă de ordine în așteptare și reface nivelurile pe măsură ce ordinele sunt executate. | Piețe care oscilează într-un interval | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Urmărește limitele de risc la nivel de cont și încearcă să închidă pozițiile când o limită este depășită. | Controlul riscului la nivel de cont | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Ajustează alocările între simboluri, urmărind ponderile țintă. | Portofolii cu mai multe simboluri | `python main.py rebalancer` |

## Alegerea strategiei în funcție de scop

- **Urmărește o poziție deschisă profitabilă** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Mărește treptat volumul unei poziții** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Automatizează tranzacționarea într-un interval de preț** → [Grid Trader](Orchestrators/GridTrader.md)
- **Aplică limite de risc la nivelul contului** → [Risk Manager](Orchestrators/RiskManager.md)
- **Urmărește ponderi țintă pentru mai multe simboluri** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Rolul orchestratoarelor în SDK

Orchestratoarele sunt clase Python construite peste API-ul pe trei niveluri. Ele folosesc `MT5Service` și `MT5Sugar` pentru a urmări datele și a trimite cereri de tranzacționare.

```
ORCHESTRATOARE  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  buclă asincronă, flux de profit și pierdere, decizii și tranzacționare
        ▼
MT5Sugar      metode de nivel înalt  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    interfață tipizată     (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    apeluri gRPC de nivel jos
```

Orchestratoarele rulează asincron. Pentru monitorizarea pozițiilor folosesc fluxuri precum `stream_position_profits()`. Exemplele tratează oprirea cu `Ctrl+C`, iar fluxurile pot primi un eveniment de anulare. Modelul de lucru este descris în [Fluxuri gRPC](../All_Guides/GRPC_STREAM_MANAGEMENT.md).

## Exemplu de structură a unui program

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1. Conectează-te
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2. Configurează și pornește orchestratorul
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3. Închide conexiunea
    await account.disconnect()

asyncio.run(main())
```

Pentru a rula demonstrațiile cu toate importurile și configurarea necesară, folosește meniul:

```bash
cd examples
python main.py              # Deschide meniul interactiv
python main.py trailing     # Sau rulează direct: trailing / scaler / grid / risk / rebalancer
```

## Comportament comun

- **Cont demo:** exemplele pot plasa ordine. Unele operațiuni, cum ar fi aplicarea limitelor de risc, pot afecta pozițiile deja deschise în cont.
- **Pips și puncte:** dimensiunea unui pip depinde de simbol. La cotațiile valutare cu trei sau cinci zecimale, un pip reprezintă, de regulă, zece puncte.
- **Simulare:** majoritatea orchestratoarelor acceptă `dry_run=True` pentru a jurnaliza acțiunile simulate. Verifică separat ce face scriptul de demonstrație la pornire și la oprire.
- **Oprire:** `Ctrl+C` întrerupe execuția. Operațiunile de închidere a pozițiilor și de eliminare a ordinelor depind de demonstrația rulată.

---

## Documentație conexă

- [Prezentare MT5Account](../MT5Account/MT5Account.Master.Overview.md) — API-ul gRPC de nivel jos.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — interfața tipizată de nivel intermediar.
- [Prezentare MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md) — metodele de nivel înalt.
- [Fluxuri gRPC](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — abonarea și anularea fluxurilor.
- [Apeluri sincrone și asincrone](../All_Guides/SYNC_VS_ASYNC.md) — modele de lucru asincron.
- [Mediul UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — redactarea unei strategii proprii.

## Pagini de referință

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
