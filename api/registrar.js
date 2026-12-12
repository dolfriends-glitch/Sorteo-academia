export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Método no permitido." });
  }

  const appsScriptUrl = process.env.APPS_SCRIPT_URL;
  const apiSecret = process.env.API_SECRET;

  if (!appsScriptUrl || !apiSecret) {
    console.error("Faltan APPS_SCRIPT_URL o API_SECRET en las variables de entorno.");
    return res.status(500).json({ ok: false, error: "El servicio no está configurado." });
  }

  const { nombre, telefono, resena } = req.body || {};

  if (
    typeof nombre !== "string" ||
    typeof telefono !== "string" ||
    typeof resena !== "string" ||
    !nombre.trim() ||
    !telefono.trim() ||
    nombre.length > 150 ||
    telefono.length > 30 ||
    resena.length > 1000
  ) {
    return res.status(400).json({ ok: false, error: "Revisá los datos ingresados." });
  }

  try {
    const upstream = await fetch(appsScriptUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        token: apiSecret,
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        resena: resena.trim()
      }),
      redirect: "follow"
    });

    const raw = await upstream.text();
    let data;

    try {
      data = JSON.parse(raw);
    } catch {
      console.error("Respuesta no JSON de Apps Script:", raw.slice(0, 500));
      return res.status(502).json({ ok: false, error: "No se pudo interpretar la respuesta del servicio de inscripción." });
    }

    if (data.ok && /^\d{4}$/.test(String(data.numero))) {
      return res.status(200).json({ ok: true, numero: String(data.numero) });
    }

    const message = String(data.error || "No se pudo registrar la participación.");

    if (/cerrado|no se reciben/i.test(message)) {
      return res.status(410).json({ ok: false, error: message });
    }

    if (/ya está participando|teléfono ya|telefono ya/i.test(message)) {
      return res.status(409).json({ ok: false, error: message });
    }

    return res.status(400).json({ ok: false, error: message });

  } catch (error) {
    console.error("Error al contactar Apps Script:", error);
    return res.status(502).json({ ok: false, error: "No pudimos conectar con el sistema de inscripción. Intentá nuevamente." });
  }
}
