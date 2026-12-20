## symbol_exist — Como funciona

---

## 📌 Visão geral

Este exemplo demonstra como verificar **se um símbolo de trading existe no terminal** usando o método assíncrono de baixo nível `symbol_exist()`.

O método é usado para validação básica dos dados de entrada: antes de assinar, antes de operar ou antes de carregar os parâmetros de um símbolo.

Ele responde a apenas uma pergunta:

> *Existe um símbolo com este nome conhecido pelo terminal?*

---

## Assinatura do método

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos-chave:

* O método é assíncrono e deve ser chamado com `await`
* `symbol` — nome do símbolo como string (por exemplo, `"EURUSD"`)
* `deadline` e `cancellation_event` controlam o tempo de execução
* O método retorna um objeto com informações sobre a existência do símbolo

---

## 🧩 Exemplo de código — Verificando vários símbolos

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERRO]"
        print(f"{status} {symbol}: {'existe' if exists else 'não encontrado'}")

    return results
```

Neste exemplo, `symbol_exist()` é usado para verificar sequencialmente uma lista de símbolos.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Iterando pela lista de símbolos

```python
for symbol in symbols:
```

A função percorre uma lista de strings, onde cada string é o nome de um símbolo de trading.

As verificações são realizadas **sequencialmente**, para cada símbolo separadamente.

---

### 2️⃣ Verificando a existência do símbolo

```python
data = await account.symbol_exist(symbol=symbol)
```

Nesta etapa, uma chamada assíncrona é executada.

* O nome do símbolo é passado ao método
* O terminal verifica se tal símbolo é conhecido
* O resultado é retornado como um objeto de resposta

O método não lança um erro se o símbolo não for encontrado — essa informação é retornada nos dados da resposta.

---

### 3️⃣ Extraindo o resultado da verificação

```python
results[symbol] = data.exists
```

O objeto de resposta contém o campo `exists`.

* `True` — o símbolo existe
* `False` — o símbolo não foi encontrado

Apenas esse fato é salvo no dicionário, sem informações adicionais sobre o símbolo.

---

### 4️⃣ Processando os resultados

```python
for symbol, exists in results.items():
```

Depois que todas as verificações são concluídas, os resultados são processados separadamente.

Isso permite:

* Primeiro coletar os dados
* Depois tomar decisões ou exibir informações

---

### 5️⃣ Exibindo as informações

```python
status = "[OK]" if exists else "[ERRO]"
print(f"{status} {symbol}: {'existe' if exists else 'não encontrado'}")
```

Aqui é usada a lógica comum da aplicação:

* Um status legível é formado
* O nome do símbolo e o resultado da verificação são exibidos

Este código não afeta a verificação em si — serve apenas para conveniência.

---

## Resumo

Neste exemplo, `symbol_exist()` é usado como uma forma simples de verificar a correção dos nomes dos símbolos.

O método é chamado para cada símbolo separadamente, retorna informações sobre sua existência, e toda a lógica de processamento dos resultados permanece do lado do código chamador.
