# RoverBoot

O [RoverBoot](https://roverboot.vercel.app/) é um site que monta projetos para o Rover. Você escolhe onde o programa vai rodar, os componentes e o que o Rover deve fazer, e baixa um `.zip` com o código, a configuração e as instruções prontos. Não é preciso criar conta nem instalar nada para usar o site.

![Página do RoverBoot: as escolhas à esquerda e os arquivos do projeto à direita](assets/roverboot.webp)

## Qual usar: RoverBoot ou `rover new`?

| | RoverBoot | `rover new` |
|---|---|---|
| Onde | no navegador | no terminal, com a RoverLib instalada |
| Programa | escolhido por você, com ou sem visão computacional | primeiros movimentos |
| `config.yaml` | já preenchido com as suas escolhas | padrão, para editar |
| Bibliotecas extras | incluídas no `requirements.txt` | instaladas por você |
| Instalador para o Rover | incluído | não vem no projeto |

Os dois criam projetos com a mesma organização, executados com `rover run`.

## Criando um projeto

1. Abra o [RoverBoot](https://roverboot.vercel.app/) e dê um **nome** à pasta: letras minúsculas sem acento, números, `_` ou `-`.
2. Em **Começar com**, escolha um programa pronto ou o [projeto vazio](#projeto-vazio).
3. Em **Onde vai rodar primeiro**, escolha o computador, o simulador ou o Rover. O código é o mesmo nos três: mudam as instruções do `README.md` e, para o Rover, entra o instalador.
4. Marque os **componentes**, a **visão computacional** e o **programa**. O que um bloco precisa é ligado junto com ele: "Seguir com as rodas", por exemplo, liga a câmera e os motores.
5. Se precisar, marque **bibliotecas** extras e abra as [configurações avançadas](#configuracoes-avancadas).
6. Confira os arquivos ao lado e clique em **Baixar**.

Se algo estiver errado, como dois motores no mesmo pino, o site explica o problema e só libera o download depois da correção.

### Programas

| Programa | O que faz | Precisa de |
|---|---|---|
| Primeiros movimentos | anda para a frente, gira e volta | motores |
| Quadrado com giroscópio | percorre quatro lados, com os giros medidos | motores e giroscópio |
| Ler os sensores | mostra as leituras no terminal | Lidar ou giroscópio |
| Desviar de obstáculos | anda e gira quando algo aparece à frente | motores e Lidar |
| Mostrar a detecção | marca o alvo na imagem, sem mover nada | câmera e visão |
| Seguir com as rodas | anda na direção do alvo | câmera, motores e visão |
| Seguir com a câmera | só o pan-tilt acompanha o alvo | câmera, pan-tilt e visão |

A visão pode procurar uma **cor**, um **círculo** colorido, uma **linha branca** no chão ou **objetos** com YOLO. O site mostra só os programas que combinam com a visão escolhida.

### Links prontos

Estes links abrem o RoverBoot com tudo escolhido:

- [Seguir uma bola vermelha no simulador](https://roverboot.vercel.app/?nome=segue_bola&alvo=simulador&visao=circulo&programa=seguir)
- [Seguir uma linha no simulador](https://roverboot.vercel.app/?nome=segue_linha&alvo=simulador&componentes=motores%2Ccamera%2Cpan_tilt&visao=linha&programa=seguir)
- [Desviar de obstáculos no Rover](https://roverboot.vercel.app/?nome=desvia&alvo=raspberry&componentes=motores%2Clidar&programa=desviar)
- [Projeto vazio para o Rover](https://roverboot.vercel.app/?nome=projeto_vazio&alvo=raspberry&componentes=&programa=vazio)

!!! tip "Para professores"
    As escolhas ficam no endereço da página. Monte o projeto da aula, clique em **Copiar link** e envie para a turma: cada pessoa abre o mesmo projeto e pode mudá-lo antes de baixar.

## Executando

Extraia o `.zip`, abra o terminal na pasta do projeto e siga o `README.md`, que traz os comandos exatos das suas escolhas. Em geral:

=== "Computador"

    ```bash
    python -m venv .venv
    source .venv/bin/activate        # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    rover run
    ```

    Os motores são simulados: os comandos aparecem no terminal. A câmera é a webcam.

=== "Simulador"

    ```bash
    python -m venv .venv
    source .venv/bin/activate        # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    git clone https://github.com/Rover-Project/RoverWeb.git ../RoverWeb
    python ../RoverWeb/simulador .
    ```

    A página abre no navegador. Clique em **Executar** para rodar o `main.py`. Veja o guia do [Simulador](simulador.md).

=== "Rover"

    Copie a pasta para a Raspberry Pi e, dentro dela:

    ```bash
    bash instalar.sh                 # com a Arducam IMX519: --camera imx519
    source .venv/bin/activate
    ROVER_SIMULATE=1 rover run       # primeiro sem mover as rodas
    rover run
    ```

    Na primeira vez, deixe as rodas no ar e confira os pinos no `config.yaml`.

O `requirements.txt` já instala a RoverLib a partir do GitHub, então ela não precisa estar instalada antes. É preciso ter o Python e o Git.

### O instalador

Os projetos para o Rover trazem o `instalar.sh`, o mesmo script da [Instalação](instalacao.md). Ele instala os pacotes do sistema com o `apt`, ativa o I²C, a serial e a câmera, cria o `.venv` e instala as bibliotecas do projeto. Antes de mudar a configuração da Raspberry Pi, ele pergunta.

Se ele pedir para reiniciar, reinicie e confira a instalação com `bash instalar.sh --verificar`.

## O que vem no projeto

```
meu_rover/
├── main.py              # programa principal: comece por aqui
├── config.yaml          # pinos, câmera e sensores
├── requirements.txt     # RoverLib e bibliotecas escolhidas
├── README.md            # como executar
├── instalar.sh          # só nos projetos para o Rover
├── pacotes-apt.txt      # só se uma biblioteca precisar de pacotes do sistema
└── src/
    ├── visao.py         # só com visão computacional: acha o alvo na imagem
    └── examples/        # exemplos dos componentes escolhidos
```

## Projeto vazio

Para começar do zero, escolha **Projeto vazio**. Ele traz só a RoverLib, as dependências e um `main.py` que mostra "Olá, mundo!". Para o Rover, vem também o instalador.

Você ainda pode marcar componentes, que entram no `config.yaml`, e bibliotecas extras.

## Configurações avançadas

Na aba **Configurações avançadas** aparecem só as opções do que o projeto usa:

| Grupo | Exemplos |
|---|---|
| Motores | pinos, calibração de cada lado, frequência do PWM, parada de segurança |
| Câmera | tipo, conector, tamanho da imagem, quadros por segundo, foco, brilho, contraste, saturação, inversão |
| Lidar | porta e velocidade da serial |
| Giroscópio | endereço I²C, maior giro medido, eixo vertical |
| Pan-tilt | canais, limites, sentido e pulsos dos servos |
| Programa | velocidade, distâncias e ganhos usados no código |

Os valores iniciais são os do Rover padrão, e **Restaurar os valores iniciais** desfaz as mudanças. Quase tudo vai para o `config.yaml`, que pode ser editado depois: veja [Configuração](configuracao.md). As opções do grupo Programa ficam no próprio código, no começo do `main.py` e do `src/visao.py`.

!!! warning "Confira os pinos"
    O site acusa pinos repetidos ou ocupados pelo I²C e pela serial, mas não sabe como o seu Rover foi montado. Compare com a fiação antes de ligar os motores.

## Bibliotecas

A RoverLib já instala o OpenCV, o NumPy e o Matplotlib. O RoverBoot oferece outras:

- **Visão e imagens:** MediaPipe, Supervision, scikit-image, Pillow, pyzbar e Tesseract.
- **Inteligência artificial:** Ultralytics YOLO, scikit-learn, ONNX Runtime, LiteRT, PyTorch e Transformers.
- **Dados e ferramentas:** SciPy, pandas, simple-pid, Flask, JupyterLab e pytest.

Todas são instaladas e importadas em um teste automático, em uma máquina ARM com as versões do Python do Raspberry Pi OS. YOLO, PyTorch e Transformers baixam alguns gigabytes; na Raspberry Pi, o YOLO roda a poucos quadros por segundo sem um acelerador.

## Próximos passos

- [Primeiro projeto](primeiro-projeto.md): entenda e modifique um `main.py`.
- [Configuração](configuracao.md): todas as opções do `config.yaml`.
- [Aprender com o Rover](aprender/index.md): a teoria por trás dos programas de visão e controle.

O código do gerador está no repositório [RoverBoot](https://github.com/Rover-Project/RoverBoot).
