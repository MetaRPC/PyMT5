## market_book_add / market_book_get / market_book_release — Como funciona

---

## 📌 Visão geral

Este exemplo mostra **o ciclo de vida completo do trabalho com a Depth of Market (DOM)**:

1. assinar o DOM de um símbolo
2. recuperar periodicamente o estado atual do order book
3. exibir os níveis de ordens
4. encerrar corretamente a assinatura

Aqui o DOM é usado como **um estado de mercado ao vivo** que se atualiza ao longo do tempo, enquanto os métodos de baixo nível servem como fontes de dados e operações de controle.

---

## Métodos usados

Este exemplo usa três métodos de baixo nível:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

Seus papéis:

* `market_book_add` — abre o DOM e registra a assinatura
* `market_book_get` — retorna o snapshot atual do order book
* `market_book_release` — fecha o DOM e libera os recursos

---

## 🧩 Exemplo de código — Assinar e monitorar o DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Assina e monitora o DOM pela duração especificada"""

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
        # 1. Assina o DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Não foi possível assinar o DOM de {symbol}")
            return

        print(f"[SUBSCRIBED] Monitorando o DOM de {symbol} por {duration} segundos\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Lê periodicamente o snapshot do DOM
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # limpa a tela

            print(f"=== Profundidade de mercado de {symbol} ===")
            print(f"Total de níveis: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Tipo':<10} {'Preço':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Cancela a assinatura do DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Monitoramento do DOM de {symbol} interrompido")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Explicação detalhada

---

### 1️⃣ Assinando o DOM

```python
result = await account.market_book_add(symbol)
```

Nesta etapa:

* o terminal abre o order book do símbolo
* o servidor começa a manter o estado do DOM
* uma flag de sucesso da operação é retornada

Sem esta etapa, `market_book_get` não funcionará.

---

### 2️⃣ Loop de monitoramento

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

O loop:

* roda pelo tempo especificado
* solicita regularmente o estado atual do DOM
* não armazena histórico — apenas o snapshot atual

---

### 3️⃣ Obtendo o estado atual do order book

```python
dom_data = await account.market_book_get(symbol)
```

O método retorna:

* uma lista de níveis de ordens
* cada nível contém preço, volume e tipo

Isto é **um snapshot do estado do mercado no momento atual**.

---

### 4️⃣ Exibindo os níveis

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

O código do usuário:

* escolhe quantos níveis exibir
* interpreta o tipo de ordem (BUY / SELL)
* formata a saída

A API não participa da visualização.

---

### 5️⃣ Encerrando a assinatura

```python
await account.market_book_release(symbol)
```

Importante:

* o DOM deve ser fechado explicitamente
* isso libera recursos no servidor e no terminal
* sem isso, a assinatura permanecerá ativa

---

## O papel dos métodos de baixo nível

Limite claro de responsabilidade:

**`market_book_add`**:

* abre o DOM
* registra a assinatura

**`market_book_get`**:

* retorna o snapshot atual do order book
* não transmite dados em streaming

**`market_book_release`**:

* fecha o DOM
* libera os recursos

**Código do usuário**:

* determina a frequência de polling
* formata os dados
* decide por quanto tempo monitorar o mercado

---

## Resumo

Este exemplo ilustra o padrão padrão de DOM:

> **assinar → recuperar o estado regularmente → processar → cancelar a assinatura corretamente**

Os métodos de baixo nível controlam o acesso ao DOM, enquanto toda a lógica de monitoramento e uso dos dados permanece do lado do usuário.
