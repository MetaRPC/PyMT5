# Modifier le SL/TP d'une position (`modify_position_sltp`)

> **Méthode Sugar :** modifie le Stop Loss et/ou le Take Profit d'une position ouverte.

**Informations sur l'API :**

* **Méthode :** `sugar.modify_position_sltp(ticket, sl, tp)`
* **Renvoie :** `True` si la modification a réussi, `False` sinon
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Valeur par défaut | Description |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Oui | - | Numéro de ticket de la position |
| `sl` | `Optional[float]` | Non | `None` | Nouveau prix de Stop Loss (None pour conserver l'actuel) |
| `tp` | `Optional[float]` | Non | `None` | Nouveau prix de Take Profit (None pour conserver l'actuel) |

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

- Récupère la position actuelle par ticket
- Modifie le Stop Loss et/ou le Take Profit
- Conserve les valeurs non modifiées
- Valide la modification auprès du terminal

**Comportements clés :**

- Passez `None` pour conserver le SL ou le TP actuel inchangé
- Doit respecter le niveau de stop minimum du broker
- Le SL/TP doit être valide pour le sens de la position
- Renvoie False si la modification a échoué

---

## ⚡ Sous le capot

```
MT5Sugar.modify_position_sltp()
    ↓ récupère la position
MT5Service.get_opened_orders()
    ↓ trouve la position, conserve le SL/TP actuel
    ↓ construit OrderModifyRequest
MT5Service.modify_order()
    ↓ appelle
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ terminal MT5
```

**Chaîne d'appels :**

1. Sugar récupère toutes les positions via Service.get_opened_orders()
2. Sugar recherche la position dont le ticket correspond
3. Si elle est introuvable, lève ValueError
4. Sugar conserve le SL/TP actuel si les nouvelles valeurs valent None
5. Sugar crée OrderModifyRequest avec le ticket et le nouveau SL/TP
6. Sugar appelle Service.modify_order()
7. Service transmet à Account.order_modify()
8. Renvoie True si returned_code == 10009, False sinon

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1196`
- Service : `src/pymt5/mt5_service.py:963`
- Account : `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## Quand l'utiliser

**Utilisez `modify_position_sltp()` quand :**

- Vous ajustez le Stop Loss après que la position passe en profit
- Vous définissez un Take Profit après l'ouverture de la position
- Vous mettez en œuvre des stratégies de trailing stop
- Vous ajustez la gestion du risque

**À ne pas utiliser quand :**

- Vous voulez modifier uniquement le SL (utilisez `modify_position_sl()` pour plus de clarté)
- Vous voulez modifier uniquement le TP (utilisez `modify_position_tp()` pour plus de clarté)
- La position est déjà fermée

---

## 🔗 Exemples

### Exemple 1 : ajouter un SL/TP à une position existante

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir une position sans SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Position ouverte : #{ticket}")

    # Ajouter un SL/TP après l'ouverture
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss à 1.0800
        tp=1.0950   # Take Profit à 1.0950
    )

    if success:
        print("SL/TP ajoutés avec succès")
    else:
        print("Échec de l'ajout du SL/TP")

```

### Exemple 2 : déplacer le Stop Loss au seuil de rentabilité

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir une position BUY à 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # SL initial 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Surveiller la position
    while True:
        current_price = await sugar.get_bid()

        # Déplacer le SL au seuil de rentabilité à 30 pips de profit
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Déplacer le SL à l'entrée (seuil de rentabilité)
                tp=None          # Conserver le TP inchangé
            )

            if success:
                print("Stop Loss déplacé au seuil de rentabilité")
                break

        await asyncio.sleep(5)

```

### Exemple 3 : trailing stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir une position BUY
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # SL initial 50 pips

    # Définir le SL initial
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # Suivre le stop
    while True:
        current_price = await sugar.get_bid()

        # Mettre à jour le meilleur prix
        if current_price > best_price:
            best_price = current_price

            # Calculer le nouveau SL
            new_sl = best_price - trailing_distance

            # Ne déplacer le SL que vers le haut, jamais vers le bas
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL suivi jusqu'à {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Pièges courants

**Piège 1 : mauvais sens du SL/TP**
```python
# Position BUY ouverte à 1.0850
ticket = await sugar.buy_market()

# ERREUR : SL au-dessus de l'entrée, TP en dessous de l'entrée (inversés !)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # FAUX : SL au-dessus de l'entrée
    tp=1.0800   # FAUX : TP en dessous de l'entrée
)
# La modification échouera probablement
```

**Solution :** rappelez-vous que pour un BUY, le SL est en dessous et le TP au-dessus
```python
# Position BUY à 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Correct : SL en dessous de l'entrée
    tp=1.0950   # Correct : TP au-dessus de l'entrée
)
```

**Piège 2 : ne pas gérer la position introuvable**
```python
# Position déjà fermée ou ticket invalide
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**Solution :** vérifiez d'abord que la position existe
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Position {ticket} introuvable")
```

**Piège 3 : SL/TP trop proche du prix actuel**
```python
# Le broker exige un niveau de stop minimum de 10 pips
bid = await sugar.get_bid()  # 1.0850

# ERREUR : SL à seulement 2 pips (le minimum du broker est de 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # Trop proche !
)
# Renvoie False
```

**Solution :** respectez le niveau de stop minimum du broker
```python
bid = await sugar.get_bid()

# Utiliser au moins le minimum du broker (par exemple 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # À 10 pips
)
```

---

## Astuces

**Astuce 1 : ne modifier que ce dont vous avez besoin**
```python
# Modifier uniquement le SL, conserver le TP inchangé
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Modifier uniquement le TP, conserver le SL inchangé
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# Modifier les deux
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Astuce 2 : supprimer le SL/TP en les mettant à 0**
```python
# Supprimer le Stop Loss et le Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**Astuce 3 : modifier plusieurs positions en lot**
```python
# Modifier le SL de toutes les positions
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # Déplacer le SL au seuil de rentabilité pour toutes les positions rentables
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Prix d'entrée
            tp=None
        )
        print(f"Position #{pos.ticket} déplacée au seuil de rentabilité")
```

---

## 📚 Voir aussi

- [modify_position_sl](modify_position_sl.md) - Modifier uniquement le Stop Loss
- [modify_position_tp](modify_position_tp.md) - Modifier uniquement le Take Profit
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Ouvrir avec SL/TP
- [close_position](close_position.md) - Fermer complètement une position
