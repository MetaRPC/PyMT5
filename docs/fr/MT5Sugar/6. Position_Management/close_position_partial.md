# Fermer partiellement une position (`close_position_partial`)

> **Méthode Sugar :** ferme une partie d'une position selon le volume spécifié.

**Informations sur l'API :**

* **Méthode :** `sugar.close_position_partial(ticket, volume)`
* **Renvoie :** `True` si la fermeture partielle a réussi, `False` sinon
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Valeur par défaut | Description |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Oui | - | Numéro de ticket de la position |
| `volume` | `float` | Oui | - | Volume à fermer (doit être inférieur au volume de la position) |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `bool` | `True` si la fermeture partielle a réussi (return_code == 10009), `False` sinon |

**Exceptions :**

- `ValueError` si la position est introuvable
- `ValueError` si volume >= le volume de la position

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Ferme le volume spécifié d'une position ouverte
- Le volume restant demeure sous la forme de la position d'origine
- Crée un ordre de marché opposé pour le volume spécifié
- Le ticket de la position d'origine est conservé avec un volume réduit

**Comportements clés :**

- Le volume doit être inférieur au volume de la position
- Positions BUY : fermées avec un SELL au prix BID
- Positions SELL : fermées avec un BUY au prix ASK
- La position restante conserve le même numéro de ticket
- Utilise un slippage par défaut de 10 points

---

## ⚡ Sous le capot

```
MT5Sugar.close_position_partial()
    ↓ récupère la position
MT5Service.get_opened_orders()
    ↓ valide volume < position.volume
    ↓ détermine le type d'ordre opposé
    ↓ récupère le prix actuel
MT5Service.get_symbol_tick()
    ↓ construit OrderSendRequest (direction opposée)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ terminal MT5
```

**Chaîne d'appels :**

1. Sugar récupère toutes les positions pour trouver le ticket correspondant
2. Lève ValueError si la position est introuvable
3. Valide volume < position.volume (lève une exception si >=)
4. Détermine le type d'ordre opposé (BUY→SELL, SELL→BUY)
5. Récupère le prix du tick actuel (BID pour SELL, ASK pour BUY)
6. Crée OrderSendRequest avec l'opération opposée et le volume partiel
7. Envoie l'ordre via Service.place_order()
8. Renvoie True si returned_code == 10009

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1241`
- Service : `src/pymt5/mt5_service.py:929`
- Account : `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quand l'utiliser

**Utilisez `close_position_partial()` quand :**

- Vous prenez des profits partiels à certains niveaux
- Vous allégez progressivement vos positions
- Vous réduisez l'exposition tout en gardant la position ouverte
- Vous mettez en œuvre des stratégies de sortie par paliers

**À ne pas utiliser quand :**

- Vous voulez fermer la position entière (utilisez `close_position()`)
- Le volume est égal ou supérieur au volume de la position
- La position est déjà fermée

---

## 🔗 Exemples

### Exemple 1 : prendre la moitié des profits

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir une position de 0.1 lot
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Position ouverte : #{ticket}, 0.10 lot")

    # Attendre le profit (simplifié)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Fermer la moitié de la position
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("0.05 lot fermé, 0.05 lot restant")
    else:
        print("Échec de la fermeture partielle")

```

### Exemple 2 : stratégie de sortie par paliers

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir une position de 0.3 lot
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Position : #{ticket}, 0.30 lot à {entry_price}")

    # Sortie en 3 étapes
    targets = [
        (entry_price + 0.0030, 0.10, "Objectif 1 : +30 pips"),
        (entry_price + 0.0060, 0.10, "Objectif 2 : +60 pips"),
        (entry_price + 0.0100, 0.10, "Objectif 3 : +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # Attendre que le prix atteigne l'objectif
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - {close_volume} lot fermé")
                    break

            await asyncio.sleep(5)

    print("Tous les objectifs atteints, position entièrement fermée")

```

### Exemple 3 : réduction du risque sur profit

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir une position
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Fermer 75 % à 50 pips de profit, laisser courir 25 %
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # Fermer 0.15 lot (75 %), garder 0.05 lot (25 %)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("75 % fermés, on laisse courir 25 % avec un trailing stop")

                # Placer les 0.05 lot restants au seuil de rentabilité
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## Pièges courants

**Piège 1 : volume trop grand**
```python
# La position a 0.10 lot
ticket = await sugar.buy_market(volume=0.10)

# ERREUR : impossible de fermer 0.10 ou plus
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**Solution :** fermez toujours un volume inférieur à celui de la position
```python
# Fermer une partie, pas tout
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**Piège 2 : ne pas suivre le volume restant**
```python
# Ouvrir 0.10 lot
ticket = await sugar.buy_market(volume=0.10)

# Fermer 0.05 lot
await sugar.close_position_partial(ticket, volume=0.05)

# ERREUR : impossible de fermer 0.06 (il ne reste que 0.05)
await sugar.close_position_partial(ticket, volume=0.06)
```

**Solution :** suivez ou vérifiez le volume restant
```python
# Vérifier le volume de la position avant de fermer
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Volume restant : {remaining}")

        # Ne fermer que ce qui reste
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**Piège 3 : plusieurs fermetures partielles sans mettre à jour le volume**
```python
# Ouvrir 0.30 lot
ticket = await sugar.buy_market(volume=0.30)

# Fermer par étapes
await sugar.close_position_partial(ticket, 0.10)  # reste 0.20
await sugar.close_position_partial(ticket, 0.10)  # reste 0.10
await sugar.close_position_partial(ticket, 0.10)  # reste 0.00

# ERREUR : position entièrement fermée, ticket invalide pour d'autres fermetures partielles
await sugar.close_position_partial(ticket, 0.05)
```

**Solution :** vérifiez si la position existe encore
```python
# Après chaque fermeture partielle, vérifier que la position existe
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Vérifier si la position existe encore
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Position entièrement fermée")
```

---

## Astuces

**Astuce 1 : alléger en pourcentage**
```python
# Obtenir le volume actuel de la position
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # Fermer 50 % de la position
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"50 % fermés : {close_volume} lot")
```

**Astuce 2 : combiner avec un ajustement du SL**
```python
# Fermer partiellement et déplacer le SL au seuil de rentabilité
entry_price = 1.0850

# Fermer 50 %
await sugar.close_position_partial(ticket, volume=0.05)

# Déplacer le SL au seuil de rentabilité pour le reste
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**Astuce 3 : stratégie de sortie en pyramide**
```python
# Sortir en pyramide (les montants les plus gros d'abord)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # Fermer la moitié
    (0.10, "33%"),  # Fermer un tiers du reste
    (0.05, "17%")   # Laisser courir un petit montant
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"Fermé {label} : {volume} lot")

    await asyncio.sleep(60)  # Attendre entre les sorties
```

---

## 📚 Voir aussi

- [close_position](close_position.md) - Fermer la position entière
- [close_all_positions](close_all_positions.md) - Fermer toutes les positions
- [modify_position_sltp](modify_position_sltp.md) - Modifier le SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Ouvrir une position BUY
