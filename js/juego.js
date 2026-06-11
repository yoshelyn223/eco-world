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
    1: { titulo: "Misión 1: Limpia el Parque Central", colorFondo: "#6ab04c", tipoBasura: "Botella" },
    2: { titulo: "Misión 2: Rescata el Río de los químicos", colorFondo: "#74b9ff", tipoBasura: "Bolsa" },
    3: { titulo: "Misión 3: Derrota los planes del Dr. Basura", colorFondo: "#2f3542", tipoBasura: "Tóxico" }
};

// --- PRODUCCIÓN VISUAL: CONFIGURACIÓN DE ELEMENTOS DEL ESCENARIO ---
// Generar posiciones fijas para los árboles del parque (Nivel 1)
const elementosParque = [];
for (let i = 0; i < 6; i++) {
    elementosParque.push({
        x: Math.random() * 700 + 50,
        y: Math.random() * 160 + 50, // Zona superior e intermedia del pasto
        tamano: Math.random() * 15 + 20
    });
}

// Generar peatones autónomos (NPCs estilo Roblox) que caminan en el fondo
const peatones = [
    { x: 150, y: 240, velocidad: 1.2, colorCamisa: "#ff6b81", colorPantalon: "#2f3542", direccion: 1 },
    { x: 600, y: 245, velocidad: 0.8, colorCamisa: "#ffa502", colorPantalon: "#747d8c", direccion: -1 }
];

// Configuración del Personaje (Estilo Roblox/LEGO)
const jugador = {
    x: 100,
    y: 180,
    ancho: 40,
    alto: 60, // Proporciones de avatar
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
    y: Math.random() * (canvas.height - 120) + 40, // Evita que aparezca atrapada en los bordes extremos
    ancho: 20,
    alto: 35,
    tipo: "Botella"
};

// Captura de teclado
let teclas = {};
window.addEventListener("keydown", (e) => teclas[e.key] = true);
window.addEventListener("keyup", (e) => teclas[e.key] = false);

// --- FUNCIONES DE DIBUJO ESTILO ROBLOX/LEGO ---

function dibujarAvatar(x, y, colorCamisa, colorPantalon, esHeroe) {
    // Cabeza (Estilo LEGO amarilla/bloque)
    ctx.fillStyle = "#ffeaa7";
    ctx.fillRect(x + 12, y, 16, 16);
    
    // Pelo o Gorra (El héroe tiene gorra oscura, los ciudadanos otra)
    ctx.fillStyle = esHeroe ? "#2f3542" : "#a55eea"; 
    ctx.fillRect(x + 10, y - 4, 20, 6); 

    // Ojos estilo Roblox (Puntitos negros simples)
    ctx.fillStyle = "#000";
    ctx.fillRect(x + 15, y + 5, 3, 3);
    ctx.fillRect(x + 22, y + 5, 3, 3);
    
    // Torso (Bloque rectangular)
    ctx.fillStyle = colorCamisa;
    ctx.fillRect(x + 6, y + 16, 28, 24);
    
    // Logo Eco en la playera del héroe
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
        // Renderizado alternativo usando un contenedor de bolsa geométrico visible
        ctx.fillStyle = "#a4b0be";
        ctx.fillRect(x, y + 8, 22, 22);
        ctx.fillStyle = "#747d8c";
        ctx.fillRect(x + 4, y, 4, 8);  // Asa izquierda
        ctx.fillRect(x + 14, y, 4, 8); // Asa derecha
    } else {
        // Barril químico del Dr. Basura (Verde tóxico radioactivo)
        ctx.fillStyle = "#2ed573";
        ctx.fillRect(x, y, 24, 35);
        // Líneas negras de peligro o advertencia
        ctx.fillStyle = "#000";
        ctx.fillRect(x, y + 10, 24, 4);
        ctx.fillRect(x, y + 22, 24, 4);
    }
}

// --- ESCENARIOS DETALLADOS (CAPAS DE PRODUCCIÓN) ---

function dibujarParque() {
    // Césped vivo de fondo
    ctx.fillStyle = "#6ab04c"; 
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Camino peatonal adoquinado en la parte inferior
    ctx.fillStyle = "#dcdde1";
    ctx.fillRect(0, 300, canvas.width, 100);
    // Líneas estructurales de los adoquines
    ctx.fillStyle = "#b2bec3";
    for(let x = 0; x < canvas.width; x += 100) {
        ctx.fillRect(x, 300, 2, 100);
    }

    // Flores distribuidas por el prado
    ctx.fillStyle = "#f5f6fa"; // Margaritas blancas
    ctx.fillRect(150, 100, 6, 6); ctx.fillRect(156, 106, 6, 6);
    ctx.fillStyle = "#f1c40f"; // Flores amarillas
    ctx.fillRect(340, 160, 8, 8);
    ctx.fillRect(680, 90, 8, 8);

    // Renderizar árboles en bloques estilo Roblox
    elementosParque.forEach(arbol => {
        // Tronco robusto (Café madera)
        ctx.fillStyle = "#825851";
        ctx.fillRect(arbol.x + (arbol.tamano / 3), arbol.y, arbol.tamano / 2, arbol.tamano * 1.4);
        
        // Copas de árboles estructuradas por capas geométricas
        ctx.fillStyle = "#44bd32";
        ctx.fillRect(arbol.x, arbol.y - arbol.tamano, arbol.tamano * 1.2, arbol.tamano);
        ctx.fillStyle = "#4cd137"; // Bloque de luz reflejada superior
        ctx.fillRect(arbol.x + 4, arbol.y - arbol.tamano + 4, arbol.tamano * 0.8, arbol.tamano * 0.6);
    });
}

function dibujarRio() {
    // El agua cubre el fondo total
    ctx.fillStyle = "#74b9ff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Oleaje del río (Efecto visual simple de corrientes)
    ctx.fillStyle = "#22a6f3";
    ctx.fillRect(100, 120, 150, 4);
    ctx.fillRect(500, 220, 200, 4);

    // Ribera norte y sur (Pasto en los extremos superior e inferior)
    ctx.fillStyle = "#2ecc71";
    ctx.fillRect(0, 0, canvas.width, 70);
    ctx.fillRect(0, 330, canvas.width, 70);

    // Un puente de madera central que interconecta el mapa
    ctx.fillStyle = "#cd7f32"; // Base de madera
    ctx.fillRect(360, 0, 90, canvas.height);
    // Divisiones estructurales de los tablones del puente
    ctx.fillStyle = "#84817a";
    for(let y = 0; y < canvas.height; y += 25) {
        ctx.fillRect(360, y, 90, 3);
    }
}

function dibujarCiudadSucia() {
    // Fondo de cielo industrial contaminado
    ctx.fillStyle = "#2f3542";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Siluetas de rascacielos del Dr. Basura en el plano posterior
    ctx.fillStyle = "#1e222b";
    ctx.fillRect(60, 90, 90, 210);
    ctx.fillRect(150, 140, 80, 160);
    ctx.fillRect(420, 70, 110, 230);

    // Iluminación de las ventanas de las oficinas
    ctx.fillStyle = "#f1c40f";
    ctx.fillRect(85, 120, 12, 18);
    ctx.fillRect(120, 120, 12, 18);
    ctx.fillRect(450, 100, 14, 22);
    ctx.fillRect(485, 100, 14, 22);

    // Gran chimenea de manufactura expulsando humo tóxico gris
    ctx.fillStyle = "#747d8c";
    ctx.fillRect(590, 110, 45, 190);
    
    // Nubes vectoriales de humo
    ctx.fillStyle = "#57606f";
    ctx.beginPath();
    ctx.arc(612, 80, 24, 0, Math.PI * 2);
    ctx.arc(635, 60, 32, 0, Math.PI * 2);
    ctx.fill();
    
    // Suelo urbano agrietado/acera pavimentada industrial
    ctx.fillStyle = "#57606f";
    ctx.fillRect(0, 300, canvas.width, 100);
}

// --- LÓGICA DE CONTROL Y ACTUALIZACIÓN ---

function actualizar() {
    // Movimiento del héroe por todo el lienzo
    if (teclas["ArrowLeft"] && jugador.x > 0) jugador.x -= jugador.velocidad;
    if (teclas["ArrowRight"] && jugador.x < canvas.width - jugador.ancho) jugador.x += jugador.velocidad;
    if (teclas["ArrowUp"] && jugador.y > 0) jugador.y -= jugador.velocidad;
    if (teclas["ArrowDown"] && jugador.y < canvas.height - jugador.alto) jugador.y += jugador.velocidad;

    // IA de la Mascota: Sigue al jugador con interpolación suavizada para simular correa
    mascota.x += (jugador.x - 45 - mascota.x) * 0.08;
    mascota.y += (jugador.y + 25 - mascota.y) * 0.08;

    // Control y movimiento de peatones (Solo activos durante el Nivel 1)
    if (nivel === 1) {
        peatones.forEach(peaton => {
            peaton.x += peaton.velocidad * peaton.direccion;
            // Cambiar de dirección al colisionar con los muros del canvas
            if (peaton.x > canvas.width - 40 || peaton.x < 0) {
                peaton.direccion *= -1;
            }
        });
    }

    // Detección de colisiones mediante bounding-box (AABB)
    if (jugador.x < residuo.x + residuo.ancho &&
        jugador.x + jugador.ancho > residuo.x &&
        jugador.y < residuo.y + residuo.alto &&
        jugador.y + jugador.alto > residuo.y) {
        
        puntos++;
        document.getElementById("puntos").innerText = puntos;

        // Reposición controlada de la basura dentro de la zona de juego
        residuo.x = Math.random() * (canvas.width - 40);
        residuo.y = Math.random() * (canvas.height - 140) + 40;

        // Transición de nivel al cumplir la cuota establecida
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
        
        // Reconfiguración dinámica de los elementos según el ambiente entrante
        residuo.tipo = misiones[nivel].tipoBasura;
    } else {
        alert(`¡Felicidades Héroe! Has limpiado todo Eco World y derrotado al Dr. Basura.`);
        window.location.href = "index.html"; 
    }
}

function dibujar() {
    // Limpieza integral del canvas en cada cuadro por segundo
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Dibujar el ambiente correspondiente al nivel activo
    if (nivel === 1) {
        dibujarParque();
        // Renderizar peatones en movimiento sobre el fondo del parque
        peatones.forEach(peaton => {
            dibujarAvatar(peaton.x, peaton.y, peaton.colorCamisa, peaton.colorPantalon, false);
        });
    } else if (nivel === 2) {
        dibujarRio();
    } else {
        dibujarCiudadSucia();
        // Si es el nivel 3, renderizar al antagonista custodiando la fábrica
        dibujarAvatar(592, 240, "#ff4757", "#2f3542", false); 
    }

    // 2. Dibujar actores del primer plano (Héroe y mascota)
    dibujarMascota(mascota.x, mascota.y, mascota.color);
    dibujarAvatar(jugador.x, jugador.y, jugador.colorCamisa, jugador.colorPantalon, true);

    // 3. Dibujar residuo activo sobre cualquier otra capa
    dibujarBasura(residuo.x, residuo.y, residuo.tipo);
}

function bucleJuego() {
    actualizar();
    dibujar();
    requestAnimationFrame(bucleJuego);
}

// Inicializar el motor del bucle principal
bucleJuego();