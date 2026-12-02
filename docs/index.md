---
hide:
  - navigation
  - toc
---

<div class="aetheris-hero">
  <span class="aetheris-badge">Semillero de Investigación en Machine Learning</span>
  <h1>Aetheris Lab</h1>
  <p style="font-size: 1.08rem; max-width: 760px; line-height: 1.65;">
    Un semillero de investigación <strong>de estudiantes para estudiantes</strong> diseñado para fomentar el pensamiento crítico de un investigador: entender qué problema matemático o computacional intentaba resolver cada arquitectura histórica antes de escribir una sola línea de código.
  </p>
  <p style="margin-top: 1.2rem; display: flex; flex-wrap: wrap; gap: 0.75rem;">
    <a class="md-button md-button--primary" href="modulo-01-renacimiento/clase-01-backpropagation/sesion-1a-teoria/">Comenzar Sesión 1A →</a>
    <a class="md-button" href="modulo-01-renacimiento/">Explorar Módulo 1</a>
    <a class="md-button" href="assets/syllabus/Aetheris_Syllabus_Intermedio.pdf" target="_blank">Descargar Syllabus Oficial (PDF)</a>
  </p>
</div>

## Propósito y Filosofía del Semillero

**Coordinador y autor:** Kevin Giraldo Castañeda

<div class="grid cards" markdown>

-   :material-bullseye-arrow: **Nuestro Objetivo**

    ---

    Consolidar a **Aetheris** como el grupo de investigación en aprendizaje automático más grande de habla hispana, impulsando el desarrollo de tecnologías de vanguardia para la generación y democratización del conocimiento en español.

-   :material-compass-outline: **Enfoque Pedagógico**

    ---

    Seguimos un **orden cronológico y dinámico**: cada hito histórico se estudia a partir de la crisis matemática o computacional que vino a resolver, priorizando recursos visuales e intuitivos antes de la implementación.

-   :material-flask-outline: **Metodología de Evaluación**

    ---

    **No hay calificaciones tradicionales.** El aprendizaje se impulsa mediante **Tareas de Profundización** (*Tareas de Investigación*) diseñadas para quienes desean empujar sus límites intelectuales y técnicos.

</div>

---

## Mapa Cronológico del Semillero (7 Clases)

```mermaid
flowchart LR
    subgraph M1 ["Módulo 1 · El Renacimiento Neuronal y la Visión"]
        C1["Clase 1<br/>Backpropagation & Autograd"] --> C2["Clase 2<br/>CNNs & AlexNet"]
        C2 --> C3["Clase 3<br/>ResNet & YOLO"]
    end
    subgraph M2 ["Módulo 2 · El Lenguaje, el Tiempo y el Contexto"]
        C3 --> C4["Clase 4<br/>Word2Vec & Embeddings"]
        C4 --> C5["Clase 5<br/>Seq2Seq & RNNs"]
        C5 --> C6["Clase 6<br/>LSTM + Bahdanau Attention"]
        C6 --> C7["Clase 7<br/>Transformers (Attention Is All You Need)"]
    end
```

### Módulo 1 — El Renacimiento Neuronal y la Visión

*De los límites de los años 90 a la capacidad de procesar píxeles jerárquicamente.*

| Clase | Tema Central | Nuevos (Matemáticas) | Avanzados (Producción) | Estado |
| :---: | :--- | :--- | :--- | :---: |
| **1** | **Backpropagation Profundo y el Triunfo de Hinton** | Regla de la cadena, desvanecimiento del gradiente y ReLU. | Mini-motor de grafos dinámicos y Autograd (`micrograd`) desde cero. | [**Disponible · 1A**](modulo-01-renacimiento/clase-01-backpropagation/sesion-1a-teoria.md) |
| **2** | **Visión I — El Triunfo Empírico (CNNs y AlexNet)** | Convolución discreta 2D invariante a la traslación y Max Pooling. | Exportación a ONNX y TensorRT para acelerar inferencia. | Próximamente |
| **3** | **Visión II — Profundidad Extrema y Detección (ResNet y YOLO)** | Conexiones residuales ($F(x)+x$) para 100+ capas y regresión de cajas. | Detección en tiempo real para streaming de video (IoU y mAP). | Próximamente |

### Módulo 2 — El Lenguaje, el Tiempo y el Contexto

*Lidiando con secuencias de longitud variable, semántica y mecanismos de atención.*

| Clase | Tema Central | Nuevos (Matemáticas) | Avanzados (Producción) | Estado |
| :---: | :--- | :--- | :--- | :---: |
| **4** | **La Matemática del Lenguaje (Word2Vec)** | De One-Hot a Embeddings densos (Skip-gram y CBOW). | Bases de datos vectoriales y similitud de coseno a escala. | Próximamente |
| **5** | **El Cuello de Botella del Contexto (Seq2Seq y RNN)** | Arquitecturas recurrentes Encoder-Decoder y el *Context Vector*. | Streaming de audio con PyTorch/Torchaudio y STFT. | Próximamente |
| **6** | **El Nacimiento de la Atención (LSTM + Attention)** | Compuertas LSTM y Atención de Bahdanau. | El límite computacional de la recurrencia (paralelización). | Próximamente |
| **7** | **El Triunfo Global (Attention Is All You Need)** | *Self-Attention* (Queries, Keys, Values) y *Positional Encoding*. | Arquitectura Serverless, APIs de LLMs en AWS y autenticación M2M. | Próximamente |
