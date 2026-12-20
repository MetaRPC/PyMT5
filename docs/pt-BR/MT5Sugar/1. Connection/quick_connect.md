# Conexão rápida ao cluster MT5 (`quick_connect`)

> **Método Sugar:** A forma mais fácil de conectar ao servidor MT5 pelo nome do cluster.

**Informações da API:**

* **Método:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Retorna:** None (lança exceção em caso de falha)
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 Parâmetros de entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | Sim | - | Identificador do cluster MT5 (por exemplo, "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | Não | `30` | Segundos a aguardar até o terminal ficar pronto |
| `**kwargs` | - | Não | - | Reservado para opções de conexão compatíveis com versões futuras |

---

## Valor de retorno

| Tipo | Descrição |
|------|-------------|
| `None` | Não retorna nada em caso de sucesso; lança exceção em caso de falha |

**Lança:**

- `RuntimeError` se as credenciais não estiverem acessíveis no MT5Account
- `Exception` se a conexão com o cluster falhar

---

## 🏛️ O essencial

**O que faz:**

- Conecta ao servidor MT5 usando o nome do cluster
- Usa as credenciais do MT5Account
- Valida a conexão com o terminal
- Aguarda até 30 segundos pelo terminal ficar pronto
- Atualiza o GUID de sessão a partir do servidor

**Comportamentos-chave:**

- O método de conexão mais simples (apenas o nome do cluster)
- Usa connect_by_server_name internamente
- Bloqueia até o terminal ficar pronto ou até o timeout
- Perfeito para reconectar ou trocar de conta

---

## ⚡ Nos bastidores

```
MT5Sugar.quick_connect()
    ↓ valida as credenciais
    ↓ chama
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ Terminal MT5
    ↓ aguarda o terminal ficar pronto (timeout de 30s)
    ↓ atualiza o GUID de sessão
```

**Cadeia de chamadas:**

1. O Sugar acessa o MT5Account subjacente
2. Valida se os atributos user e password existem
3. Chama Account.connect_by_server_name() com o nome do cluster
4. O Account envia uma solicitação gRPC ConnectEx ao terminal
5. O terminal valida as credenciais e conecta
6. Aguarda terminal_is_alive com timeout de 30 segundos
7. Atualiza o GUID de sessão a partir da resposta do servidor
8. Retorna em caso de sucesso ou lança exceção

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Quando usar

**Use `quick_connect()` quando:**

- For a primeira conexão ao servidor MT5
- Estiver reconectando após uma desconexão
- Estiver alternando entre clusters demo/live
- For uma conexão simples sem configuração complexa

**Não use quando:**

- Precisar de parâmetros de conexão customizados
- Não souber o nome do cluster
- Quiser uma conexão não bloqueante

---

## 🔗 Exemplos

### Exemplo 1: Conexão básica

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Cria a conta com as credenciais
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Conecta ao cluster demo da FxPro
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Conectado com sucesso")

    # Verifica a conexão
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
```

### Exemplo 2: Conectar com um timeout customizado

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Permite até 60 segundos para o terminal ficar pronto
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Conectado")
```

### Exemplo 3: Reconexão automática em caso de falha

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"Tentativa de conexão {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Conectado com sucesso")
            break

        except Exception as e:
            print(f"Tentativa {attempt} falhou: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 segundos
                print(f"Nova tentativa em {wait_time} segundos...")
                await asyncio.sleep(wait_time)
            else:
                print("Todas as tentativas de conexão falharam")
                raise

    # Verifica a conexão
    if await sugar.ping():
        print("O servidor está respondendo")
```

---

## Armadilhas comuns

**Armadilha 1: Nome de cluster errado**
```python
# ERRO: O nome do cluster não existe ou há um erro de digitação
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Hífen errado
except Exception as e:
    print(e)  # Conexão falhou
```

**Solução:** Use o nome exato do cluster fornecido pelo broker
```python
# Obtenha o nome do cluster na documentação do seu broker
await sugar.quick_connect("FxPro-MT5 Demo")  # Correto
```

**Armadilha 2: Credenciais não definidas**
```python
# ERRO: MT5Account criado sem credenciais
account = MT5Account(id_=uuid4())  # Sem user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**Solução:** Sempre use create() com as credenciais
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**Armadilha 3: Não tratar a falha de conexão**

```python
# Sem tratamento de erro
await sugar.quick_connect("FxPro-MT5 Demo")
# Se falhar, o programa trava
```

**Solução:** Envolva em try-except
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Conectado")
except Exception as e:
    print(f"Conexão falhou: {e}")
    # Trate de forma graciosa
```

---

## Dicas profissionais

**Dica 1: Armazene o nome do cluster na configuração**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**Dica 2: Verifique a conexão após conectar**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Verifica tanto o canal quanto o servidor
assert sugar.is_connected(), "Channel not connected"
assert await sugar.ping(), "Server not responding"

print("Totalmente conectado e verificado")
```

**Dica 3: Alterne entre demo e live**
```python
# Conecta ao demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("Operando em DEMO")

# Mais tarde: troque para live (se usar uma conta diferente)
# Observação: É preciso criar um novo MT5Account com as credenciais live
# quick_connect() usa as credenciais existentes
```

**Dica 4: Use um contexto para limpeza automática**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # Realiza operações de trading
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    finally:
        # Limpeza, se necessário
        print("Sessão encerrada")
```

---

## 📚 Veja também

- [is_connected](is_connected.md) - Verificar o status da conexão
- [ping](ping.md) - Testar a responsividade do servidor
