# Simulador

O simulador mostra um Rover virtual no navegador. O seu programa controla esse Rover com a RoverLib, e a câmera, o Lidar e o giroscópio respondem ao que acontece na sala simulada. O mesmo programa roda depois no Rover real, sem mudanças.

## Abrindo

O simulador fica no repositório [RoverWeb](https://github.com/Rover-Project/RoverWeb). Com a [RoverLib instalada](instalacao.md):

```bash
git clone https://github.com/Rover-Project/RoverWeb.git
cd RoverWeb
python simulador                                      # projeto de exemplo
python simulador meu_projeto                          # um projeto criado com `rover new`
python simulador ../RoverLib/examples/lineDetect --cenario 5_estrada
```

A página abre no navegador. Se não abrir, copie o endereço do terminal, inteiro: ele contém uma chave que muda a cada vez. `Ctrl+C` no terminal fecha o simulador.

O último comando supõe a RoverLib clonada ao lado do RoverWeb. Sem indicar um projeto, os programas ficam em `simulador/projeto/`, que o Git ignora.

## Na página

- **Programa:** edite e clique em **Executar** (`Ctrl+Enter`), que também salva. Os arquivos são os do seu projeto, então dá para usar outro editor ao mesmo tempo.
- **Rover e objetos:** com o programa parado, arraste o Rover para escolher o ponto de partida. Caixas, cilindros e bolas podem ser adicionados e arrastados a qualquer momento. Clique em um deles para mudar tamanho e cor.
- **Janelas do programa:** `cv2.imshow()` aparece na página. As teclas vão para o `cv2.waitKey()` quando o cursor está fora de um campo de texto. Para usar janelas comuns, abra com `--janelas-do-sistema`.
- **Pausar e câmera lenta:** o tempo do programa acompanha o do mundo. Um `duration=2` percorre a mesma distância em qualquer velocidade.
- **Componentes:** clique em uma peça do Rover para ver o que ela faz, como é ligada e como usá-la.
- **Ajustes:** ruído, zona morta e um motor mais fraco que o outro, para praticar a calibração. Também baixa e abre cenários.

## O que é simulado

| Componente | No simulador |
|---|---|
| Motores (L298N) | Os pinos do `config.yaml` definem a roda: pinos trocados invertem o sentido, como na fiação real |
| Câmera (IMX519) | Imagem da posição atual, acompanhando o pan-tilt, com foco |
| Lidar (TF-Luna) | Distância à frente até 8 m, com ruído |
| Giroscópio (MPU6050) | Giro do Rover simulado |
| Pan-tilt (PCA9685) | PAN invertido, como no Rover (`invert: true`), e limite do cabo em 90° |

`webcam: true` na seção `camera:` usa a webcam do computador, útil para gestos e rostos.

!!! warning "O que muda no robô real"
    O simulador serve para testar a lógica. Velocidades, ganhos de PID e limiares de cor precisam ser ajustados no Rover. A bateria não descarrega, o piso é sempre igual, e modelos como o YOLO não reconhecem os objetos simulados. As opções de espelhar a imagem e o `invert` do giroscópio, que compensam a montagem das peças, não têm efeito.

    Ao fim do programa, o simulador sempre para as rodas. No Rover, um programa que termina sem `cleanup()` (ou sem o `with`) pode deixá-las girando.

## Ajustando ao seu Rover

`simulador/rover.json` guarda as medidas do Rover simulado. Várias são **estimativas**: tamanho, posição da câmera e do Lidar e velocidade máxima. Meça o seu Rover e corrija o arquivo.

O giro usa `tempo_volta_55`: os segundos de uma volta completa a 55% de potência. O padrão, 12 s, é o mesmo de `turn_degrees()`. As aulas 1 e 6 usam um modelo mais simples, sem o arrasto das rodas, que gira cerca de três vezes mais rápido.

## Como funciona

O programa roda em um processo separado, em que os drivers da RoverLib são trocados por versões ligadas ao simulador (`simulador/rover_sim/dispositivos.py`). A biblioteca não é alterada. O servidor só aceita conexões do próprio computador, com a chave do endereço, porque a página executa código.

Testes: `python -m pytest simulador/tests`.
