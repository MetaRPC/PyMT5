## symbol_is_synchronized — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como usar o método assíncrono de baixo nível `symbol_is_synchronized()` para determinar **se um símbolo está pronto para uso** e como implementar, com base nele, a espera pela sincronização do símbolo com o servidor.

A sincronização de um símbolo significa que:

* o terminal carregou os dados do instrumento
* o símbolo está disponível para obtenção de cotações, sessões e ticks

Antes de a sincronização ser concluída, muitos métodos de mercado podem retornar dados vazios ou incorretos.

---

## Assinatura do método

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos principais:

* O método é assíncrono e chamado com `await`
* `symbol` — nome do símbolo de trading
* O método retorna um objeto com o flag de sincronização
* O método não inicia a sincronização, apenas informa o estado atual

---

## 🧩 Exemplo de código — Esperando a sincronização do símbolo

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} já sincronizado")
        return True

    print(f"Selecionando {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} sincronizado após {attempt + 1} tentativa(s)")
            return True

        print(f"Tentativa {attempt + 1}/{max_retries}: ainda aguardando...")

    print(f"Falha ao sincronizar {symbol} após {max_retries} tentativas")
    return False
```

Este exemplo demonstra um padrão típico: **verificar → iniciar → esperar → verificar de novo**.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Verificando o estado atual de sincronização

```python
result = await account.symbol_is_synchronized(symbol)
```

Nesta etapa:

* uma chamada assíncrona é realizada
* o servidor informa se o símbolo está sincronizado
* o resultado está disponível no campo `result.synchronized`

Se o valor for `True`, nenhum trabalho adicional é necessário.

---

### 2️⃣ Selecionando o símbolo no terminal

```python
await account.symbol_select(symbol, True)
```

Se o símbolo ainda não estiver sincronizado:

* ele é forçosamente selecionado (adicionado) ao Market Watch
* isso inicia o processo de carregamento de dados do símbolo

Importante: a sincronização não acontece instantaneamente.

---

### 3️⃣ Verificações repetidas com espera

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

É implementada uma espera com atraso crescente:

* primeira tentativa — após 0,5 segundo
* o atraso aumenta gradualmente a seguir

Isso permite que o servidor conclua o carregamento dos dados.

---

### 4️⃣ Verificando o resultado após a espera

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

Após cada pausa:

* uma nova verificação é realizada
* se a sincronização estiver concluída, a função retorna `True`

---

### 5️⃣ Lidando com a falha de sincronização

```python
print(f"Falha ao sincronizar {symbol} após {max_retries} tentativas")
return False
```

Se, após todas as tentativas, o símbolo não estiver sincronizado:

* ele é considerado indisponível
* nenhum trabalho adicional é realizado com ele

---

## O papel do método de baixo nível

Limite claro de responsabilidade:

**`symbol_is_synchronized()`**:

* informa o estado atual de sincronização do símbolo
* não inicia o carregamento de dados
* não espera a conclusão da sincronização

**`ensure_symbol_synchronized()`**:

* decide o que fazer quando a sincronização está ausente
* inicia a seleção do símbolo
* implementa a espera e as novas tentativas
* toma a decisão final

---

## Resumo

Este exemplo ilustra um padrão típico de trabalho com estados na API de baixo nível:

> **verificar estado → iniciar ação → verificar de novo → decisão**

O método `symbol_is_synchronized()` fornece apenas informações sobre o estado atual, enquanto toda a lógica de espera e gerenciamento do processo de sincronização é implementada do lado do código do usuário.
