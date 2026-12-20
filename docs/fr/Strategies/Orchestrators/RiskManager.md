# Orchestrateur Risk Manager

> Un gardien de compte en temps réel : il surveille la santé du compte et **ferme tout** dès qu'une limite de risque est franchie — drawdown, perte quotidienne, niveau de marge ou nombre de positions.

!!! warning "Démonstration uniquement — non prête pour la production"
    Cet orchestrateur montre l'idée de la stratégie et les appels d'API qui la sous-tendent. Un déploiement réel nécessite une gestion du risque complète, une gestion des erreurs, de la journalisation, de la surveillance et des tests approfondis. Exécutez-le uniquement sur un **compte démo**.

→ Source : [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Ce qu'il fait

Capture le solde de départ, puis surveille **toutes** les positions ouvertes en temps réel. Si un seuil configuré est franchi, il ferme toutes les positions d'un coup pour protéger le compte contre un drawdown incontrôlé, les appels de marge et le surendettement de levier. Contrairement aux autres orchestrateurs, il adopte une vue à l'échelle du compte plutôt que de gérer une seule stratégie.

## Comment ça fonctionne

1. Ouvre 2 positions de test (BUY + SELL, `0.01` lot) pour la démo.
2. Enregistre le solde initial du compte.
3. Stream le P&L de toutes les positions via `stream_position_profits()`.
4. Toutes les ~10 secondes, affiche : drawdown courant, P&L quotidien %, niveau de marge, nombre de positions ouvertes, P&L total.
5. **Protection automatique** — ferme toutes les positions si une limite est franchie :
   - drawdown > `max_drawdown_percent` ;
   - perte quotidienne > `max_daily_loss_percent` ;
   - niveau de marge < `min_margin_level` ;
   - positions ouvertes > `max_positions`.
6. Journalise chaque violation et fermeture, puis affiche un rapport de risque final. Les positions de test sont nettoyées à la sortie.

## Paramètres

Le constructeur prend `service` et un `RiskLimits` optionnel :

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

Champs de `RiskLimits` :

| Champ | Type | Par défaut | Signification |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Tout fermer si l'equity chute de cette ampleur par rapport au solde de départ. |
| `max_daily_loss_percent` | `float` | `5.0` | Tout fermer si la perte du jour dépasse cette valeur. |
| `min_margin_level` | `float` | `150.0` | Tout fermer si le niveau de marge tombe sous cette valeur (%). |
| `max_positions` | `int` | `10` | Tout fermer si les positions ouvertes dépassent cette valeur. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Réservé pour un dimensionnement par trade futur. |

`await start(duration_minutes=3.0)` lance la surveillance. (L'entrée de menu appelle le wrapper `run_risk_manager_example()` du module.)

## Scénarios d'exemple

- **Drawdown :** départ 10 000 $, plafond 10 %. Equity → 8 900 $ (−11 %) → fermeture des 3 positions.
- **Perte quotidienne :** plafond 5 % (500 $). Aujourd'hui −550 $ (−5,5 %) → tout fermer.
- **Prévention d'appel de marge :** niveau de marge 140 % < 150 % → fermer pour libérer de la marge.
- **Limite de positions :** 12 ouvertes > 10 → tout fermer.

## L'exécuter

```bash
cd examples
python main.py risk          # ou : riskmanager, ou l'entrée de menu [14]
```

## Utilisation minimale

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits se trouve dans le module de l'orchestrateur (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # plus de marge de manœuvre
        max_daily_loss_percent=3.0,  # plafond quotidien plus strict
        min_margin_level=200.0,      # tampon de marge plus élevé
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Méthodes d'API utilisées

- **MT5Service :** `stream_position_profits()` (cœur), `get_opened_orders()`, `get_account_summary()`, `close_order()` (fermeture en masse en cas de franchissement, via `OrderCloseRequest`).
- **MT5Sugar :** `buy_market()` / `sell_market()` — utilisées uniquement par le helper de démo qui ouvre les positions de test (l'orchestrateur lui-même ne prend que `service`).

## Notes

- Il s'agit d'une protection à l'échelle du compte — elle agit sur **toutes** les positions ouvertes, pas seulement celles qu'elle a ouvertes (hormis le nettoyage de démo de ses propres trades de test).
- Les seuils sont vérifiés à chaque mise à jour du stream, de sorte qu'un franchissement déclenche une fermeture quasi immédiate.
- Associez-le à n'importe quel autre orchestrateur dans votre propre runner pour ajouter un filet de sécurité.

## Voir aussi

- [Stratégies — Vue d'ensemble générale](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
