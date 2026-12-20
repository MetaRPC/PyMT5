# Fermer toutes les positions (`close_all_positions`)

> **Méthode Sugar :** ferme toutes les positions ouvertes, éventuellement filtrées par symbole.

**Informations sur l'API :**

* **Méthode :** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Renvoie :** le nombre de positions fermées (`int`)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Valeur par défaut | Description |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Non | `None` | Si spécifié, ne ferme que les positions de ce symbole |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `int` | Nombre de positions fermées avec succès |

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Récupère toutes les positions ouvertes depuis le terminal
- Ferme chaque position une par une
- Filtre éventuellement par symbole
- Poursuit la fermeture même si certaines échouent

**Comportements clés :**

- Renvoie le nombre de positions fermées avec succès
- Filtre par symbole si celui-ci est fourni
- Poursuit en cas d'échecs individuels (erreur journalisée)
- Sûre pour une liste de positions vide (renvoie 0)

---

## ⚡ Sous le capot

```
MT5Sugar.close_all_positions()
    ↓ récupère toutes les positions
MT5Service.get_opened_orders()
    ↓ parcourt et ferme chacune
MT5Sugar.close_position() (pour chacune)
    ↓ appelle
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ terminal MT5
```

**Chaîne d'appels :**

1. Sugar appelle Service.get_opened_orders() pour récupérer toutes les positions
2. Sugar parcourt la liste position_infos
3. Si un filtre de symbole est fourni, ignore les positions qui ne correspondent pas au symbole
4. Pour chaque position, appelle close_position() en interne
5. Compte les fermetures réussies (celles où close_position a renvoyé True)
6. Poursuit même si des fermetures individuelles échouent (journalise l'erreur)
7. Renvoie le nombre total de fermetures réussies

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1165`
- Service : `src/pymt5/mt5_service.py:742`
- Fermeture interne : `src/pymt5/mt5_sugar.py:1141`

---

## Quand l'utiliser

**Utilisez `close_all_positions()` quand :**

- Vous faites le ménage en fin de journée/session de trading
- Vous voulez sortir en urgence de toutes les positions
- Vous réinitialisez ou redémarrez une stratégie
- Vous gérez le risque à l'échelle du compte

**À ne pas utiliser quand :**

- Vous voulez fermer une position précise (utilisez `close_position()`)
- Vous avez besoin de fermetures partielles (utilisez `close_position_partial()`)
- Vous voulez garder certaines positions ouvertes

---

## 🔗 Exemples

### Exemple 1 : fermer toutes les positions (sans filtre)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir plusieurs positions
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Positions ouvertes : #{ticket1}, #{ticket2}, #{ticket3}")

    # Fermer toutes les positions
    closed_count = await sugar.close_all_positions()

    print(f"{closed_count} positions fermées")

# Sortie :
# Positions ouvertes : #123456, #123457, #123458
# 3 positions fermées
```

### Exemple 2 : fermer les positions d'un symbole précis

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir des positions sur différents symboles
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # Fermer uniquement les positions EURUSD
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"{eurusd_closed} positions EURUSD fermées")
    print("Position GBPUSD toujours ouverte")

# Sortie :
# 2 positions EURUSD fermées
# Position GBPUSD toujours ouverte
```

### Exemple 3 : nettoyage en fin de journée

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Logique de trading pendant la journée...
    # (ouvrir des positions, surveiller, etc.)

    # À 17 h, fermer toutes les positions
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 17 h 00

        if now >= close_time:
            print("Fin de journée - fermeture de toutes les positions")

            closed_count = await sugar.close_all_positions()
            print(f"{closed_count} positions fermées")

            # Afficher le solde final
            balance = await sugar.get_balance()
            print(f"Solde final : ${balance}")

            break

        await asyncio.sleep(60)  # Vérifier chaque minute
```

---

## Pièges courants

**Piège 1 : s'attendre à ce que toutes les positions se ferment**
```python
# Certaines positions peuvent échouer à se fermer
closed = await sugar.close_all_positions()

# Si vous aviez 5 positions, closed pourrait valoir 4 ou 3
# (certaines peuvent échouer à cause des conditions de marché, etc.)
```

**Solution :** vérifiez la valeur de retour et contrôlez
```python
# Compter avant la fermeture
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Tout fermer
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Avertissement : seulement {closed_count}/{initial_count} fermées")
    # Réessayer ou investiguer
```

**Piège 2 : fermer des positions alors qu'il y a des ordres en attente**
```python
# close_all_positions() ne ferme que les POSITIONS, pas les ORDRES EN ATTENTE
await sugar.buy_limit(price=1.0840)  # Ordre en attente
await sugar.buy_market()              # Position ouverte

closed = await sugar.close_all_positions()  # Ne ferme que la position
# L'ordre en attente est toujours actif !
```

**Solution :** annulez les ordres en attente séparément
```python
# Fermer les positions
await sugar.close_all_positions()

# Remarque : close_all_positions() ne ferme que les positions ouvertes ;
# les ordres en attente ne sont pas affectés et doivent être annulés via la couche service/account.
```

**Piège 3 : ne pas gérer les échecs partiels**
```python
# Si 1 sur 5 échoue, vous pourriez ne pas le remarquer
closed = await sugar.close_all_positions()
# Continue silencieusement, renvoie 4 au lieu de 5
```

**Solution :** journalisez et vérifiez
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"Échec de la fermeture de {initial - closed} positions")

    # Vérifier quelles positions restent
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Position #{pos.ticket} toujours ouverte")
```

---

## Astuces

**Astuce 1 : consulter le profit total avant la fermeture**
```python
# Vérifier le profit/la perte total avant de tout fermer
total_profit = await sugar.get_floating_profit()

print(f"P&L total : ${total_profit:.2f}")

# Fermer toutes les positions
closed = await sugar.close_all_positions()

print(f"{closed} positions fermées avec ${total_profit:.2f} de P&L")
```

**Astuce 2 : fermer par symbole, l'un après l'autre**
```python
# Fermer les positions symbole par symbole pour un meilleur contrôle
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol} : {count} positions fermées")
    total_closed += count

print(f"Total fermé : {total_closed}")
```

**Astuce 3 : réessayer en cas d'échec partiel**
```python
# Réessayer de fermer les positions restantes
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("Toutes les positions sont fermées")
        break

    print(f"Tentative {attempt + 1} : fermeture de {remaining} positions")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("Toutes les positions sont fermées")
        break

    await asyncio.sleep(2)  # Attendre avant de réessayer
```

---

## 📚 Voir aussi

- [close_position](close_position.md) - Fermer une position précise par ticket
- [close_position_partial](close_position_partial.md) - Fermer partiellement une position
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Obtenir le profit latent total
