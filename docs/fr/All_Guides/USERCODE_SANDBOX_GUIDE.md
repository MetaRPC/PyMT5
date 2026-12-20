# Guide du sandbox de code utilisateur

## Qu'est-ce que c'est ?

Ceci est **votre sandbox** pour écrire du code de trading MT5 personnalisé en Python. La configuration de la connexion est déjà faite - vous n'avez qu'à ajouter votre logique de trading !

## 🏁 Démarrage rapide

1. **Cas déjà actif dans main.py**
   - Ouvrez `examples/main.py`
   - Le cas « 17 » pour le sandbox de code utilisateur est prêt à l'emploi

2. **Ouvrez `examples/5_usercode/17_usercode.py`**
   - Écrivez votre code ou décommentez les exemples

3. **Lancez :**
   ```bash
   cd examples
   python main.py usercode
   ```

C'est tout ! Votre code s'exécutera avec une connexion MT5 complète.

## Comment l'utiliser

### Option 1 : décommenter les exemples

Le fichier contient 5 exemples prêts à l'emploi :

```python
# Exemple 1 : Récupérer le balance du compte (Sugar - le plus simple)
# balance = await sugar.get_balance()
# print(f"Solde : {balance:.2f}")
```

Il suffit de retirer le `#` pour activer !

### Option 2 : écrire votre propre code

Ajoutez votre logique entre les marqueurs :

```python
# =================================================================
# VOTRE CODE ICI
# =================================================================

# Votre stratégie de trading ici...

# TODO: Écrivez votre logique de trading ici
```

## Commandes disponibles

Lancez votre code avec :

```bash
# Depuis le répertoire examples
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Ce qui est déjà configuré

+ **Connection** - terminal MT5 connecté via gRPC

+ **Configuration** - chargée depuis `examples/0_common/settings.json`

+ **account** - client gRPC bas niveau (MT5Account)

+ **service** - wrapper niveau intermédiaire (MT5Service)

+ **sugar** - API Sugar haut niveau (MT5Sugar)

+ **async/await** - toutes les méthodes sont asynchrones

## 🧩 Puis-je mélanger les niveaux d'API ?

**Oui !** Vous pouvez utiliser les trois niveaux dans le même fichier :

```python
# Bas niveau (protobuf gRPC direct)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Niveau intermédiaire (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# Haut niveau (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

Les trois variables sont disponibles simultanément :

- `account` - pour un contrôle total (protobuf gRPC)
- `service` - pour des méthodes pratiques (couche Service)
- `sugar` - pour l'usage le plus simple (API Sugar)

## Référence rapide

### Récupérer les informations du compte

```python
# API Sugar (le plus simple)
balance = await sugar.get_balance()
print(f"Solde : {balance:.2f}")

# API Service (plus de détails)
account_info = await service.get_account_summary()
print(f"Solde : {account_info.balance:.2f} {account_info.currency}")
print(f"Equity: {account_info.equity:.2f}")

# API Account (contrôle total)
summary = await account.account_summary()
print(f"Solde : {summary.account_balance:.2f}")
```

### Récupérer le prix actuel

```python
# API Sugar
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# API Service
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Ouvrir un ordre au marché

```python
# API Sugar (le plus simple)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Ordre ouvert : #{ticket}")
except Exception as e:
    print(f"Ordre échoué : {e}")

# Avec SL/TP en pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Calcule la taille de position en fonction du risque (2% avec SL de 50 pips)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Placer un ordre en attente

```python
# Buy Limit avec prix absolu et SL/TP en pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop avec prix absolu
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit avec prix absolu et SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Récupérer les positions ouvertes

```python
# API Sugar
positions = await sugar.get_open_positions()
print(f"Positions ouvertes : {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Profit: {pos.profit:.2f}")

# API Service avec filtres
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Fermer des positions

```python
# Ferme une position spécifique
await sugar.close_position(ticket)

# Ferme toutes les positions d'un symbole
await sugar.close_all_positions("EURUSD")

# Ferme toutes les positions (tous les symboles)
await sugar.close_all_positions()
```

### Modifier une position

```python
# Modifie le SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Modifie uniquement le Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# Modifie uniquement le Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Calculer la taille de position

```python
# Calcule la taille de position en fonction du risque
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Volume pour 2% de risque avec SL de 20 pips : {volume:.2f} lot")

# Utilise ensuite le volume calculé
ticket = await sugar.buy_market("EURUSD", volume)
```

## Codes de retour (RetCodes)

**Vérifiez toujours returned_code après les opérations de trading !**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Construit la requête
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Ordre au marché (le prix sera renseigné par le broker)
    # ... autres champs
)

result = await service.place_order(request)

# Vérifie le RetCode
if result.returned_code == 10009:  # Succès pour les ordres au marché
    print(f"[OK] Ordre ouvert : #{result.order}")
elif result.returned_code == 10008:  # Succès pour les ordres en attente
    print(f"[OK] Ordre en attente placé : #{result.order}")
else:
    print(f"[X] Ordre échoué : {result.comment} (code {result.returned_code})")
```

**RetCodes courants :**

- `10009` - Ordre au marché exécuté avec succès
- `10008` - Ordre en attente placé avec succès
- `10019` - Fonds insuffisants (margin insuffisante)
- `10016` - Stops invalides (SL/TP trop proches du prix)
- `10018` - Marché fermé

Liste complète : [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Gestion des erreurs

PyMT5 utilise les exceptions Python pour la gestion des erreurs :

### 1. Erreurs de connexion/réseau

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Erreur de connexion ou de réseau : {e}")
    return
```

### 2. Erreurs d'opération de trading (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade rejeté : {result.comment}")
```

**Vérifiez toujours LES DEUX !**

### Pattern recommandé :

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Succès : Ordre #{result.order}")
    else:
        print(f"[X] Échec : {result.comment} (code : {result.returned_code})")

except Exception as e:
    print(f"[X] Erreur : {e}")
```

## 📝 Documentation

- [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) - Référence complète de l'API (43 méthodes)
- [MT5Service Overview](../MT5Service/MT5Service.Overview.md) - Wrapper niveau intermédiaire (37 méthodes)
- [MT5Sugar Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) - API Sugar haut niveau (62 méthodes + 7 propriétés)
- [ENUMS Usage Reference](ENUMS_USAGE_REFERENCE.md) - Tous les ENUMs au même endroit

## 🔑 Configuration

La configuration est lue depuis `examples/0_common/settings.json` par `load_settings()` — c'est la seule configuration utilisée par les exemples (il n'y a pas de couche `.env`).

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

Requis : `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key` est optionnel — il se rabat sur la variable d'environnement `MRPC_API_KEY`, puis sur `"TRIAL"`.

Voir [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) pour le loader.

## Conseils

1. **Commencez simple** - décommentez un exemple à la fois

2. **Utilisez l'API Sugar** - des méthodes comme `buy_market_with_pips()` et 
`calculate_position_size()` sont plus simples que le bas niveau

3. **Vérifiez returned_code** - validez toujours les opérations de trading (10009 = succès)

4. **Testez sur démo** - assurez-vous d'utiliser d'abord un compte démo !

5. **Lisez la documentation** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) explique tous les codes d'erreur

6. **Utilisez async/await** - toutes les méthodes sont asynchrones

7. **Type hints** - utilisez l'autocomplétion de l'IDE pour une meilleure expérience de développement

8. **Consultez les exemples** - voir le dossier `examples/` pour plus de 15 exemples fonctionnels

## Erreurs courantes

[X] **Oubli du await**
```python
balance = sugar.get_balance()  # N'oubliez PAS await !
```

[+] **Toujours utiliser await**
```python
balance = await sugar.get_balance()
```

[X] **Ne pas gérer les exceptions**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # Pas de try/except !
```

[+] **Toujours gérer les exceptions**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Ordre ouvert : #{ticket}")
except Exception as e:
    print(f"Erreur : {e}")
```

[X] **Ne pas vérifier returned_code**
```python
result = await service.place_order(request)
# En supposant que c'est un succès !
```

[+] **Vérifier returned_code pour les opérations de trading**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade échoué : {result.comment}")
    return
```

## Obtenir de l'aide

- **Types protobuf** : consultez le dossier `package/MetaRpcMT5/` pour toutes les définitions protobuf
- **Codes d'erreur** : voir [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **Exemples** : consultez le dossier `examples/` pour du code fonctionnel
- **Documentation de l'API** : voir le dossier docs pour la référence complète

## Exemple : stratégie de trading complète

Voici un exemple complet illustrant une bonne gestion des erreurs :

```python
async def run_user_code():
    """Votre fonction sandbox - écrivez votre code ici !"""

    try:
        # Charge la configuration
        config = load_settings()
    except Exception as e:
        print(f"Erreur de config : {e}")
        return

    try:
        # Se connecte à MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Erreur de connexion : {e}")
        return

    # Crée les wrappers service et sugar
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Récupère les informations du compte
    try:
        balance = await sugar.get_balance()
        print(f"Solde : {balance:.2f}")
    except Exception as e:
        print(f"Erreur de balance : {e}")
        return

    # Calcule la taille de position en fonction du risque (1% avec SL de 50 pips)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Erreur de taille de position : {e}")
        return

    # Ouvre une position avec le volume calculé
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Position ouverte : #{ticket} avec {volume:.2f} lot")
    except Exception as e:
        print(f"Erreur d'ordre : {e}")
        return

    print("Exécution de la stratégie terminée !")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**Bon trading !**
