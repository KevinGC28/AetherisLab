/* Código del estudiante: vive solo en su pestaña (sessionStorage), bajo un ID de sesión propio. */

export const CODIGO_ORIGINAL = `import numpy as np


class PerceptronVectorizado:
    def __init__(self, n_features=64, lr=0.1, epochs=100):
        self.lr = lr
        self.epochs = epochs
        self.weights = np.zeros(n_features)
        self.bias = 0.0
        self.loss_history = []
        self.bias_history = []   # para las gráficas
        self.norm_history = []   # para las gráficas

    def _step_function(self, z):
        """Función de activación escalón de Heaviside."""
        return np.where(z >= 0.0, 1.0, 0.0)

    def predict(self, X):
        """z = X · w + b"""
        z = np.dot(X, self.weights) + self.bias
        return self._step_function(z)

    def fit(self, X, y):
        """Regla de Rosenblatt en lote."""
        n_samples = X.shape[0]

        for _ in range(self.epochs):
            errors = y - self.predict(X)

            self.weights += self.lr * (np.dot(X.T, errors) / n_samples)
            self.bias += self.lr * np.mean(errors)

            mse = np.mean(errors ** 2)
            self.loss_history.append(mse)
            self.bias_history.append(self.bias)
            self.norm_history.append(np.linalg.norm(self.weights))

            if mse == 0.0:
                break
`

// getRandomValues también funciona por http en una red local (randomUUID no)
function idDeSesion() {
  let id = sessionStorage.getItem("aetheris:sesion")
  if (!id) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("")
    sessionStorage.setItem("aetheris:sesion", id)
  }
  return id
}

export const ID_SESION = idDeSesion()
const CLAVE = "aetheris:perceptron:" + ID_SESION

/** null = se usa el código original */
export const leerCodigo = () => sessionStorage.getItem(CLAVE)
export const guardarCodigo = (codigo: string | null) => (codigo === null ? sessionStorage.removeItem(CLAVE) : sessionStorage.setItem(CLAVE, codigo))
