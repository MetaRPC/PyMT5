# Ping ao servidor MT5 (`ping`)

> **Método Sugar:** Testa a responsividade do servidor com uma solicitação leve.

**Informações da API:**

* **Método:** `sugar.ping(timeout: float = 5.0)`
* **Retorna:** `True` se o servidor responder, `False` caso contrário
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Parâmetros de entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | Não | `5.0` | Timeout em segundos para a tentativa de ping |

---

## Valor de retorno

| Tipo | Descrição |
|------|-------------|
| `bool` | `True` se o servidor responder dentro do timeout, `False` caso contrário |

---

## 🏛️ O essencial

**O que faz:**

- Envia uma solicitação leve ao servidor MT5
- Aguarda uma resposta dentro do período de timeout
- Testa a saúde real do servidor (não apenas o estado do canal)
- Retorna False em caso de timeout ou qualquer erro

**Comportamentos-chave:**

- Usa get_symbols_total() como solicitação de ping
- Timeout padrão de 5 segundos
- Captura TimeoutError e todas as exceções
- Não modifica nenhum estado

---

## ⚡ Nos bastidores

```
MT5Sugar.ping()
    ↓ envolve com asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ chama
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ Terminal MT5
```

**Cadeia de chamadas:**

1. O Sugar envolve a solicitação com o contexto asyncio.timeout
2. Chama Service.get_symbols_total() com selected_only=True
3. O Service encaminha para Account.symbols_total()
4. O Account envia uma solicitação gRPC ao terminal
5. Se a resposta chegar dentro do timeout, retorna True
6. Em caso de timeout ou exceção, retorna False

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Quando usar

**Use `ping()` quando:**

- Estiver testando a responsividade real do servidor
- Estiver validando a conexão após um timeout
- Forem verificações de saúde em sistemas de monitoramento
- For antes de operações críticas

**Não use quando:**

- Precisar apenas do estado do canal (use `is_connected()`)
- Estiver realizando operações reais (não há necessidade de fazer ping antes)
- Forem verificações de alta frequência (sobrecarga excessiva)

---

## 🔗 Exemplos

### Exemplo 1: Ping básico ao servidor

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Faz ping no servidor
    responsive = await sugar.ping()

    if responsive:
        print("O servidor está respondendo")
    else:
        print("O servidor não está respondendo")

# Saída:
# O servidor está respondendo
```

### Exemplo 2: Ping com timeout customizado

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ping rápido com timeout de 2 segundos
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("O servidor respondeu em menos de 2 segundos")
    else:
        print("Servidor lento ou sem resposta")
```

### Exemplo 3: Monitor de saúde da conexão

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # Verifica tanto o canal quanto o servidor
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Saúde: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Saúde: FALHA ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Reconectando...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Armadilhas comuns

**Armadilha 1: Usar em cada operação**
```python
# RUIM: Fazer ping antes de cada operação
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # Sobrecarga excessiva!
```

**Solução:** Faça ping periodicamente, não antes de cada operação
```python
# Faz ping uma vez no início
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Depois realiza as operações sem fazer ping
for _ in range(100):
    balance = await sugar.get_balance()
```

**Armadilha 2: Timeout curto demais**
```python
# ERRO: Timeout de 0.1 segundo é curto demais
responsive = await sugar.ping(timeout=0.1)
# Pode falhar mesmo com uma boa conexão
```

**Solução:** Use um timeout razoável (2 a 5 segundos)
```python
# Dê tempo suficiente para o round-trip da rede
responsive = await sugar.ping(timeout=3.0)
```

**Armadilha 3: Não tratar o resultado False**
```python
# Nenhuma ação quando o ping falha
if not await sugar.ping():
    pass  # E agora?
```

**Solução:** Implemente lógica de recuperação
```python
if not await sugar.ping():
    print("Ping falhou - tentando reconectar")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Reconexão falhou: {e}")
```

---

## Dicas profissionais

**Dica 1: Combine com is_connected para uma verificação completa**

```python
# Verificação completa da conexão
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Verificação rápida do canal
    server_ok = await sugar.ping()     # Teste real do servidor

    return channel_ok and server_ok

# Use antes de operações críticas
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**Dica 2: Use timeouts progressivos**
```python
# Tenta um ping rápido primeiro, depois um mais longo
async def smart_ping(sugar):
    # Tentativa rápida (1 segundo)
    if await sugar.ping(timeout=1.0):
        return True

    # Tentativa mais lenta (5 segundos)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**Dica 3: Registre a latência do ping**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: timeout")

    return responsive
```

---

## 📚 Veja também

- [is_connected](is_connected.md) - Verificar o estado do canal
- [quick_connect](quick_connect.md) - Conectar ao cluster MT5
