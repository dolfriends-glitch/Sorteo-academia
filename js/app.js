const form = document.getElementById("formSorteo");
const submitButton = document.getElementById("btnEnviar");
const errorBox = document.getElementById("error");
const formPanel = document.getElementById("formulario");
const resultPanel = document.getElementById("resultado");
const closedPanel = document.getElementById("sorteoCerrado");
const numberElement = document.getElementById("numero");
const copyButton = document.getElementById("btnCopiar");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorBox.textContent = "";

  const payload = {
    nombre: document.getElementById("nombre").value.trim(),
    telefono: document.getElementById("telefono").value.trim(),
    resena: document.getElementById("resena").value.trim()
  };

  if (!payload.nombre || !payload.telefono) {
    errorBox.textContent = "Completá el nombre y el teléfono.";
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "REGISTRANDO PARTICIPACIÓN...";

  try {
    const response = await fetch("/api/registrar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (response.status === 409) {
      throw new Error(result.error || "Este teléfono ya está participando del sorteo.");
    }

    if (response.status === 410) {
      formPanel.hidden = true;
      closedPanel.classList.add("visible");
      return;
    }

    if (!response.ok || !result.ok || !/^\d{4}$/.test(String(result.numero))) {
      throw new Error(result.error || "No se pudo confirmar la participación. Intentá nuevamente.");
    }

    numberElement.textContent = result.numero;
    formPanel.hidden = true;
    resultPanel.classList.add("visible");
    window.scrollTo({ top: 0, behavior: "smooth" });

  } catch (error) {
    errorBox.textContent = error.message || "Ocurrió un error. Intentá nuevamente.";
    submitButton.disabled = false;
    submitButton.textContent = "PARTICIPAR DEL SORTEO";
  }
});

copyButton.addEventListener("click", async () => {
  const number = numberElement.textContent.trim();
  if (!number) return;

  try {
    await navigator.clipboard.writeText(number);
    copyButton.textContent = "✓ NÚMERO COPIADO";
  } catch {
    copyButton.textContent = "NO SE PUDO COPIAR";
  }

  window.setTimeout(() => {
    copyButton.textContent = "COPIAR MI NÚMERO";
  }, 2000);
});
