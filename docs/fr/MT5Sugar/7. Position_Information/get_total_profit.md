# Obtenir le profit flottant total (`get_total_profit`)

> **Méthode Sugar :** renvoie le profit/la perte latent total sur l'ensemble des positions ouvertes.

**Informations sur l'API :**

* **Méthode :** `sugar.get_total_profit()`
* **Renvoie :** le P&L flottant total sous forme de float
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Paramètres d'entrée

Aucun

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `float` | Profit/perte flottant total dans la devise du compte (positif = profit, négatif = perte) |

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Additionne le profit/la perte de toutes les positions ouvertes
- Renvoie le P&L latent total
- Renvoie 0.0 s'il n'y a aucune position
- Calculé dans la devise du compte (USD, EUR, etc.)

**Comportements clés :**

- Inclut TOUTES les positions ouvertes
- Positif = profit total
- Négatif = perte totale
- Renvoie 0.0 s'il n'y a aucune position (pas None)
- P&L flottant (latent) uniquement

---

## ⚡ Sous le capot

```
MT5Sugar.get_total_profit()
    ↓ appelle
MT5Service.get_opened_orders(sort_mode=0)
    ↓ additionne toutes les valeurs pos.profit
    ↓ renvoie le total
```

**Chaîne d'appels :**

1. Sugar appelle Service.get_opened_orders()
2. Sugar parcourt position_infos
3. Additionne pos.profit pour chaque position
4. Renvoie la somme totale

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1377`
- Service : `src/pymt5/mt5_service.py:742`

---

## Quand l'utiliser

**Utilisez `get_total_profit()` quand :**

- Vous surveillez la performance globale du compte
- Vous gérez le risque (tout fermer si la perte est trop élevée)
- Vous suivez le profit/la perte quotidien
- Vous appliquez des limites de P&L à l'échelle du compte

**À ne pas utiliser quand :**

- Vous avez besoin du profit d'un symbole précis (utilisez `get_profit_by_symbol()`)
- Vous avez besoin du profit réalisé (utilisez les méthodes d'historique)
- Vous avez besoin de la propriété de profit flottant (utilisez `get_floating_profit()`)

---

## 🔗 Exemples

### Exemple 1 : vérification de base du P&L

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtenir le profit total
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Profit total : ${total:.2f}")
    elif total < 0:
        print(f"Perte totale : ${abs(total):.2f}")
    else:
        print("Seuil de rentabilité ou aucune position")
```

### Exemple 2 : stop loss sur toutes les positions

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # Tout fermer si la perte dépasse $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"P&L actuel : ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Perte max atteinte (${total_profit:.2f}), fermeture de toutes les positions")
            closed = await sugar.close_all_positions()
            print(f"{closed} positions fermées")
            break

        await asyncio.sleep(5)
```

### Exemple 3 : objectif de profit

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ouvrir plusieurs positions
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Surveillance pour un profit total de ${target_profit}...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Objectif atteint : ${total:.2f}")

            # Tout fermer et verrouiller le profit
            await sugar.close_all_positions()
            break

        print(f"Actuel : ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## Pièges courants

**Piège 1 : confondre avec la propriété floating_profit**
```python
# Les deux font la même chose, mais avec une syntaxe différente
total1 = await sugar.get_total_profit()      # Méthode
total2 = await sugar.get_floating_profit()   # Également une méthode (Account_Properties)

# Utiliser get_floating_profit() du groupe Account_Properties
```

**Piège 2 : attendre None au lieu de 0**
```python
# Renvoie 0.0 s'il n'y a aucune position, pas None
profit = await sugar.get_total_profit()

if profit:  # 0.0 est falsy, mais valide
    print("Il y a un profit/une perte")
```

**Solution :** comparez explicitement
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L : ${profit:.2f}")
else:
    print("Aucun P&L ou aucune position")
```

**Piège 3 : l'utiliser pour le profit réalisé**
```python
# ERREUR : get_total_profit() n'affiche que les positions OUVERTES
# Le profit des positions fermées n'est pas inclus
profit = await sugar.get_total_profit()
# Ceci n'est que le profit flottant (latent)
```

**Solution :** utilisez les méthodes d'historique pour le profit réalisé
```python
# Profit flottant (positions ouvertes)
floating = await sugar.get_total_profit()

# Profit réalisé (fermé aujourd'hui)
# realized = await sugar.get_profit_today()

print(f"Flottant : ${floating:.2f}")
# print(f"Réalisé : ${realized:.2f}")
```

---

## Astuces

**Astuce 1 : calculer le pourcentage de profit**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"P&L flottant : ${profit:.2f} ({profit_pct:+.2f}%)")
```

**Astuce 2 : comparer à la marge utilisée**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Rendement sur marge : {return_on_margin:+.2f}%")
```

**Astuce 3 : journaliser les variations de profit**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Journaliser si la variation >= $1
            print(f"P&L modifié : ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 Voir aussi

- [get_profit_by_symbol](get_profit_by_symbol.md) - Profit pour un symbole précis
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Identique à get_total_profit
- [get_open_positions](get_open_positions.md) - Obtenir toutes les positions
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Tout fermer
