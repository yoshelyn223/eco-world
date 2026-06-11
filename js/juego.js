const canvas = document.getElementById("canvasJuego");
const ctx = canvas.getContext("2d");

// Recuperar nombre del héroe
document.getElementById("nombrePantalla").innerText = localStorage.getItem("heroe") || "Héroe";

// Variables de control del estado
let puntos = 0;
let nivel = 1;
const puntosParaGanar = 5;

// Definición de misiones y los colores de fondo
const misiones = {
    1: { titulo: "Misión 1: Limpia el Parque Central", colorFondo: "#7bed9f", tipoBasura: "Botella" },
    2: { titulo: "Misión 2: Rescata el Río de los químicos", colorFondo: "#70a1ff", tipoBasura: "Bolsa" },
    3: { titulo: "Misión 3: Derrota los planes del Dr. Basura", colorFondo: "#57606f", tipoBasura: "Tóxico" }
};

// Configuración del Personaje (Estilo Roblox/LEGO)
const jugador = {
    x: 100,
    y: 180,
    ancho: 40,
    alto: 60, // Más alto para proporciones de avatar
    velocidad: 8,
    colorCamisa: "#2ed573", // Verde Eco
    colorPantalon: "#1e90ff" // Azul
};

// Configuración de la Mascota (Golden Retriever del video que te sigue)
const mascota = {
    x: 50,
    y: 190,
    ancho: 30,
    alto: 25,
    color: "#eccc68" // Color oro/crema
};

// Configuración de la Basura
let residuo = {
    x: Math.random() * (canvas.width - 40),
    y: Math.random() * (canvas.height - 40),
    ancho: 20,
    alto: 35,
    tipo: "Botella"
};

// Captura de teclado
let teclas = {};
window.addEventListener("keydown", (e) => teclas[e.key] = true);
window.addEventListener("keyup", (e) => teclas[e.key] = false);

// --- FUNCIONES DE DIBUJO ESTILO ROBLOX/LEGO (Reemplazan a las imágenes externas) ---

function dibujarAvatar(x, y, colorCamisa, colorPantalon, esHeroe) {
    // Cabeza (Estilo LEGO amarilla/bloque)
    ctx.fillStyle = "#ffeaa7";
    ctx.fillRect(x + 12, y, 16, 16);
    
    // Pelo o Gorra (El héroe del video tiene gorra azul o pelo castaño)
    ctx.fillStyle = esHeroe ? "#2f3542" : "#a55eea"; // Gorra oscura o pelo
    ctx.fillRect(x + 10, y - 4, 20, 6); 

    // Ojos estilo Roblox (Puntitos negros simples)
    ctx.fillStyle = "#000";
    ctx.fillRect(x + 15, y + 5, 3, 3);
    ctx.fillRect(x + 22, y + 5, 3, 3);
    
    // Torso (Bloque rectangular)
    ctx.fillStyle = colorCamisa;
    ctx.fillRect(x + 6, y + 16, 28, 24);
    
    // Logo Eco en la playera del héroe (Un puntito verde claro/blanco)
    if(esHeroe) {
        ctx.fillStyle = "#fff";
        ctx.fillRect(x + 17, y + 24, 6, 6);
    }

    // Piernas (Bloques independientes)
    ctx.fillStyle = colorPantalon;
    ctx.fillRect(x + 6, y + 40, 12, 20);  // Izquierda
    ctx.fillRect(x + 22, y + 40, 12, 20); // Derecha
}

function dibujarMascota(x, y, color) {
    // Cuerpo
    ctx.fillStyle = color;
    ctx.fillRect(x, y + 8, 22, 14);
    // Cabeza
    ctx.fillRect(x + 16, y, 10, 10);
    // Oreja caída
    ctx.fillStyle = "#ffa502";
    ctx.fillRect(x + 16, y + 2, 3, 6);
    // Patas
    ctx.fillStyle = color;
    ctx.fillRect(x + 2, y + 22, 4, 6);
    ctx.fillRect(x + 16, y + 22, 4, 6);
    // Cola alegre
    ctx.fillRect(x - 4, y + 6, 6, 4);
}

function dibujarBasura(x, y, tipo) {
    if (tipo === "Botella") {
        // Cuerpo de botella de plástico azul transparente
        ctx.fillStyle = "#70a1ff";
        ctx.fillRect(x + 4, y + 10, 12, 20);
        // Cuello de la botella
        ctx.fillRect(x + 8, y + 4, 4, 6);
        // Tapa de la botella (Roja)
        ctx.fillStyle = "#ff4757";
        ctx.fillRect(x + 7, y, 6, 4);
    } else if (tipo === "Bolsa") {
        // Bolsa de plástico arrugada gris
        ctx.fillStyle = "#747d8c";
        ctx.beginPath();
        ctx.font = "24px Arial";
        ctx.fillText("🛍️", x, y + 20); // Usamos un emoji vectorial directamente embebido
    } else {
        // Barril químico del Dr. Basura (Verde tóxico radioactivo)
        ctx.fillStyle = "#2ed573";
        ctx.fillRect(x, y, 24, 35);
        // Líneas negras de peligro
        ctx.fillStyle = "#000";
        ctx.fillRect(x, y + 10, 24, 4);
        ctx.fillRect(x, y + 22, 24, 4);
    }
}

// --- LÓGICA DEL JUEGO ---

function actualizar() {
    // Movimiento del héroe
    if (teclas["ArrowLeft"] && jugador.x > 0) jugador.x -= jugador.velocidad;
    if (teclas["ArrowRight"] && jugador.x < canvas.width - jugador.ancho) jugador.x += jugador.velocidad;
    if (teclas["ArrowUp"] && jugador.y > 0) jugador.y -= jugador.velocidad;
    if (teclas["ArrowDown"] && jugador.y < canvas.height - jugador.alto) jugador.y += jugador.velocidad;

    // Inteligencia Artificial de la Mascota: Sigue al jugador con un leve retraso (Suavizado)
    mascota.x += (jugador.x - 45 - mascota.x) * 0.08;
    mascota.y += (jugador.y + 25 - mascota.y) * 0.08;

    // Detección de Colisión (Recoger basura)
    if (jugador.x < residuo.x + residuo.ancho &&
        jugador.x + jugador.ancho > residuo.x &&
        jugador.y < residuo.y + residuo.alto &&
        jugador.y + jugador.alto > residuo.y) {
        
        puntos++;
        document.getElementById("puntos").innerText = puntos;

        // Reposicionar el residuo aleatoriamente
        residuo.x = Math.random() * (canvas.width - 40);
        residuo.y = Math.random() * (canvas.height - 40);

        // Validar si pasa de nivel
        if (puntos >= puntosParaGanar) {
            cambiarDeNivel();
        }
    }
}

function cambiarDeNivel() {
    nivel++;
    puntos = 0;
    
    if (misiones[nivel]) {
        alert(`¡Excelente trabajo! Completaste la misión. Pasas al Nivel ${nivel}`);
        
        document.getElementById("nivel").innerText = nivel;
        document.getElementById("puntos").innerText = puntos;
        document.getElementById("tituloMision").innerText = misiones[nivel].titulo;
        
        // Cambiar dinámicamente el tipo de basura según el nivel
        residuo.tipo = misiones[nivel].tipoBasura;
        canvas.style.backgroundColor = misiones[nivel].colorFondo;
    } else {
        alert(`¡Felicidades Héroe! Has limpiado todo Eco World y derrotado al Dr. Basura.`);
        window.location.href = "index.html"; 
    }
}

function dibujar() {
    // Limpiar pantalla
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Dibujar decoración urbana simple de fondo (Piso/Banqueta)
    ctx.fillStyle = "#ced6e0";
    ctx.fillRect(0, canvas.height - 40, canvas.width, 40);

    // Dibujar la Mascota (Perrito)
    dibujarMascota(mascota.x, mascota.y, mascota.color);

    // Dibujar al Héroe (Avatar estilo Roblox)
    dibujarAvatar(jugador.x, jugador.y, jugador.colorCamisa, jugador.colorPantalon, true);

    // Si estás en el Nivel 3, podemos dibujar al villano (Dr. Basura) estático en una esquina vigilando
    if (nivel === 3) {
        dibujarAvatar(700, 50, "#ff4757", "#2f3542", false); // Avatar malo con camisa roja
    }

    // Dibujar el residuo (Botella, Bolsa o Barril)
    dibujarBasura(residuo.x, residuo.y, residuo.tipo);
}

function bucleJuego() {
    actualizar();
    dibujar();
    requestAnimationFrame(bucleJuego);
}

// Configuración inicial e inicio
canvas.style.backgroundColor = misiones[1].colorFondo;
bucleJuego();