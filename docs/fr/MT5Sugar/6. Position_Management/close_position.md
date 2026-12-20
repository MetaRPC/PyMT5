# Fermer complètement une position (`close_position`)

> **Méthode Sugar :** ferme une position ouverte par numéro de ticket en un seul appel.

**Informations sur l'API :**

* **Méthode :** `sugar.close_position(ticket: int)`
* **Renvoie :** `True` si la fermeture a réussi, `False` sinon
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Valeur par défaut | Description |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Oui | - | Numéro de ticket de la position à fermer |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `bool` | `True` si la position est fermée (return_code == 10009), `False` sinon |

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Ferme la position entière par numéro de ticket
- Crée automatiquement un ordre de marché opposé (BUY→SELL, SELL→BUY)
- Renvoie un statut de réussite booléen
- Valide le code de retour du terminal

**Comportements clés :**

- Les positions BUY sont fermées avec un SELL au prix BID
- Les positions SELL sont fermées avec un BUY au prix ASK
- Renvoie False si la fermeture a échoué (pas d'exception)
- La position est retirée du terminal en cas de succès

---

## ⚡ Sous le capot

```
MT5Sugar.close_position()
    ↓ construit OrderCloseRequest
MT5Service.close_order()
    ↓ appelle
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ terminal MT5
```

**Chaîne d'appels :**

1. Sugar crée OrderCloseRequest avec le ticket
2. Sugar appelle Service.close_order()
3. Service transmet à Account.order_close()
4. Account envoie la requête gRPC au terminal
5. Le terminal crée un ordre de marché opposé pour fermer la position
6. Sugar vérifie return_code == 10009 (TRADE_RETCODE_DONE)
7. Renvoie True en cas de succès, False en cas d'échec

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1141`
- Service : `src/pymt5/mt5_service.py:996`
- Account : `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## Quand l'utiliser

**Utilisez `close_position()` quand :**

- Vous devez sortir complètement d'une position
- Vous prenez vos profits ou coupez vos pertes manuellement
- Vous fermez une position en urgence
- Vous faites le ménage en fin de session de trading

**À ne pas utiliser quand :**

- Vous voulez une fermeture partielle (utilisez `close_position_partial()`)
- Vous voulez fermer toutes les positions (utilisez `close_all_positions()`)
- La position est déjà fermée

---

## 🔗 Exemples

### Exemple 1 : fermeture de base d'une position

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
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
    print(f"Position ouverte : #{ticket}")

    # Fermer la position
    success = await sugar.close_position(ticket)

    if success:
        print(f"Position #{ticket} fermée avec succès")
    else:
        print(f"Échec de la fermeture de la position #{ticket}")
```

### Exemple 2 : fermeture avec vérification du profit

```python
async def close_with_profit_check():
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

    # Surveiller le profit
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Profit actuel : ${profit:.2f}")

        # Fermer si profit >= $50 ou perte >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Position fermée à ${profit:.2f}")
                break
            else:
                print("Échec de la fermeture, nouvelle tentative...")

        await asyncio.sleep(5)
```

### Exemple 3 : fermer plusieurs positions

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir plusieurs positions
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Position {i+1} : #{ticket}")

    # Fermer chaque position
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Fermée #{ticket}")
        else:
            print(f"Échec #{ticket}")
```

---

## Pièges courants

**Piège 1 : ne pas vérifier la valeur de retour**
```python
# MAUVAIS : supposer que la fermeture réussit toujours
await sugar.close_position(ticket)
# La position peut rester ouverte si la fermeture a échoué !
```

**Solution :** vérifiez toujours la valeur de retour
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Échec de la fermeture de la position {ticket}")
    # Gérer l'échec (réessayer, alerter, etc.)
```

**Piège 2 : tenter de fermer une position déjà fermée**
```python
# Fermer la position
await sugar.close_position(ticket)

# ERREUR : tenter de fermer à nouveau
await sugar.close_position(ticket)  # Renvoie False
```

**Solution :** suivez les positions fermées
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Plus tard : vérifier avant de fermer
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**Piège 3 : ignorer les conditions de marché**
```python
# Marché fermé le week-end
success = await sugar.close_position(ticket)  # Renvoie False
```

**Solution :** vérifiez les horaires de marché ou gérez l'échec proprement
```python
success = await sugar.close_position(ticket)

if not success:
    # Peut être un marché fermé, un problème de connexion, etc.
    print("Échec de la fermeture - vérifiez l'état du marché")
```

---

## Astuces

**Astuce 1 : utiliser try-except pour la robustesse**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Position fermée")
    else:
        print("La fermeture a renvoyé False")

except Exception as e:
    print(f"Exception pendant la fermeture : {e}")
```

**Astuce 2 : combiner avec la vérification du profit de la position**
```python
# Obtenir le profit final avant de fermer
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Fermée avec un profit : ${profit:.2f}")
```

**Astuce 3 : fermer les positions par numéro magique**
```python
# Obtenir toutes les positions
positions_data = await sugar._service.get_opened_orders()

# Fermer uniquement les positions ayant un numéro magique donné
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Fermée magic {magic_to_close} : #{pos.ticket}")
```

---

## 📚 Voir aussi

- [close_all_positions](close_all_positions.md) - Fermer toutes les positions ouvertes
- [close_position_partial](close_position_partial.md) - Fermer partiellement une position
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Ouvrir une position BUY
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Ouvrir une position SELL
