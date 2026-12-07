import streamlit as st
import numpy as np
from streamlit_drawable_canvas import st_canvas
from PIL import Image

# ==============================================================================
# 1. NÚCLEO MATEMÁTICO: PERCEPTRÓN DE ROSENBLATT (100% VECTORIZADO EN NUMPY)
# ==============================================================================
class PerceptronVectorizado:
    def __init__(self, n_features: int = 64, lr: float = 0.1, epochs: int = 100):
        self.lr = lr
        self.epochs = epochs
        # Inicializamos pesos y sesgo (bias) en cero
        self.weights = np.zeros(n_features, dtype=np.float64)
        self.bias = 0.0
        self.loss_history = []

    def _step_function(self, z: np.ndarray) -> np.ndarray:
        """Función de activación escalón de Heaviside (vectorizada)."""
        return np.where(z >= 0.0, 1.0, 0.0)

    def predict(self, X: np.ndarray) -> np.ndarray:
        """
        Producto punto como proyector de la realidad: z = X · w + b
        X tiene forma (n_muestras, 64) y weights tiene forma (64,)
        """
        z = np.dot(X, self.weights) + self.bias
        return self._step_function(z)

    def fit(self, X: np.ndarray, y: np.ndarray):
        """
        Entrenamiento Batch / Mini-batch totalmente vectorizado (SIN CICLOS FOR sobre muestras).
        Regla de actualización de Rosenblatt / Descenso sobre el error lineal:
        Δw = η * (X^T · (y - y_hat)) / N
        Δb = η * promedio(y - y_hat)
        """
        n_samples = X.shape[0]
        self.loss_history = []

        for _ in range(self.epochs):
            # 1. Propagación hacia adelante (Forward pass) para TODAS las muestras a la vez
            y_pred = self.predict(X)

            # 2. Cálculo del vector de errores
            errors = y - y_pred  # Forma: (n_samples,)

            # 3. Actualización vectorizada mediante producto matriz-vector (X.T @ errors)
            # Evita iterar muestra por muestra
            self.weights += self.lr * (np.dot(X.T, errors) / n_samples)
            self.bias += self.lr * np.mean(errors)

            # Registramos el error cuadrático medio / tasa de fallo para graficar convergencia
            mse = np.mean(errors ** 2)
            self.loss_history.append(mse)

            # Parada temprana si el error llega a cero (datos linealmente separables)
            if mse == 0.0:
                break


# ==============================================================================
# 2. FUNCIONES AUXILIARES DE PROCESAMIENTO DE IMAGEN (8x8 PÍXELES)
# ==============================================================================
def procesar_canvas_a_vector(image_data: np.ndarray) -> np.ndarray:
    """
    Convierte el dibujo RGBA del canvas (280x280) en una matriz de 8x8 normalizada [0, 1]
    y luego la aplana a un vector de 64 dimensiones.
    """
    img = Image.fromarray(image_data.astype("uint8"), "RGBA").convert("L")
    img_8x8 = img.resize((8, 8), Image.Resampling.BOX)
    matriz_8x8 = np.array(img_8x8, dtype=np.float64) / 255.0
    return matriz_8x8.flatten()


# ==============================================================================
# 3. INTERFAZ GRÁFICA EN STREAMLIT (AETHERIS LAB - ITM)
# ==============================================================================
st.set_page_config(page_title="Perceptrón de Rosenblatt | Aetheris Lab", layout="wide")

st.title("🧠 El Perceptrón de Rosenblatt en tu Navegador")
st.caption("Aetheris Lab · Semillero de Investigación en Machine Learning (ITM) — Clase 1: El Límite Lineal")

# Inicialización del estado de sesión (Dataset en vivo y modelo)
if "X_data" not in st.session_state:
    st.session_state.X_data = []
if "y_data" not in st.session_state:
    st.session_state.y_data = []
if "modelo" not in st.session_state:
    st.session_state.modelo = PerceptronVectorizado(n_features=64, lr=0.1, epochs=100)
if "entrenado" not in st.session_state:
    st.session_state.entrenado = False
if "canvas_key" not in st.session_state:
    st.session_state.canvas_key = 0

# --- BARRA LATERAL: HIPERPARÁMETROS Y RETO DE PROFUNDIZACIÓN ---
with st.sidebar:
    st.header("⚙️ Hiperparámetros del Modelo")
    letra_objetivo = st.text_input("Letra a reconocer (tu inicial):", value="C", max_chars=1).upper()
    learning_rate = st.number_input(
        "Tasa de Aprendizaje (Learning Rate η):",
        min_value=0.0001,
        max_value=1000.0,
        value=0.1,
        step=0.05,
        format="%.4f",
        help="Prueba valores extremos (ej. 50.0 o 100.0) para observar el Reto de Profundización."
    )
    epochs = st.slider("Épocas máximas:", min_value=10, max_value=500, value=100, step=10)

    st.divider()
    st.subheader("📊 Estado del Dataset en Vivo")
    total_muestras = len(st.session_state.y_data)
    count_pos = sum(st.session_state.y_data)
    count_neg = total_muestras - count_pos

    col_m1, col_m2 = st.columns(2)
    col_m1.metric(f"Clase 1 ({letra_objetivo})", int(count_pos))
    col_m2.metric("Clase 0 (Otras)", int(count_neg))

    if st.button("🗑️ Reiniciar Dataset y Modelo", use_container_width=True):
        st.session_state.X_data = []
        st.session_state.y_data = []
        st.session_state.entrenado = False
        st.session_state.canvas_key += 1
        st.rerun()

# --- COLUMNAS PRINCIPALES ---
col_izq, col_centro, col_der = st.columns([1.1, 1, 1.1])

# COLUMNA IZQUIERDA: LIENZO DE DIBUJO
with col_izq:
    st.subheader("1. Dibuja una letra")
    st.write(f"Dibuja la letra **{letra_objetivo}** o cualquier otra letra distinta:")

    canvas_result = st_canvas(
        fill_color="rgba(255, 255, 255, 1)",
        stroke_width=24,
        stroke_color="#FFFFFF",
        background_color="#000000",
        height=280,
        width=280,
        drawing_mode="freedraw",
        return_image_data=True,
        key=f"canvas_{st.session_state.canvas_key}",
    )

    btn_col1, btn_col2 = st.columns(2)
    guardar_mia = btn_col1.button(f"✅ Guardar como mi letra ({letra_objetivo})", use_container_width=True)
    guardar_otra = btn_col2.button("❌ Guardar como otra letra", use_container_width=True)
    limpiar_lienzo = st.button("🧹 Limpiar lienzo", use_container_width=True)

    if limpiar_lienzo:
        st.session_state.canvas_key += 1
        st.rerun()

    # Procesar vector actual del canvas
    vector_actual = np.zeros(64)
    if canvas_result.image_data is not None:
        vector_actual = procesar_canvas_a_vector(canvas_result.image_data)

    if guardar_mia:
        if np.sum(vector_actual) > 0:
            st.session_state.X_data.append(vector_actual)
            st.session_state.y_data.append(1.0)
            st.session_state.canvas_key += 1
            st.rerun()
        else:
            st.warning("Dibuja algo antes de guardar.")

    if guardar_otra:
        if np.sum(vector_actual) > 0:
            st.session_state.X_data.append(vector_actual)
            st.session_state.y_data.append(0.0)
            st.session_state.canvas_key += 1
            st.rerun()
        else:
            st.warning("Dibuja algo antes de guardar.")

# COLUMNA CENTRAL: LO QUE VE LA MÁQUINA (8x8) Y ENTRENAMIENTO
with col_centro:
    st.subheader("2. Visión de la Máquina (8×8)")
    st.write("Así se ve tu dibujo comprimido en un vector $\\mathbf{x} \\in \\mathbb{R}^{64}$:")

    matriz_visual = (vector_actual.reshape(8, 8) * 255).astype(np.uint8)
    img_preview = Image.fromarray(matriz_visual, mode="L").resize((220, 220), Image.Resampling.NEAREST)
    st.image(img_preview, caption="Entrada real al Perceptrón (64 píxeles)")

    st.divider()
    st.subheader("3. Entrenamiento")
    puede_entrenar = (count_pos >= 1) and (count_neg >= 1)

    if not puede_entrenar:
        st.info("Guarda al menos **1 ejemplo de tu letra** y **1 ejemplo de otra letra** para entrenar.")

    if st.button("🚀 Entrenar Perceptrón", type="primary", disabled=not puede_entrenar, use_container_width=True):
        X_train = np.array(st.session_state.X_data, dtype=np.float64)
        y_train = np.array(st.session_state.y_data, dtype=np.float64)

        modelo = PerceptronVectorizado(n_features=64, lr=learning_rate, epochs=epochs)
        modelo.fit(X_train, y_train)

        st.session_state.modelo = modelo
        st.session_state.entrenado = True

    if st.session_state.entrenado:
        st.write("**Curva de Error por Época:**")
        st.line_chart(st.session_state.modelo.loss_history, height=160)

# COLUMNA DERECHA: INFERENCIA EN VIVO Y MAPA DE PESOS
with col_der:
    st.subheader("4. Predicción en Tiempo Real")

    if not st.session_state.entrenado:
        st.warning("Entrena el modelo primero para probar predicciones en vivo.")
    else:
        modelo = st.session_state.modelo
        z = float(np.dot(vector_actual, modelo.weights) + modelo.bias)
        pred = int(modelo.predict(vector_actual.reshape(1, -1))[0])

        if np.sum(vector_actual) == 0:
            st.info("Dibuja una letra en el lienzo izquierdo para clasificarla.")
        elif pred == 1:
            st.success(f"### Resultado: ¡Es la letra **{letra_objetivo}**! (Clase 1)")
        else:
            st.error(f"### Resultado: **No es {letra_objetivo}** (Clase 0)")

        st.metric("Producto Punto + Sesgo (z = x·w + b)", f"{z:.4f}", help="Si z ≥ 0 clasifica como 1; si z < 0 clasifica como 0.")

        st.divider()
        st.subheader("5. Cerebro del Perceptrón (Pesos W)")
        st.write("Píxeles claros = pesos positivos (buscan la letra). Oscuros = pesos negativos:")

        w_matriz = modelo.weights.reshape(8, 8)
        w_min, w_max = w_matriz.min(), w_matriz.max()
        if w_max - w_min > 0:
            w_norm = ((w_matriz - w_min) / (w_max - w_min) * 255).astype(np.uint8)
        else:
            w_norm = np.full((8, 8), 128, dtype=np.uint8)

        img_pesos = Image.fromarray(w_norm, mode="L").resize((200, 200), Image.Resampling.NEAREST)
        st.image(img_pesos, caption=f"Mapa de pesos aprendidos (Sesgo b = {modelo.bias:.3f})")