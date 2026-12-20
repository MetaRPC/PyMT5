# Modifier uniquement le Stop Loss d'une position (`modify_position_sl`)

> **Méthode Sugar :** méthode pratique pour modifier uniquement le Stop Loss d'une position.

**Informations sur l'API :**

* **Méthode :** `sugar.modify_position_sl(ticket, sl)`
* **Renvoie :** `True` si la modification a réussi, `False` sinon
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Valeur par défaut | Description |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Oui | - | Numéro de ticket de la position |
| `sl` | `float` | Oui | - | Nouveau prix de Stop Loss |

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

- Modifie uniquement le prix du Stop Loss
- Laisse le Take Profit inchangé
- Wrapper pratique autour de `modify_position_sltp()`
- Syntaxe plus claire pour les modifications du SL seul

**Comportements clés :**

- Le Take Profit reste inchangé
- Doit respecter le niveau de stop minimum du broker
- Le SL doit être valide pour le sens de la position
- Appelle en interne `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ Sous le capot

```
MT5Sugar.modify_position_sl()
    ↓ appelle
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ récupère la position
MT5Service.get_opened_orders()
    ↓ construit OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ terminal MT5
```

**Chaîne d'appels :**

1. Sugar appelle modify_position_sltp() avec le paramètre sl et tp=None
2. Voir [modify_position_sltp](modify_position_sltp.md) pour la chaîne complète
3. La valeur du Take Profit est conservée depuis la position actuelle

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1299`
- Appel interne : `src/pymt5/mt5_sugar.py:1196`

---

## Quand l'utiliser

**Utilisez `modify_position_sl()` quand :**

- Vous devez seulement changer le Stop Loss
- Vous mettez en œuvre des trailing stops
- Vous déplacez le SL au seuil de rentabilité
- Le Take Profit doit rester inchangé

**À ne pas utiliser quand :**

- Vous devez modifier à la fois le SL et le TP (utilisez `modify_position_sltp()`)
- Vous voulez modifier uniquement le TP (utilisez `modify_position_tp()`)

---

## 🔗 Exemples

### Exemple 1 : déplacer le SL au seuil de rentabilité

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir une position à 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Attendre 30 pips de profit
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # Déplacer le SL au seuil de rentabilité (le TP reste à l'objectif d'origine)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL déplacé au seuil de rentabilité : {entry_price}")
                break

        await asyncio.sleep(5)

```

### Exemple 2 : resserrer le Stop Loss

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir avec un SL de 50 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"SL initial : {initial_sl}")

    # Après un certain temps, resserrer à 30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL resserré à : {new_sl}")

```

### Exemple 3 : trailing stop simple

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir une position
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # SL initial
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # Suivre le stop
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # Ne déplacer le SL que vers le haut
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL suivi jusqu'à : {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Pièges courants

**Piège 1 : oublier que le TP reste inchangé**
```python
# Si la position avait un TP à 1.0950, il reste à 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# Le TP est toujours 1.0950, il n'est pas supprimé
```

**Solution :** pour modifier aussi le TP, utilisez modify_position_sltp()
```python
# Modifier les deux
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**Piège 2 : mauvais sens du SL**
```python
# Position BUY à 1.0850
ticket = await sugar.buy_market()

# ERREUR : SL au-dessus du prix d'entrée
await sugar.modify_position_sl(ticket, sl=1.0900)  # Mauvais sens
```

**Solution :** rappelez-vous que pour un BUY, le SL est sous l'entrée
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Correct
```

**Piège 3 : ne pas vérifier la valeur de retour**
```python
# La modification peut échouer (limites du broker, etc.)
await sugar.modify_position_sl(ticket, sl=1.0800)
# Le SL peut ne pas avoir changé en cas d'échec
```

**Solution :** vérifiez la valeur de retour
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("Échec de la modification du SL")
```

---

## Astuces

**Astuce 1 : supprimer le SL en le mettant à 0**
```python
# Supprimer le Stop Loss (garder le TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**Astuce 2 : modifier le SL de toutes les positions en lot**
```python
# Déplacer toutes les positions au seuil de rentabilité
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # Déplacer le SL au prix d'entrée
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Position #{pos.ticket} déplacée au seuil de rentabilité")
```

**Astuce 3 : resserrement progressif du SL**
```python
# Resserrer progressivement le SL à mesure que le prix évolue
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Progressivement plus serré

for new_sl in stops:
    # Attendre que le prix justifie un SL plus serré
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL resserré à {new_sl}")
```

---

## 📚 Voir aussi

- [modify_position_tp](modify_position_tp.md) - Modifier uniquement le Take Profit
- [modify_position_sltp](modify_position_sltp.md) - Modifier à la fois le SL et le TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Ouvrir avec SL/TP
- [close_position](close_position.md) - Fermer une position
