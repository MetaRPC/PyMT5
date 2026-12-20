# Modifier uniquement le Take Profit d'une position (`modify_position_tp`)

> **Méthode Sugar :** méthode pratique pour modifier uniquement le Take Profit d'une position.

**Informations sur l'API :**

* **Méthode :** `sugar.modify_position_tp(ticket, tp)`
* **Renvoie :** `True` si la modification a réussi, `False` sinon
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Valeur par défaut | Description |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Oui | - | Numéro de ticket de la position |
| `tp` | `float` | Oui | - | Nouveau prix de Take Profit |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `bool` | `True` si la modification a réussi (return_code == 10009), `False` sinon |

**Exceptions :**
- `ValueError` si la position avec le ticket donné est introuvable

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Modifie uniquement le prix du Take Profit
- Laisse le Stop Loss inchangé
- Wrapper pratique autour de `modify_position_sltp()`
- Syntaxe plus claire pour les modifications du TP seul

**Comportements clés :**

- Le Stop Loss reste inchangé
- Doit respecter le niveau de stop minimum du broker
- Le TP doit être valide pour le sens de la position
- Appelle en interne `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ Sous le capot

```
MT5Sugar.modify_position_tp()
    ↓ appelle
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ récupère la position
MT5Service.get_opened_orders()
    ↓ construit OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ terminal MT5
```

**Chaîne d'appels :**

1. Sugar appelle modify_position_sltp() avec le paramètre tp et sl=None
2. Voir [modify_position_sltp](modify_position_sltp.md) pour la chaîne complète
3. La valeur du Stop Loss est conservée depuis la position actuelle

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1315`
- Appel interne : `src/pymt5/mt5_sugar.py:1196`

---

## Quand l'utiliser

**Utilisez `modify_position_tp()` quand :**

- Vous devez seulement changer le Take Profit
- Vous repoussez l'objectif de profit
- Vous ajoutez un TP à une position sans TP
- Le Stop Loss doit rester inchangé

**À ne pas utiliser quand :**

- Vous devez modifier à la fois le SL et le TP (utilisez `modify_position_sltp()`)
- Vous voulez modifier uniquement le SL (utilisez `modify_position_sl()`)

---

## 🔗 Exemples

### Exemple 1 : ajouter un TP à une position

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir une position sans TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # Pas de TP au départ
    )

    print(f"Position ouverte : #{ticket} avec SL seulement")

    # Plus tard, ajouter un Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # TP à 100 pips

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP ajouté à {tp_price}")

```

### Exemple 2 : repousser l'objectif de profit

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir avec un TP conservateur
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # Ratio R/R conservateur de 1:1
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"TP initial : {initial_tp} (50 pips)")

    # Si la tendance se poursuit, repousser le TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # Repousser le TP à 100 pips
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP repoussé à {new_tp} (100 pips)")

```

### Exemple 3 : TP dynamique selon la volatilité

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir une position
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # Calculer le TP d'après le mouvement de prix récent (simplifié)
    # Dans un cas réel, utilisez l'ATR ou une autre mesure de volatilité
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # Fixer le TP à 3x le spread actuel
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP dynamique fixé à {tp_price}")
        print(f"Distance du TP : {tp_distance:.5f}")

```

---

## Pièges courants

**Piège 1 : oublier que le SL reste inchangé**
```python
# Si la position avait un SL à 1.0800, il reste à 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# Le SL est toujours 1.0800, il n'est pas supprimé
```

**Solution :** pour modifier aussi le SL, utilisez modify_position_sltp()
```python
# Modifier les deux
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Piège 2 : mauvais sens du TP**
```python
# Position BUY à 1.0850
ticket = await sugar.buy_market()

# ERREUR : TP en dessous du prix d'entrée
await sugar.modify_position_tp(ticket, tp=1.0800)  # Mauvais sens
```

**Solution :** rappelez-vous que pour un BUY, le TP est au-dessus de l'entrée
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Correct
```

**Piège 3 : fixer le TP trop proche**
```python
# Le broker exige une distance minimale
bid = await sugar.get_bid()  # 1.0850

# ERREUR : TP à seulement 2 pips (le minimum du broker est de 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# Renvoie False
```

**Solution :** respectez le niveau de stop minimum du broker
```python
bid = await sugar.get_bid()

# Utiliser au moins le minimum du broker (par exemple 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## Astuces

**Astuce 1 : supprimer le TP en le mettant à 0**
```python
# Supprimer le Take Profit (garder le SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**Astuce 2 : adapter le TP à la taille de la position**
```python
# Positions plus grandes = TP plus proche (moins de risque)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Grande position : TP conservateur (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # Petite position : TP agressif (100 pips)
        tp = pos.price_open + 0.0100

    # Pour les positions BUY
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**Astuce 3 : ajustement progressif du TP**
```python
# Repousser le TP à mesure que la position passe en profit
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Objectifs progressifs

for new_tp in tps:
    # Attendre que le prix se rapproche du TP actuel
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP repoussé à {new_tp}")
```

---

## 📚 Voir aussi

- [modify_position_sl](modify_position_sl.md) - Modifier uniquement le Stop Loss
- [modify_position_sltp](modify_position_sltp.md) - Modifier à la fois le SL et le TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Ouvrir avec SL/TP
- [close_position](close_position.md) - Fermer une position
