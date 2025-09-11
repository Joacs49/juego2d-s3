var juego = new Phaser.Game(370, 900, Phaser.CANVAS, 'bloque_juego');

// Variables globales
var fondoJuego;
var personaje;
var teclaDerecha;
var teclaIzquierda;
var teclaArriba
var teclaAbajo
var enemigos;
var balas;
var tiempoBala = 0;
var botonDisparo;
var sonidoDisparo;
var sonidoExplosion;
var musicaFondo;

// Nuevas variables para puntuación, vidas y nivel
var puntuacion = 0;
var vidas = 3;
var nivelActual = 1;

// ESTADO DE INICIO
var estadoInicio = {
    preload: function() {
        juego.load.image('logo', 'img/start.jpg');
    },

    create: function() {
        // Mostrar solo el logo como fondo
        var fondo = juego.add.sprite(370 / 2, 450, 'logo');
        fondo.anchor.setTo(0.5);
        fondo.scale.setTo(2);

        // Texto principal
        var estiloStart = {
            font: 'bold 48px Arial',
            fill: '#ffffff',
            align: 'center',
            stroke: '#000000',
            strokeThickness: 4
        };

        var startText = juego.add.text(370 / 2, 450, 'START', estiloStart);
        startText.anchor.setTo(0.5);

        var estiloNombre = {
            font: 'bold 24px Arial',
            fill: '#00ffff',
            align: 'center'
        };

        var nombre = juego.add.text(370 / 2, 500, 'Joaquín Muñoz', estiloNombre);
        nombre.anchor.setTo(0.5);

        // Instrucción
        var estiloInstruccion = {
            font: '16px Arial',
            fill: '#ffffff',
            align: 'center'
        };

        var instruccion = juego.add.text(370 / 2, 550, 'Presiona ESPACIO para comenzar', estiloInstruccion);
        instruccion.anchor.setTo(0.5);

        // Animación del texto
        juego.add.tween(startText).to(
            { alpha: 0.8 },
            1000,
            Phaser.Easing.Sinusoidal.InOut,
            true,
            0,
            1000,
            true
        );

        // Botón para empezar
        var botonInicio = juego.input.keyboard.addKey(Phaser.Keyboard.SPACEBAR);
        botonInicio.onDown.addOnce(this.iniciarJuego, this);
    },

    iniciarJuego: function() {
        // Desactivar evento para evitar múltiples llamadas
        this.game.input.keyboard.removeKey(Phaser.Keyboard.SPACEBAR);
        this.game.input.keyboard.reset(true);

        // Reiniciar variables
        puntuacion = 0;
        vidas = 3;
        nivelActual = 1;

        // Cambiar a estado principal
        this.game.state.start('principal');
    }
};

// ESTADO FINAL
var estadoFinal = {
    preload: function() {
        juego.load.image('logo', 'img/start.jpg');
    },

    create: function() {
        // Fondo con logo
        var fondoFinal = juego.add.sprite(370 / 2, 450, 'logo');
        fondoFinal.anchor.setTo(0.5);
        fondoFinal.scale.setTo(2);

        // Texto de fin
        var estilo = {
            font: 'bold 48px Arial',
            fill: '#ffffff',
            align: 'center',
            stroke: '#000000',
            strokeThickness: 6
        };

        var texto = juego.add.text(370 / 2, 300, 'Fin del Juego', estilo);
        texto.anchor.setTo(0.5);

        // Tu nombre
        var estiloNombre = {
            font: 'bold 32px Arial',
            fill: '#00ffff',
            align: 'center'
        };

        var nombre = juego.add.text(370 / 2, 400, 'Joaquín Muñoz', estiloNombre);
        nombre.anchor.setTo(0.5);

        // Puntuación final
        var estiloPuntuacion = {
            font: 'bold 28px Arial',
            fill: '#ffff00',
            align: 'center'
        };
        var puntuacionTexto = juego.add.text(370 / 2, 460, 'Puntuación: ' + puntuacion, estiloPuntuacion);
        puntuacionTexto.anchor.setTo(0.5);

        // Instrucción
        var instruccion = juego.add.text(370 / 2, 500, 'Presiona ESPACIO para volver al inicio', {
            font: '18px Arial',
            fill: '#ffffff',
            align: 'center'
        });
        instruccion.anchor.setTo(0.5);

        // Botón para reiniciar
        var botonReiniciar = juego.input.keyboard.addKey(Phaser.Keyboard.SPACEBAR);
        botonReiniciar.onDown.addOnce(function () {
            juego.state.start('inicio');
        }, this);
    }
};

// ESTADO PRINCIPAL
var estadoPrincipal = {
    preload: function() {
        juego.load.image('fondo', 'img/img1.png');
        juego.load.image('animacion', 'img/spritesheet-1.png');
        juego.load.image('enemigo1', 'img/enemigo1.png');
        juego.load.image('enemigo2', 'img/enemigo2.png');
        juego.load.image('enemigo3', 'img/enemigo3.png');
        juego.load.image('laser', 'img/laser.png');
        juego.load.image('laser-enemigo', 'img/laser-enemigo.png');
        juego.load.audio('disparo', 'sounds/boing.mp3');
        juego.load.audio('explosion', 'sounds/explosion.mp3');
        juego.load.audio('musica', 'sounds/galaga.mp3');
    },

    create: function() {
        fondoJuego = juego.add.sprite(0, 0, 'fondo');

        var centroX = 370 / 2;
        personaje = juego.add.sprite(centroX, 765, 'animacion');
        personaje.anchor.setTo(0.5);
        personaje.scale.setTo(0.6);

        juego.physics.arcade.enable(personaje);

        botonDisparo = juego.input.keyboard.addKey(Phaser.Keyboard.SPACEBAR);

        // BALAS DEL JUGADOR
        balas = juego.add.group();
        balas.enableBody = true;
        balas.physicsBodyType = Phaser.Physics.ARCADE;
        balas.createMultiple(20, 'laser');
        balas.setAll('anchor.x', 0.5);
        balas.setAll('anchor.y', 1);
        balas.setAll('outOfBoundsKill', true);
        balas.setAll('checkWorldBounds', true);

        // BALAS DE LOS ENEMIGOS
        balasEnemigas = juego.add.group();
        balasEnemigas.enableBody = true;
        balasEnemigas.physicsBodyType = Phaser.Physics.ARCADE;
        balasEnemigas.createMultiple(30, 'laser-enemigo');
        balasEnemigas.setAll('anchor.x', 0.5);
        balasEnemigas.setAll('anchor.y', 0.5);
        balasEnemigas.setAll('outOfBoundsKill', true);
        balasEnemigas.setAll('checkWorldBounds', true);

        // ENEMIGOS
        enemigos = juego.add.group();
        enemigos.enableBody = true;
        enemigos.physicsBodyType = Phaser.Physics.ARCADE;

        this.iniciarNivel(nivelActual);

        teclaDerecha = juego.input.keyboard.addKey(Phaser.Keyboard.RIGHT);
        teclaIzquierda = juego.input.keyboard.addKey(Phaser.Keyboard.LEFT);
        teclaArriba = juego.input.keyboard.addKey(Phaser.Keyboard.UP);      
        teclaAbajo = juego.input.keyboard.addKey(Phaser.Keyboard.DOWN);    

        // Sonidos
        sonidoDisparo = juego.add.audio('disparo');
        sonidoExplosion = juego.add.audio('explosion');
        musicaFondo = juego.add.audio('musica');

        musicaFondo.loop = true;
        musicaFondo.play();
        musicaFondo.volume = 0.1;

        this.crearUI();

        this.disparoEnemigoTimer = juego.time.events.loop(Phaser.Timer.SECOND * 2 + Math.random() * 2, this.dispararEnemigos, this);
    },

    crearUI: function() {
        var estiloUI = {
            font: '20px Arial',
            fill: '#ffffff',
            align: 'left',
            stroke: '#000000',
            strokeThickness: 2
        };

        this.puntuacionTexto = juego.add.text(10, 10, 'Puntos: ' + puntuacion, estiloUI);
        this.vidasTexto = juego.add.text(10, 40, 'Vidas: ' + vidas, estiloUI);
        this.nivelTexto = juego.add.text(10, 70, 'Nivel: ' + nivelActual, estiloUI);
    },

    iniciarNivel: function(nivel) {
        enemigos.removeAll();

        var cantidadEnemigos = nivel * 3; // 3, 6, 9
        var columnas = Math.min(3, cantidadEnemigos);
        var filas = Math.ceil(cantidadEnemigos / columnas);

        var enemigosList = ['enemigo1', 'enemigo2', 'enemigo3'];
        var espacioX = 80;
        var espacioY = 70;
        var offsetX = (juego.width - (columnas - 1) * espacioX) / 2;

        var creados = 0;
        for (var y = 0; y < filas; y++) {
            for (var x = 0; x < columnas && creados < cantidadEnemigos; x++) {
                var tipoEnemigo = enemigosList[(y * columnas + x) % 3];
                var enemig = enemigos.create(offsetX + x * espacioX, 100 + y * espacioY, tipoEnemigo);
                enemig.anchor.setTo(0.5);
                enemig.scale.setTo(0.1);
                enemig.direccion = 1;
                creados++;
            }
        }
    },

    moverEnemigos: function() {
        enemigos.forEachAlive(function(enemigo) {
            if (!enemigo) return;

            enemigo.x += 2 * enemigo.direccion;

            // Cambiar dirección al llegar al borde
            if (enemigo.x > 370 - enemigo.width / 2 || enemigo.x < enemigo.width / 2) {
                enemigo.direccion *= -1;
            }
        }, this);
    },

    dispararEnemigos: function() {
        var vivos = enemigos.children.filter(e => e.alive);

        if (vivos.length === 0) return;

        var enemigoDisparador = vivos[Math.floor(Math.random() * vivos.length)];

        if (enemigoDisparador && enemigoDisparador.alive) {
            var bala = balasEnemigas.getFirstExists(false);
            if (bala) {
                // Usar coordenadas absolutas del enemigo
                var punto = enemigoDisparador.world;
                bala.reset(punto.x, punto.y + 20);
                bala.body.velocity.y = 200;
                sonidoDisparo.play();
            }
        }
    },

    update: function() {
        if (!teclaDerecha || !teclaIzquierda || !botonDisparo) return;

        // Movimiento del personaje
        if (teclaDerecha.isDown && personaje.x < 370 - personaje.width / 2) {
            personaje.x += 3;
        } else if (teclaIzquierda.isDown && personaje.x > personaje.width / 2) {
            personaje.x -= 3;
        }
        if (teclaArriba.isDown && personaje.y > 765 - 120) { // Límite superior
            personaje.y -= 3;
        } else if (teclaAbajo.isDown && personaje.y < 900 - personaje.height / 2) { // Límite inferior
            personaje.y += 3;
        }

        // Disparo del jugador
        if (botonDisparo.isDown && juego.time.now > tiempoBala) {
            var bala = balas.getFirstExists(false);
            if (bala) {
                bala.reset(personaje.x, personaje.y);
                bala.body.velocity.y = -300;
                sonidoDisparo.play();
            }
            tiempoBala = juego.time.now + 100;
        }

        // Mover enemigos
        this.moverEnemigos();

        // Colisiones
        juego.physics.arcade.overlap(balas, enemigos, colision, null, this);
        juego.physics.arcade.overlap(personaje, enemigos, perderVida, null, this);
        juego.physics.arcade.overlap(balasEnemigas, personaje, serHitPorEnemigo, null, this);

        // Verificar si todos los enemigos fueron eliminados
        if (enemigos.countLiving() === 0) {
            nivelActual++;
            if (nivelActual <= 3) {
                vidas = 3;
                this.iniciarNivel(nivelActual);
                this.nivelTexto.setText('Nivel: ' + nivelActual); 
            } else {
                juego.state.start('final');
            }
        }
    }
};

// Funciones de colisión
function colision(bala, enemigo) {
    bala.kill();
    enemigo.kill();
    puntuacion += 10;
    sonidoExplosion.play();
    estadoPrincipal.puntuacionTexto.setText('Puntos: ' + puntuacion);
}

function perderVida(personaje, enemigo) {
    enemigo.kill();
    vidas--;
    estadoPrincipal.vidasTexto.setText('Vidas: ' + vidas);

    if (vidas <= 0) {
        musicaFondo.stop();
        juego.state.start('final');
    }
}

function serHitPorEnemigo(personaje, balaEnemiga) {
    balaEnemiga.kill();
    vidas--;
    estadoPrincipal.vidasTexto.setText('Vidas: ' + vidas);
    if (vidas <= 0) {
        musicaFondo.stop();
        juego.state.start('final');
    }
}

// Registrar estados
juego.state.add('inicio', estadoInicio);
juego.state.add('principal', estadoPrincipal);
juego.state.add('final', estadoFinal);

// Iniciar con el estado de inicio
juego.state.start('inicio');