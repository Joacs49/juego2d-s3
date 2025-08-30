var juego = new Phaser.Game(370, 900, Phaser.CANVAS, 'bloque_juego');

// Variables globales
var fondoJuego;
var personaje;
var teclaDerecha;
var teclaIzquierda;
var enemigos;
var balas;
var tiempoBala = 0; 
var botonDisparo;
var sonidoDisparo;
var sonidoExplosion;
var musicaFondo;

// ESTADO DE INICIO 

var estadoInicio = {
    preload: function() {
        juego.load.image('logo', 'img/start.jpg');
    },

    create: function() {
        // Fondo oscuro
        juego.add.tileSprite(0, 0, 370, 900, 'fondo');

        // Mostrar el logo
        var logo = juego.add.sprite(370/2, 450, 'logo');
        logo.anchor.setTo(0.5);
        logo.scale.setTo(2);

        // Texto principal
        var estiloStart = {
            font: 'bold 48px Arial',
            fill: '#ffffff',
            align: 'center',
            stroke: '#000000',
            strokeThickness: 4
        };

        var startText = juego.add.text(370/2, 450, 'START', estiloStart);
        startText.anchor.setTo(0.5);

        var estiloNombre = {
            font: 'bold 24px Arial',
            fill: '#00ffff',
            align: 'center'
        };

        var nombre = juego.add.text(370/2, 500, 'Joaquín Muñoz', estiloNombre);
        nombre.anchor.setTo(0.5);

        // Instrucción
        var estiloInstruccion = {
            font: '16px Arial',
            fill: '#ffffff',
            align: 'center'
        };

        var instruccion = juego.add.text(370/2, 550, 'Presiona ESPACIO para comenzar', estiloInstruccion);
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
    // Desactiva el evento para evitar múltiples llamadas
    this.game.input.keyboard.removeKey(Phaser.Keyboard.SPACEBAR);

    // Reinicia el input
    this.game.input.keyboard.reset(true);

    // Cambia de estado
    this.game.state.start('principal');
}
};

// ESTADO FINAL
var estadoFinal = {
    preload: function() {
        // Cargar el logo de inicio (usado como fondo final)
        juego.load.image('logo', 'img/start.jpg');
    },

    create: function() {
        // Mostrar el fondo de 'start.jpg'
        var fondoFinal = juego.add.sprite(370/2, 900/2, 'logo');
        fondoFinal.anchor.setTo(0.5);
        fondoFinal.scale.setTo(2); // Ajusta tamaño si es necesario

        // Texto de fin
        var estilo = {
            font: 'bold 48px Arial',
            fill: '#ffffff',
            align: 'center',
            stroke: '#000000',
            strokeThickness: 6
        };

        var texto = juego.add.text(370/2, 300, 'Fin del Juego', estilo);
        texto.anchor.setTo(0.5);

        // Tu nombre
        var estiloNombre = {
            font: 'bold 32px Arial',
            fill: '#00ffff',
            align: 'center'
        };

        var nombre = juego.add.text(370/2, 400, 'Joaquín Muñoz', estiloNombre);
        nombre.anchor.setTo(0.5);

        // Instrucción
        var instruccion = juego.add.text(370/2, 500, 'Presiona ESPACIO para volver al inicio', {
            font: '18px Arial',
            fill: '#ffffff',
            align: 'center'
        });
        instruccion.anchor.setTo(0.5);

        // Botón para volver al inicio
        var botonReiniciar = juego.input.keyboard.addKey(Phaser.Keyboard.SPACEBAR);
        botonReiniciar.onDown.addOnce(function() {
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
        juego.load.audio('disparo', 'sounds/boing.mp3');
        juego.load.audio('explosion', 'sounds/explosion.mp3');
        juego.load.audio('musica', 'sounds/galaga.mp3');
    },

    create: function() {
        fondoJuego = juego.add.tileSprite(0, 0, 370, 900, 'fondo');

        var centroX = 370 / 2;
        personaje = juego.add.sprite(centroX, 765, 'animacion');
        personaje.anchor.setTo(0.5);
        personaje.scale.setTo(0.6);

        botonDisparo = juego.input.keyboard.addKey(Phaser.Keyboard.SPACEBAR);

        balas = juego.add.group();
        balas.enableBody = true;
        balas.physicsBodyType = Phaser.Physics.ARCADE;
        balas.createMultiple(20, 'laser');
        balas.setAll('anchor.x', 0.5);
        balas.setAll('anchor.y', 1);
        balas.setAll('outOfBoundsKill', true);
        balas.setAll('checkWorldBounds', true);

        enemigos = juego.add.group();
        enemigos.enableBody = true;
        enemigos.physicsBodyType = Phaser.Physics.ARCADE;

        var enemigosList = ['enemigo1', 'enemigo2', 'enemigo3'];
        for (var y = 0; y < 3; y++) {
            for (var x = 0; x < 3; x++) {
                var enemig = enemigos.create(x * 60, y * 60, enemigosList[y % 3]);
                enemig.anchor.setTo(0.5);
                enemig.scale.setTo(0.1);
            }
        }

        enemigos.x = (370 - (3 - 1) * 60) / 2;
        enemigos.y = 300;

        juego.add.tween(enemigos).to(
            { x: 200 },
            1000,
            Phaser.Easing.Linear.None,
            true,
            0,
            1000,
            true
        );

        teclaDerecha = juego.input.keyboard.addKey(Phaser.Keyboard.RIGHT);
        teclaIzquierda = juego.input.keyboard.addKey(Phaser.Keyboard.LEFT);

        // Sonidos
        sonidoDisparo = juego.add.audio('disparo');
        sonidoExplosion = juego.add.audio('explosion');
        musicaFondo = juego.add.audio('musica');

        // Reproducir música en bucle
        musicaFondo.loop = true;
        musicaFondo.play();

        // Bajar el volumen 
        musicaFondo.volume = 0.1; 
    },

    update: function() {
    fondoJuego.tilePosition.x -= 1;

    if (teclaDerecha.isDown) {
        personaje.x++;
    } else if (teclaIzquierda.isDown) {
        personaje.x--;
    }

    if (botonDisparo.isDown && juego.time.now > tiempoBala) {
        var bala = balas.getFirstExists(false);
        if (bala) {
            bala.reset(personaje.x, personaje.y);
            bala.body.velocity.y = -300;
            sonidoDisparo.play();
        }
        tiempoBala = juego.time.now + 100;
    }

    // Colisiones
    juego.physics.arcade.overlap(balas, enemigos, colision, null, this);

    // Verificar si todos los enemigos fueron destruidos
    if (enemigos.countLiving() === 0) {
        juego.state.start('final');
    }
}
};

function colision(bala, enemigo) {
    bala.kill();
    enemigo.kill();
    sonidoExplosion.play('', 0, 1, false); // (nombre, tiempo, volumen, loop)
}

// Iniciar estados
juego.state.add('inicio', estadoInicio);
juego.state.add('principal', estadoPrincipal);
juego.state.add('final', estadoFinal);
juego.state.start('inicio'); // Empieza con pantalla de inicio