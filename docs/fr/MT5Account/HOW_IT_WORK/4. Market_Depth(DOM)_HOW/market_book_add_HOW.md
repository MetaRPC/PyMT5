## market_book_add / market_book_get / market_book_release — Comment ça marche

---

## 📌 Vue d'ensemble

Cet exemple montre **le cycle de vie complet du travail avec la profondeur de marché (DOM)** :

1. s'abonner au DOM d'un symbole
2. récupérer périodiquement l'état actuel du carnet d'ordres
3. afficher les niveaux d'ordres
4. fermer correctement l'abonnement

Ici, le DOM est utilisé comme **un état de marché en direct** qui se met à jour au fil du temps, tandis que les méthodes de bas niveau servent de sources de données et d'opérations de contrôle.

---

## Méthodes utilisées

Cet exemple utilise trois méthodes de bas niveau :

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

Leurs rôles :

* `market_book_add` — ouvre le DOM et enregistre l'abonnement
* `market_book_get` — renvoie un instantané actuel du carnet d'ordres
* `market_book_release` — ferme le DOM et libère les ressources

---

## 🧩 Exemple de code — S'abonner au DOM et le surveiller

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """S'abonner au DOM et le surveiller pendant la durée indiquée"""

    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 1. S'abonner au DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[ÉCHEC] Impossible de s'abonner au DOM de {symbol}")
            return

        print(f"[ABONNÉ] Surveillance du DOM de {symbol} pendant {duration} secondes\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Lire périodiquement un instantané du DOM
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # effacer l'écran

            print(f"=== Profondeur de marché de {symbol} ===")
            print(f"Niveaux totaux : {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Prix':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Se désabonner du DOM
        await account.market_book_release(symbol)
        print(f"\n[DÉSABONNÉ] Arrêt de la surveillance du DOM de {symbol}")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Explication détaillée

---

### 1️⃣ S'abonner au DOM

```python
result = await account.market_book_add(symbol)
```

À cette étape :

* le terminal ouvre le carnet d'ordres du symbole
* le serveur commence à maintenir l'état du DOM
* un indicateur de succès de l'opération est renvoyé

Sans cette étape, `market_book_get` ne fonctionnera pas.

---

### 2️⃣ Boucle de surveillance

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

La boucle :

* s'exécute pendant la durée spécifiée
* demande régulièrement l'état actuel du DOM
* ne conserve pas d'historique — uniquement l'instantané actuel

---

### 3️⃣ Obtenir l'état actuel du carnet d'ordres

```python
dom_data = await account.market_book_get(symbol)
```

La méthode renvoie :

* une liste de niveaux d'ordres
* chaque niveau contient le prix, le volume et le type

Il s'agit d'**un instantané de l'état du marché à l'instant présent**.

---

### 4️⃣ Afficher les niveaux

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

Le code utilisateur :

* choisit combien de niveaux afficher
* interprète le type d'ordre (BUY / SELL)
* met en forme la sortie

L'API ne participe pas à la visualisation.

---

### 5️⃣ Fermer l'abonnement

```python
await account.market_book_release(symbol)
```

Important :

* le DOM doit être fermé explicitement
* cela libère les ressources sur le serveur et le terminal
* sans cela, l'abonnement restera actif

---

## Le rôle des méthodes de bas niveau

Frontière claire des responsabilités :

**`market_book_add`** :

* ouvre le DOM
* enregistre l'abonnement

**`market_book_get`** :

* renvoie un instantané actuel du carnet d'ordres
* ne diffuse pas les données en stream

**`market_book_release`** :

* ferme le DOM
* libère les ressources

**Le code utilisateur** :

* détermine la fréquence d'interrogation
* met en forme les données
* décide combien de temps surveiller le marché

---

## Résumé

Cet exemple illustre le schéma standard du DOM :

> **s'abonner → récupérer régulièrement l'état → traiter → se désabonner correctement**

Les méthodes de bas niveau contrôlent l'accès au DOM, tandis que toute la logique de surveillance et d'utilisation des données reste du côté utilisateur.
