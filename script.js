// Referencias al DOM
const formulario = document.querySelector("#formulario");
const entradaNombre = document.querySelector("#nombre");
const entradaEmail = document.querySelector("#email");
const entradaEdad = document.querySelector("#edad");
const entradaFecha = document.querySelector("#fechaNacimiento");
const entradaJuego = document.querySelector("#juego");
const entradaComentarios = document.querySelector("#comentarios");
const entradaCondiciones = document.querySelector("#condiciones");

// Fecha máxima: hoy (no puede nacer en el futuro)
entradaFecha.max = new Date().toISOString().split("T")[0];

// Contador de caracteres del textarea
entradaComentarios.addEventListener("input", () => {
    document.querySelector("#contador").textContent = entradaComentarios.value.length + " / 300";
});


// Error personalizado del formulario
class FalloInscripcion extends Error {
    constructor(mensaje) {
        super(mensaje);
        this.name = "FalloInscripcion";
    }
}


// Función auxiliar: calcula la edad real a partir de la fecha de nacimiento
function obtenerEdad(fechaStr) {
    const hoy = new Date(), nac = new Date(fechaStr);
    let edad = hoy.getFullYear() - nac.getFullYear();
    const m = hoy.getMonth() - nac.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--;
    return edad;
}


// Funciones de comprobación por campo — lanzan FalloInscripcion si algo falla

function comprobarNombre(valor) {
    if (!valor.trim()) throw new FalloInscripcion("El nombre es obligatorio.");
    if (valor.trim().length < 3) throw new FalloInscripcion("Mínimo 3 caracteres.");
    if (!/^[A-Za-záéíóúÁÉÍÓÚñÑ\s]+$/.test(valor.trim())) throw new FalloInscripcion("Solo letras y espacios, sin números ni símbolos.");
}

function comprobarEmail(valor) {
    if (!valor.trim()) throw new FalloInscripcion("El correo es obligatorio.");
    if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(valor.trim())) throw new FalloInscripcion("Introduce un correo válido (usuario@dominio.com).");
}

function comprobarEdad(valor) {
    const n = Number(valor);
    if (!valor) throw new FalloInscripcion("La edad es obligatoria.");
    if (!Number.isInteger(n) || n < 16 || n > 60) throw new FalloInscripcion("La edad debe ser un número entero entre 16 y 60.");
}

function comprobarFecha(valFecha, valEdad) {
    if (!valFecha) throw new FalloInscripcion("La fecha de nacimiento es obligatoria.");
    const edadReal = obtenerEdad(valFecha);
    if (edadReal < 0) throw new FalloInscripcion("La fecha no puede ser futura.");
    if (edadReal < 16) throw new FalloInscripcion("Debes tener al menos 16 años para participar.");
    // Validación cruzada: edad escrita vs edad calculada
    const edadNum = Number(valEdad);
    if (!isNaN(edadNum) && edadNum >= 16 && Math.abs(edadReal - edadNum) > 1)
        throw new FalloInscripcion("La fecha no coincide con la edad que has introducido.");
}

function comprobarJuego(valor) {
    if (!valor) throw new FalloInscripcion("Selecciona el juego en el que participas.");
}

function comprobarNivel(nivel, valEdad) {
    if (!nivel) throw new FalloInscripcion("Selecciona tu nivel de experiencia.");
    // Validación cruzada: Profesional requiere mayoría de edad
    const edad = Number(valEdad);
    if (nivel === "profesional" && !isNaN(edad) && edad < 18)
        throw new FalloInscripcion("Para nivel Profesional necesitas tener 18 o más años.");
}

function comprobarComentarios(valor) {
    if (valor.trim() && valor.trim().length < 10)
        throw new FalloInscripcion("Si escribes un comentario, debe tener al menos 10 caracteres.");
}

function comprobarCondiciones(marcado) {
    if (!marcado) throw new FalloInscripcion("Debes aceptar el reglamento para continuar.");
}


// Helpers visuales: marcar/limpiar el estado de cada campo

function marcarFallo(el, mensaje) {
    document.querySelector("#error-" + el.id).textContent = mensaje;
    el.classList.add("invalido");
    el.classList.remove("valido");
}

function limpiarFallo(el) {
    document.querySelector("#error-" + el.id).textContent = "";
    el.classList.remove("invalido");
    el.classList.add("valido");
}

// Para campos sin input directo (nivel, condiciones)
function marcarFalloId(id, mensaje) { document.querySelector("#error-" + id).textContent = mensaje; }
function limpiarFalloId(id) { document.querySelector("#error-" + id).textContent = ""; }


// Validación completa del formulario — devuelve true si todo está bien

function verificarFormulario() {
    let todoOk = true;
    const nivelMarcado = document.querySelector("input[name='nivel']:checked");

    // Campos con input directo: los procesamos en un bucle
    const camposDirectos = [
        [entradaNombre,      () => comprobarNombre(entradaNombre.value)],
        [entradaEmail,       () => comprobarEmail(entradaEmail.value)],
        [entradaEdad,        () => comprobarEdad(entradaEdad.value)],
        [entradaFecha,       () => comprobarFecha(entradaFecha.value, entradaEdad.value)],
        [entradaJuego,       () => comprobarJuego(entradaJuego.value)],
        [entradaComentarios, () => comprobarComentarios(entradaComentarios.value)],
    ];

    for (const [el, fn] of camposDirectos) {
        try { fn(); limpiarFallo(el); }
        catch (e) {
            if (e instanceof FalloInscripcion) marcarFallo(el, e.message);
            todoOk = false;
        }
    }

    // Nivel (radio buttons — sin id único)
    try { comprobarNivel(nivelMarcado?.value, entradaEdad.value); limpiarFalloId("nivel"); }
    catch (e) { if (e instanceof FalloInscripcion) marcarFalloId("nivel", e.message); todoOk = false; }

    // Condiciones (checkbox)
    try { comprobarCondiciones(entradaCondiciones.checked); limpiarFalloId("condiciones"); }
    catch (e) { if (e instanceof FalloInscripcion) marcarFalloId("condiciones", e.message); todoOk = false; }

    return todoOk;
}


// Evento submit — controla el envío del formulario

formulario.addEventListener("submit", (e) => {
    e.preventDefault();
    try {
        const correcto = verificarFormulario();
        if (correcto) {
            formulario.hidden = true;
            document.querySelector("#exito").hidden = false;
            window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
            // Hay errores: hacer scroll hasta el primero
            const primerFallo = document.querySelector(".msg-error:not(:empty)");
            if (primerFallo) primerFallo.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    } catch (error) {
        // Error inesperado (no es FalloInscripcion)
        console.error("Error inesperado:", error.message);
    } finally {
        console.log("Intento de envío procesado.");
    }
});


// Validación en tiempo real al salir de cada campo (blur)

entradaNombre.addEventListener("blur", () => {
    try { comprobarNombre(entradaNombre.value); limpiarFallo(entradaNombre); }
    catch (e) { if (e instanceof FalloInscripcion) marcarFallo(entradaNombre, e.message); }
});

entradaEmail.addEventListener("blur", () => {
    try { comprobarEmail(entradaEmail.value); limpiarFallo(entradaEmail); }
    catch (e) { if (e instanceof FalloInscripcion) marcarFallo(entradaEmail, e.message); }
});

entradaEdad.addEventListener("blur", () => {
    try { comprobarEdad(entradaEdad.value); limpiarFallo(entradaEdad); }
    catch (e) { if (e instanceof FalloInscripcion) marcarFallo(entradaEdad, e.message); }
    // Revalidar fecha y nivel porque dependen de la edad
    if (entradaFecha.value) {
        try { comprobarFecha(entradaFecha.value, entradaEdad.value); limpiarFallo(entradaFecha); }
        catch (e) { if (e instanceof FalloInscripcion) marcarFallo(entradaFecha, e.message); }
    }
    const nivelMarcado = document.querySelector("input[name='nivel']:checked");
    if (nivelMarcado) {
        try { comprobarNivel(nivelMarcado.value, entradaEdad.value); limpiarFalloId("nivel"); }
        catch (e) { if (e instanceof FalloInscripcion) marcarFalloId("nivel", e.message); }
    }
});

entradaFecha.addEventListener("blur", () => {
    try { comprobarFecha(entradaFecha.value, entradaEdad.value); limpiarFallo(entradaFecha); }
    catch (e) { if (e instanceof FalloInscripcion) marcarFallo(entradaFecha, e.message); }
});

entradaJuego.addEventListener("change", () => {
    try { comprobarJuego(entradaJuego.value); limpiarFallo(entradaJuego); }
    catch (e) { if (e instanceof FalloInscripcion) marcarFallo(entradaJuego, e.message); }
});

document.querySelectorAll("input[name='nivel']").forEach(r => r.addEventListener("change", () => {
    const nivelMarcado = document.querySelector("input[name='nivel']:checked");
    try { comprobarNivel(nivelMarcado?.value, entradaEdad.value); limpiarFalloId("nivel"); }
    catch (e) { if (e instanceof FalloInscripcion) marcarFalloId("nivel", e.message); }
}));
