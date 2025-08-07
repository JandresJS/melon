// Utilidad para obtener y guardar contactos en localStorage
function getContactos() {
    return JSON.parse(localStorage.getItem('contactos') || '[]');
}
function saveContactos(contactos) {
    localStorage.setItem('contactos', JSON.stringify(contactos));
}

// Renderizar contactos en la lista
function renderContactos() {
    const lista = document.querySelector('.contact-list');
    if (!lista) return;
    // Borra los contactos actuales (excepto el ejemplo fijo)
    lista.innerHTML = '';
    const contactos = getContactos();
    contactos.forEach((contacto, idx) => {
        const li = document.createElement('li');
        li.className = 'contact-item';
        li.innerHTML = `
            <span class="contact-name">${contacto.nombre} (${contacto.numero})</span>
            <div class="contact-actions">
                <button class="btn-chat" title="Abrir opciones">&#128172;</button>
            </div>
            <div class="contact-options-box" style="display:none;">
                <div class="contact-actions-expanded">
                    <button class="btn-call" title="Llamada">&#128222; Llamar</button>
                    <button class="btn-video" title="Videollamada">&#128250; Videollamar</button>
                    <button class="btn-audio-msg" title="Enviar audio">&#127908; Audio</button>
                    <button class="btn-video-msg" title="Enviar videomensaje">&#127909; Videomensaje</button>
                    <button class="btn-text-msg" title="Mensaje de texto">&#128233; Texto</button>
                </div>
                <div class="contact-message-box" style="display:none;">
                    <section class="message-section">
                        <input type="text" class="message-input" placeholder="Escribe un mensaje...">
                        <div class="message-actions">
                            <button class="btn-send" title="Enviar">&#10148;</button>
                        </div>
                    </section>
                    <div class="spellcheck-section">
                        <button class="spellcheck-btn" title="Corregir ortografía">Corregir ortografía</button>
                    </div>
                </div>
            </div>
        `;
        lista.appendChild(li);
    });
    attachContactEvents();
}

// Lógica para agregar nuevo contacto
document.getElementById('btn-agregar').onclick = function() {
    let numero = prompt('Ingrese el número de teléfono (nacional o internacional):');
    if (!numero || !numero.match(/^\+?\d{7,15}$/)) {
        alert('Número inválido.');
        return;
    }
    let nombre = prompt('Ingrese el nombre del contacto:');
    if (!nombre) {
        alert('Debe ingresar un nombre.');
        return;
    }
    let contactos = getContactos();
    contactos.push({ nombre, numero });
    saveContactos(contactos);
    renderContactos();
};

// Asignar eventos a los contactos renderizados
function attachContactEvents() {
    // Mostrar/ocultar opciones del contacto al clicar el botón de chat
    document.querySelectorAll('.btn-chat').forEach((btn, idx) => {
        btn.onclick = function() {
            document.querySelectorAll('.contact-options-box').forEach((box, i) => {
                box.style.display = (i === idx) ? 'block' : 'none';
                if (i === idx) {
                    box.querySelector('.contact-message-box').style.display = 'none';
                }
            });
        };
    });

    // Mostrar recuadro de mensaje de texto al clicar el botón de texto
    document.querySelectorAll('.btn-text-msg').forEach((btn, idx) => {
        btn.onclick = function() {
            const box = btn.closest('.contact-options-box').querySelector('.contact-message-box');
            if (box) box.style.display = 'block';
        };
    });

    // Lógica para los botones de acción
    document.querySelectorAll('.btn-call').forEach(btn => {
        btn.onclick = () => alert('Llamando...');
    });
    document.querySelectorAll('.btn-video').forEach(btn => {
        btn.onclick = () => alert('Iniciando videollamada...');
    });
    document.querySelectorAll('.btn-audio-msg').forEach(btn => {
        btn.onclick = () => alert('Enviando mensaje de audio...');
    });
    document.querySelectorAll('.btn-video-msg').forEach(btn => {
        btn.onclick = () => alert('Enviando videomensaje...');
    });

    // Corrección ortográfica y traducción para cada recuadro de mensaje
    document.querySelectorAll('.contact-message-box').forEach(box => {
        const input = box.querySelector('.message-input');
        const spellBtn = box.querySelector('.spellcheck-btn');
        const sendBtn = box.querySelector('.btn-send');
        let translateBtn = box.querySelector('.translate-btn');
        if (!translateBtn) {
            translateBtn = document.createElement('button');
            translateBtn.className = 'translate-btn';
            translateBtn.textContent = 'Traducir';
            translateBtn.style.marginLeft = '0.5rem';
            box.querySelector('.spellcheck-section').appendChild(translateBtn);
        }

        if (input) input.setAttribute('spellcheck', 'true');

        function detectarIdioma(texto) {
            const palabrasES = ['hola', 'mensaje', 'día', 'gracias', 'contento', 'ortografía'];
            const palabrasEN = ['hello', 'message', 'day', 'thanks', 'happy', 'spelling'];
            let es = palabrasES.some(p => texto.toLowerCase().includes(p));
            let en = palabrasEN.some(p => texto.toLowerCase().includes(p));
            if (es) return 'es';
            if (en) return 'en';
            return 'desconocido';
        }

        if (spellBtn) {
            spellBtn.onclick = function() {
                let texto = input.value;
                let idioma = detectarIdioma(texto);

                const correccionesES = {
                    'orgotrafia': 'ortografía',
                    'mensage': 'mensaje',
                    'agregra': 'agregar',
                    'preferidoz': 'preferidos',
                    'videomensage': 'videomensaje',
                    'conjento': 'contento',
                    'dias': 'días',
                    'envr': 'enviar',
                };
                const correccionesEN = {
                    'mesage': 'message',
                    'speling': 'spelling',
                    'hapy': 'happy',
                    'recieve': 'receive',
                };

                let correcciones = correccionesES;
                if (idioma === 'en') correcciones = correccionesEN;

                let cambios = [];
                let palabras = texto.match(/\b[\wáéíóúüñÁÉÍÓÚÜÑ']+\b/g) || [];
                let corregido = texto;
                palabras.forEach(palabra => {
                    let palabraLimpia = palabra.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                    if (correcciones[palabraLimpia]) {
                        let re = new RegExp("\\b" + palabra + "\\b", "g");
                        let cor = correcciones[palabraLimpia];
                        if (palabra[0] === palabra[0].toUpperCase()) {
                            cor = cor[0].toUpperCase() + cor.slice(1);
                        }
                        corregido = corregido.replace(re, cor);
                        cambios.push(`${palabra} → ${cor}`);
                    }
                });

                if (cambios.length > 0) {
                    input.value = corregido;
                    alert('Texto corregido (' + (idioma === 'en' ? 'Inglés' : 'Español') + '):\n' + cambios.join('\n'));
                } else {
                    alert('No se encontraron errores ortográficos comunes (' + (idioma === 'en' ? 'Inglés' : 'Español') + ').');
                }
            };
        }

        if (translateBtn) {
            translateBtn.onclick = function() {
                let texto = input.value;
                let idioma = detectarIdioma(texto);
                if (idioma === 'es') {
                    alert('Traducción al inglés:\n' + '[Traducción simulada]');
                } else if (idioma === 'en') {
                    alert('Traducción al español:\n' + '[Traducción simulada]');
                } else {
                    alert('No se pudo detectar el idioma para traducir.');
                }
            };
        }

        if (sendBtn) {
            sendBtn.onclick = function() {
                alert('Mensaje enviado: ' + input.value);
            };
        }
    });
}

// Renderizar contactos al cargar la página
window.onload = function() {
    renderContactos();
};

// Ejemplo: lógica para los botones del carrusel
document.getElementById('btn-todos').onclick = () => alert('Mostrar todos los contactos');
document.getElementById('btn-grupos').onclick = () => alert('Mostrar grupos');
document.getElementById('btn-preferidos').onclick = () => alert('Mostrar preferidos');
document.getElementById('btn-agregar').onclick = () => alert('Agregar nuevo contacto');

// Acciones generales al final de los contactos
document.getElementById('btn-eliminar-contacto').onclick = () => alert('Contacto eliminado');
document.getElementById('btn-eliminar-grupo').onclick = () => alert('Grupo eliminado');
document.getElementById('btn-salir-grupo').onclick = () => alert('Has salido del grupo');