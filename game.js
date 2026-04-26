// ==========================================
// 🔊 ЗВУКОВОЙ ДВИЖОК (Процедурный)
// ==========================================
class SoundManager {
    constructor(scene) {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.enabled = true;
    }
    play(type) {
        if (!this.enabled || this.ctx.state === 'suspended') this.ctx.resume();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain); gain.connect(this.ctx.destination);
        const now = this.ctx.currentTime;
        switch(type) {
            case 'jump': 
                osc.frequency.setValueAtTime(300, now); osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
                gain.gain.setValueAtTime(0.2, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
                osc.start(now); osc.stop(now + 0.1); break;
            case 'throw': osc.type='square'; osc.frequency.setValueAtTime(800, now); osc.frequency.exponentialRampToValueAtTime(200, now + 0.15);
                gain.gain.setValueAtTime(0.15, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
                osc.start(now); osc.stop(now + 0.15); break;
            case 'hit': osc.type='sawtooth'; osc.frequency.setValueAtTime(150, now); osc.frequency.exponentialRampToValueAtTime(50, now + 0.2);
                gain.gain.setValueAtTime(0.2, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
                osc.start(now); osc.stop(now + 0.2); break;
            case 'win': 
                [523, 659, 784, 1047].forEach((f, i) => { osc.frequency.setValueAtTime(f, now + i*0.12); });
                gain.gain.setValueAtTime(0.25, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
                osc.start(now); osc.stop(now + 0.8); break;
            case 'slow': osc.type='sine'; osc.frequency.setValueAtTime(200, now); osc.frequency.linearRampToValueAtTime(80, now+0.6);
                gain.gain.setValueAtTime(0.15, now); gain.gain.linearRampToValueAtTime(0.01, now+0.6);
                osc.start(now); osc.stop(now+0.6); break;
        }
    }
}


// ==========================================
// 🎬 ВСТУПИТЕЛЬНАЯ ЗАСТАВКА
// ==========================================
class IntroScene extends Phaser.Scene {
    constructor() { super('IntroScene'); }
    create() {
        this.cameras.main.setBackgroundColor('#0a0a1a');
        this.add.text(400, 60, 'Давным-давно в кибер-лесу...', { fontSize: '24px', fill: '#aaa', fontStyle: 'italic' }).setOrigin(0.5).setAlpha(0);
        this.foxGirl = this.add.rectangle(400, 250, 36, 44, 0xff88cc).setAlpha(0);
        this.villains = [];
        const villainData = [
            { x: 320, y: 250, color: 0x6600cc, label: '🧙' },
            { x: 260, y: 260, color: 0xff3333, label: '🕷' },
            { x: 480, y: 250, color: 0x884400, label: '🦎' },
            { x: 540, y: 260, color: 0x3333ff, label: '🦇' }
        ];
        villainData.forEach(v => {
            const rect = this.add.rectangle(v.x, v.y, 40, 50, v.color);
            const emoji = this.add.text(v.x, v.y - 30, v.label, { fontSize: '28px' }).setOrigin(0.5);
            this.villains.push({ rect, emoji, startX: v.x });
        });
        this.laughText = this.add.text(400, 180, '', { fontSize: '32px', fill: '#ff4444', fontStyle: 'bold' }).setOrigin(0.5).setAlpha(0);

        const t = this.tweens;
        t.add({ targets: this.children.list.filter(c => c.text?.includes('Давным-давно')), alpha: 1, duration: 800, delay: 200 });
        t.add({ targets: this.foxGirl, alpha: 1, y: 240, duration: 600, delay: 1000 });
        t.add({ targets: this.villains.map(v => [v.rect, v.emoji]), alpha: 1, duration: 500, delay: 1400 });
        t.add({ targets: this.villains.map(v => v.rect), x: 400, duration: 1000, delay: 2200, ease: 'Back.easeIn' });
        t.add({ targets: this.foxGirl, x: 400, duration: 1000, delay: 2200 });
        t.add({ targets: this.laughText, text: '😈 ХА-ХА-ХА! 😈', alpha: 1, duration: 400, delay: 3000 });
        t.add({ targets: this.laughText, alpha: 0, duration: 300, delay: 4200 });
        t.add({ targets: this.laughText, text: 'Лисичка наша!', alpha: 1, duration: 300, delay: 4400 });
        t.add({ targets: [this.foxGirl, ...this.villains.map(v => [v.rect, v.emoji])], x: '+=900', alpha: 0, duration: 1500, delay: 5000, ease: 'Power2' });
        t.add({ targets: this.add.text(400, 250, 'Спаси её, Кибер-Фенёк!', { fontSize: '28px', fill: '#00ffcc', fontStyle: 'bold' }).setOrigin(0.5).setAlpha(0), alpha: 1, duration: 600, delay: 6200 });
        this.time.delayedCall(7200, () => { this.cameras.main.fade(400, 0, 0, 0); this.time.delayedCall(400, () => this.scene.start('MenuScene')); });
    }
}

class BootScene extends Phaser.Scene {
    constructor() { super('BootScene'); }
    preload() {
        console.log('📦 Начинаем загрузку ассетов...');
        
        // Пути ОТНОСИТЕЛЬНЫЕ от index.html
        this.load.image('bg1', 'assets/forrest_bg.png');
        this.load.image('bg2', 'assets/mountains_bg.png');
        this.load.image('bg3', 'assets/plain_bg.png');
        this.load.image('ground', 'assets/ground.png');
        this.load.image('platform', 'assets/platform.png');
        this.load.image('hero', 'assets/hero.png');
        this.load.image('bat', 'assets/enemy_bat.png');
        this.load.image('spider', 'assets/enemy_spider.png');
        this.load.image('frog', 'assets/enemy_frog.png');
        this.load.image('projectile', 'assets/projectile.png');
        this.load.image('boss1', 'assets/boss_spider.png');
        this.load.image('boss2', 'assets/boss_golem.png');
        this.load.image('boss3', 'assets/boss_final.png');

        // 🔍 Логирование успехов и ошибок
        this.load.on('filecomplete', (key, type) => console.log('✅ Загружено:', key));
        this.load.on('loaderror', (file) => console.error('❌ ОШИБКА загрузки:', file.src));
        this.load.on('loaderror', () => console.warn('⚠️ Проверьте: 1) Local Server 2) Регистр букв 3) Папку assets/'));
    }
    create() {
        console.log('🟢 Все ассеты загружены. Переход в меню.');
        // 🔧 Создаём голубой круг, если файл не загрузился
        if (!this.textures.exists('projectile')) {
            const canvas = document.createElement('canvas');
            canvas.width = 14; canvas.height = 14;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#00ffff';
            ctx.beginPath(); ctx.arc(7, 7, 7, 0, Math.PI * 2); ctx.fill();
            this.textures.addCanvas('projectile', canvas);
            console.log('✅ Программный projectile создан');
        }
        this.scene.start('IntroScene');
        //this.scene.start('MenuScene');
    }
}

// ==========================================
// 📋 ГЛАВНОЕ МЕНЮ
// ==========================================
class MenuScene extends Phaser.Scene {
    constructor() { super('MenuScene'); }
    create() {
        this.sfx = new SoundManager(this);
        const save = JSON.parse(localStorage.getItem('cyberFennecSave') || '{"maxLevel":1, "highScore":0}');
        // 🔑 Начинаем с уровня 1 при нажатии "Играть", но показываем рекорд
        this.add.rectangle(400, 225, 800, 450, 0x1a1a2e).setAlpha(0.95);
        this.add.text(400, 140, 'КИБЕР-ФЕНЁК', { fontSize: '48px', fill: '#00ffcc', fontStyle: 'bold', shadow: { blur: 5, color: '#005555' } }).setOrigin(0.5);
        this.add.text(400, 190, `Рекорд: ${save.highScore} | Уровень: ${Math.min(save.maxLevel, 3)}/3`, { fontSize: '18px', fill: '#aaaaaa' }).setOrigin(0.5);
        
        // 🔑 Всегда начинаем с уровня 1 при старте новой игры
        const playBtn = this.createButton(400, 280, '▶ ИГРАТЬ', '#00ffcc', () => this.scene.start('GameScene', { level: 1, score: 0, lives: 3 }));
        const exitBtn = this.createButton(400, 350, '✖ ВЫЙТИ', '#ff6666', () => { playBtn.setVisible(false); exitBtn.setVisible(false); this.add.text(400, 300, 'Спасибо за игру!\nЗакройте вкладку браузера.', { fontSize: '24px', fill: '#fff' }).setOrigin(0.5); });
    }
    createButton(x, y, text, color, callback) {
        const btn = this.add.text(x, y, text, { fontSize: '28px', fill: '#fff', backgroundColor: '#000', padding: { x: 20, y: 10 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        btn.on('pointerover', () => btn.setColor(color));
        btn.on('pointerout', () => btn.setColor('#fff'));
        btn.on('pointerdown', () => { btn.setScale(0.95); this.time.delayedCall(100, () => btn.setScale(1)); callback(); });
        return btn;
    }
}

// ==========================================
// 🎮 ИГРОВАЯ СЦЕНА
// ==========================================
class GameScene extends Phaser.Scene {
    constructor() { super('GameScene'); }
    create(data) {
        console.log('🎮 GameScene.create() START');
        console.log('📦 Доступные текстуры:', this.textures.getTextureKeys());
        
        this.sfx = new SoundManager(this);
        const d = data || {};
        this.currentLevel = Math.min(Math.max(Number(d.level) || 1, 1), 3);
        this.score = Number(d.score) || 0;
        this.lives = 5;
        
        // 🔍 ПРОВЕРКА: загрузился ли hero?
        if (!this.textures.exists('hero')) {
            console.error('❌ ОШИБКА: текстура "hero" не найдена!');
            console.error('Проверьте:');
            console.error('1. Файл assets/hero.png существует?');
            console.error('2. Имя файла строчными буквами?');
            console.error('3. В BootScene.preload() ключ точно "hero"?');
        }
        
        const lvlConfig = {
            1: { bg: '#1b3a1b', color: 0x4a69bd, name: 'Лес' },
            2: { bg: '#3a3a5c', color: 0x7f8c8d, name: 'Горы' },
            3: { bg: '#d4e09b', color: 0xf39c12, name: 'Поля' }
        }[this.currentLevel] || { bg: '#1b3a1b', color: 0x4a69bd, name: 'Лес' };
        const bgKey = ['bg1', 'bg2', 'bg3'][this.currentLevel - 1] || 'bg1';
        if (this.textures.exists(bgKey)) {
            this.add.image(400, 225, bgKey).setDisplaySize(800, 450).setScrollFactor(0).setDepth(-10);
        }
        const bgColors = {
            1: '#1b3a1b',
            2: '#3a3a5c',
            3: '#d4e09b'
        };
        const fallbackColor = bgColors[this.currentLevel] || '#111111';

        if (this.textures.exists(bgKey)) {
            this.bgImage = this.add.image(400, 225, bgKey);
            this.bgImage.setDisplaySize(800, 450);
            this.bgImage.setScrollFactor(0);
            this.bgImage.setDepth(-10);
            this.cameras.main.setBackgroundColor(fallbackColor);
            console.log(`✅ Загружен фон: ${bgKey} (уровень ${this.currentLevel})`);
        } else {
            this.cameras.main.setBackgroundColor(fallbackColor);
            console.warn(`⚠️ ${bgKey} не найден, используется цвет: ${fallbackColor}`);
        }

        this.cameras.main.setBackgroundColor(lvlConfig.bg);
        this.cameras.main.setBounds(0, 0, 1600, 450);
        this.physics.world.setBounds(0, 0, 1600, 450);

        this.ground = this.physics.add.staticGroup();
        this.blocks = this.physics.add.staticGroup();

        const allLayouts = [
            [{x:400,y:430,w:1600,h:40},{x:250,y:300,w:180,h:20},{x:650,y:240,w:150,h:20},{x:950,y:310,w:160,h:20},{x:1200,y:250,w:120,h:20}],
            [{x:400,y:430,w:1600,h:40},{x:200,y:320,w:140,h:20},{x:450,y:250,w:100,h:20},{x:650,y:350,w:160,h:20},{x:900,y:280,w:130,h:20},{x:1150,y:220,w:110,h:20}],
            [{x:400,y:430,w:1600,h:40},{x:300,y:340,w:200,h:20},{x:700,y:260,w:180,h:20},{x:1000,y:350,w:150,h:20},{x:1300,y:240,w:140,h:20}]
        ];
        // 🛡️ Фоллбэк на 1-й уровень, если индекс невалиден
        const layouts = allLayouts[this.currentLevel - 1] || allLayouts[0];
        
        layouts.forEach(p => {
            const isGround = (p.h >= 35);
            const group = isGround ? this.ground : this.blocks;
            const key = isGround ? 'ground' : 'platform';
            
            // Создаём спрайт
            const platform = group.create(p.x, p.y, key);
            
            // Растягиваем под нужный размер
            platform.setDisplaySize(p.w, p.h);
            
            // Обновляем физическое тело (ОБЯЗАТЕЛЬНО!)
            platform.refreshBody();
            
            // Убираем tint (окрашивание), если хотите оригинальные цвета
            // platform.clearTint();
        });

        // 🦊 ГЕРОЙ (правильный спавн без клиппинга)
        if (this.textures.exists('hero')) {
            this.player = this.physics.add.sprite(100, 300, 'hero'); // ⬆️ Спавн ВЫШЕ уровня пола
            this.player.setDisplaySize(32, 48);
            this.player.body.setSize(32, 48);
            // 🔑 setOrigin НЕ ПРОПИСЫВАЕМ! Оставляем дефолт (0.5, 0.5)
        } else {
            this.player = this.add.rectangle(100, 300, 32, 48, 0x00ff88);
            this.physics.add.existing(this.player, false);
            this.player.body.setSize(32, 48);
        }
        this.player.setCollideWorldBounds(true);
        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

        this.enemies = this.physics.add.group();
        this.projectiles = this.physics.add.group({ maxSize: 15 });

        this.physics.add.collider(this.player, this.ground);
        this.physics.add.collider(this.player, this.blocks);
        this.physics.add.collider(this.enemies, this.ground);
        this.physics.add.collider(this.enemies, this.blocks);
        this.physics.add.collider(this.projectiles, this.blocks);
        this.physics.add.overlap(this.projectiles, this.enemies, this.onProjHitEnemy, null, this);
        this.physics.add.overlap(this.player, this.enemies, this.onPlayerHitEnemy, null, this);

        // 📊 HUD (чёткие отступы + защита от наложения)
        this.levelText = this.add.text(16, 16, `Уровень ${this.currentLevel}: ${lvlConfig.name}`, { 
            fontSize: '16px', fill: '#aaa' 
        }).setScrollFactor(0).setDepth(100).setPadding({ x: 4, y: 2 });
        
        this.scoreText = this.add.text(16, 46, `Очки: ${this.score}`, { 
            fontSize: '20px', fill: '#fff', fontStyle: 'bold' 
        }).setScrollFactor(0).setDepth(100).setPadding({ x: 4, y: 2 });
        
        this.livesText = this.add.text(16, 80, '❤️ '.repeat(this.lives), { 
            fontSize: '20px' 
        }).setScrollFactor(0).setDepth(100).setPadding({ x: 4, y: 2 });

        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = this.input.keyboard.addKeys('A,D,SPACE,X');
        this.keys.ESC = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        // Подсказка выхода
        this.add.text(780, 16, 'ESC → Меню', { fontSize: '14px', fill: '#888' }).setOrigin(1, 0).setScrollFactor(0).setDepth(99);
        
        this.controls = { left: false, right: false, jump: false, throw: false };
        this.facing = 1; this.canThrow = true;
        this.createMobileControls();
        this.spawnEnemies();
        // 🔑 Ключ для принудительного запуска босса (удалите после тестов)
        this.debugBossKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.B);
        
        // Явно сбрасываем флаг перед каждым запуском уровня
        this.bossTriggered = false;
        console.log(`🟢 Уровень ${this.currentLevel} запущен. Ожидание босса...`);
    }

    update() {
        if (!this.player.active || !this.player.body) return;
        const speed = this.isSlowed ? 175 : 350;
        const friction = 0.85;
        if (this.controls.left || this.cursors.left.isDown || this.keys.A.isDown) { this.player.body.setVelocityX(-speed); this.facing = -1; }
        else if (this.controls.right || this.cursors.right.isDown || this.keys.D.isDown) { this.player.body.setVelocityX(speed); this.facing = 1; }
        else this.player.body.setVelocityX(this.player.body.velocity.x * friction);

        if ((this.controls.jump || this.cursors.up.isDown || this.keys.SPACE.isDown) && this.player.body.blocked.down) {
            this.player.body.setVelocityY(-600); this.sfx.play('jump');
        }
        if ((this.controls.throw || this.keys.X.isDown) && this.canThrow) this.throwProjectile();

        // 📊 ОТЛАДКА: раскомментируйте строку ниже, чтобы видеть координату в консоли
        // if (this.player.x > 1400) console.log(`📍 Player X: ${Math.floor(this.player.x)} | Triggered: ${this.bossTriggered}`);

        // 🔑 ТЕСТ: Нажмите B, чтобы пропустить путь к правому краю
        if (Phaser.Input.Keyboard.JustDown(this.debugBossKey)) {
            console.log('🔑 DEBUG: Босс запущен принудительно клавишей B');
            this.bossTriggered = true;
            this.physics.pause();
            this.scene.start('BossScene', { level: this.currentLevel, score: this.score, lives: this.lives });
        }

        // 🚩 Стандартный триггер по координате
        if (!this.bossTriggered && this.player.x > 1480) {
            console.log(`🚀 Триггер сработал! Переход к боссу уровня ${this.currentLevel}`);
            this.bossTriggered = true;
            this.physics.pause();
            this.time.delayedCall(400, () => {
                this.scene.start('BossScene', { level: this.currentLevel, score: this.score, lives: this.lives });
            });
        }

        // 🚪 Выход в меню по ESC
        if (Phaser.Input.Keyboard.JustDown(this.keys.ESC)) {
            this.saveProgress();
            this.cameras.main.fade(300, 0, 0, 0);
            this.time.delayedCall(300, () => this.scene.start('MenuScene'));
        }
    }

    throwProjectile() {
        this.canThrow = false;
        // 🔑 Принудительно указываем глобальный ключ
        const proj = this.physics.add.sprite(0, 0, 'projectile');
        proj.setPosition(this.player.x + (this.facing * 60), this.player.y - 50);
        
        proj.body.setAllowGravity(true);
        proj.body.setCollideWorldBounds(true);
        proj.body.setBounce(1);
        proj.body.setDrag(0);
        proj.body.setAcceleration(0, 0);

        this.time.delayedCall(16, () => { if (proj.active) { proj.body.setVelocityX(this.facing*550); proj.body.setVelocityY(-120); } });
        this.projectiles.add(proj); this.time.delayedCall(2500, () => { if(proj.active) proj.destroy(); });
        this.time.delayedCall(250, () => { this.canThrow = true; });
        this.sfx.play('throw');
    }

    onProjHitEnemy(proj, enemy) {
        if(!proj.active || !enemy.active || !enemy.body || proj.hitEnemy) return;
        proj.hitEnemy = true; proj.destroy(); this.sfx.play('hit');
        enemy.setActive(false).setVisible(false); enemy.body.enable = false;
        this.score += 10; this.scoreText.setText(`Очки: ${this.score}`);
        this.time.delayedCall(2000, () => {
            if(!this.player.active) return;
            enemy.setPosition(Phaser.Math.Between(250, 1350), 200).setActive(true).setVisible(true);
            enemy.body.enable = true; enemy.body.setVelocity(Phaser.Math.Between(-40, 40), 0); enemy.body.setSize(24, 24);
            delete proj.hitEnemy;
        });
    }

    onPlayerHitEnemy(player, enemy) {
        if (!enemy.active || !player.active) return;
        const playerBottom = player.y + player.height / 2;
        const enemyTop = enemy.y - enemy.height / 2;
        const isFalling = player.body.velocity.y > 0;

        // ✅ Прыжок сверху = уничтожение врага + отскок
        if (isFalling && playerBottom < enemyTop + 15) {
            enemy.setActive(false).setVisible(false);
            enemy.body.enable = false;
            this.score += 10;
            this.scoreText.setText(`Очки: ${this.score}`);
            this.sfx.play('hit');
            player.body.setVelocityY(-450); // Отскок
            this.time.delayedCall(2000, () => {
                if (!this.player.active) return;
                enemy.setPosition(Phaser.Math.Between(250, 1350), 200).setActive(true).setVisible(true);
                enemy.body.enable = true; enemy.body.setVelocity(Phaser.Math.Between(-40, 40), 0); enemy.body.setSize(24, 24);
            });
            return;
        }

        // ❌ Обычное касание = урон
        if (this.isInvincible) return;
        this.sfx.play('hit');
        this.lives--;
        this.livesText.setText('❤️'.repeat(Math.max(0, this.lives))); // ✅ Уже работает с 5 жизнями
        if (this.lives <= 0) {
            this.physics.pause(); player.setTint(0xff0000);
            this.add.text(400, 200, 'GAME OVER\nНажмите ПРОБЕЛ', { fontSize: '32px', fill: '#ff4444', align: 'center' }).setOrigin(0.5).setScrollFactor(0);
            this.keys.SPACE.once('down', () => this.scene.restart()); return;
        }
        this.isInvincible = true; player.setAlpha(0.4);
        this.time.delayedCall(1500, () => { this.isInvincible = false; player.setAlpha(1); });
        player.body.setVelocityY(-400); player.body.setVelocityX(-this.facing * 250);
    }

    saveProgress() {
        try {
            const save = JSON.parse(localStorage.getItem('cyberFennecSave') || '{"maxLevel":1, "highScore":0}');
            save.maxLevel = Math.max(save.maxLevel, this.currentLevel || this.level);
            save.highScore = Math.max(save.highScore, this.score);
            localStorage.setItem('cyberFennecSave', JSON.stringify(save));
        } catch(e) {
            console.warn('Не удалось сохранить прогресс:', e);
        }
    }

    spawnEnemies() {
        // ✅ 1. Определяем координаты ПЕРЕД использованием
        const x = Phaser.Math.Between(300, 1300);
        const y = Phaser.Math.Between(180, 280); // Немного варьируем высоту спавна
        
        const colors = [0xff4444, 0xffaa00, 0x88ff88]; // Можно удалить, если используете только спрайты
        const enemyKeys = ['spider', 'bat', 'frog'];

        for(let i = 0; i < 5; i++) {
            // ✅ 2. Создаём спрайт, используя объявленные x и y
            const e = this.physics.add.sprite(x, y, enemyKeys[i % 3]);
                        
            // ✅ 3. Настраиваем физику (без this.physics.add.existing!)
            e.setCollideWorldBounds(true);
            e.setBounce(0.2);
            e.setDisplaySize(24, 24); // 🔑 Визуально подгоняем
            e.body.setSize(24, 24);   // Хитбокс
            e.body.setVelocityX(Phaser.Math.Between(-40, 40));
            e.body.setVelocityY(0); // Важно: сбрасываем Y, чтобы враги не падали сразу
            this.enemies.add(e);
        }
    }

    createMobileControls() {
        const btns = [{k:'left',x:60,y:400,l:'◀',c:'#00aaff'},{k:'right',x:130,y:400,l:'▶',c:'#00aaff'},{k:'throw',x:680,y:400,l:'⚡',c:'#ffcc00'},{k:'jump',x:750,y:400,l:'▲',c:'#ff6600'}];
        btns.forEach(b => {
            const bg = this.add.circle(b.x, b.y, 32, 0x222222, 0.4).setStrokeStyle(3, b.c, 0.7);
            this.add.text(b.x, b.y, b.l, { fontSize: '20px', fill: '#fff', fontStyle: 'bold' }).setOrigin(0.5).setScrollFactor(0);
            bg.setInteractive(); const s = (a) => { this.controls[b.k] = a; bg.setFillStyle(a ? b.c : 0x222222, a ? 0.7 : 0.4); };
            bg.on('pointerdown', () => s(true)); bg.on('pointerup', () => s(false)); bg.on('pointerupoutside', () => s(false));
        });
    }
}

// ==========================================
// 🐉 СЦЕНА БОССА
// ==========================================
class BossScene extends Phaser.Scene {
    constructor() { super('BossScene'); }

    create(data) {
        this.sfx = new SoundManager(this);
        const d = data || {};
        this.level = Math.min(Math.max(Number(d.level) || 1, 1), 3);
        this.score = Number(d.score) || 0;
        this.lives = 5; // 🔑 БЫЛО: 3 → СТАЛО: 5
        console.log('🐉 BossScene START | Level:', this.level, '| Lives:', this.lives);
        
        this.isInvincible = false;
        this.bossHP = 100; this.maxHP = 100; this.phase = 1;

        const bgColors = {1:'#2e4a2e', 2:'#4a4a6a', 3:'#c2d48b'}[this.level] || '#2e4a2e';
        this.cameras.main.setBackgroundColor(bgColors);
        this.cameras.main.setBounds(0, 0, 800, 450);
        // 🖼 ФОН БОССА (исправленный + проверка)
        const bossBgColors = {
            1: '#2e4a2e',  // Лес (зелёный)
            2: '#4a4a6a',  // Горы (сине-серый)
            3: '#c2d48b'   // Поля (жёлто-зелёный)
        };
        const bossBgColor = bossBgColors[this.level] || '#1a1a2e';
        const bgKey = ['bg1', 'bg2', 'bg3'][this.currentLevel - 1] || 'bg1';
        
        if (this.textures.exists(bgKey)) {
            this.add.image(400, 225, bgKey).setDisplaySize(800, 450).setScrollFactor(0).setDepth(-10);
            this.bgImage = this.add.image(400, 225, bgKey);
            this.bgImage.setDisplaySize(800, 450);
            this.bgImage.setScrollFactor(0);
            this.bgImage.setDepth(-10);
            this.bgImage.setOrigin(0.5, 0.5);
            this.bgImage.setTint(0x888888); // 🔑 Затемняем на 20%, чтобы отличался от уровня
            this.cameras.main.setBackgroundColor(bossBgColor);
            console.log(`✅ Фон босса загружен (уровень ${this.level})`);
        } else {
            this.cameras.main.setBackgroundColor(bossBgColor);
            console.warn(`⚠️ ${bgKey} не найден, цвет фона: ${bossBgColor}`);
        }

        this.platforms = this.physics.add.staticGroup();
        this.platforms.create(400, 400, '__default').setDisplaySize(700, 50).refreshBody().setTint(0x555555);

         // 🦊 ГЕРОЙ (правильный спавн без клиппинга)
        if (this.textures.exists('hero')) {
            this.player = this.physics.add.sprite(100, 300, 'hero'); // ⬆️ Спавн ВЫШЕ уровня пола
            this.player.setDisplaySize(32, 48);
            this.player.body.setSize(32, 48);
            // 🔑 setOrigin НЕ ПРОПИСЫВАЕМ! Оставляем дефолт (0.5, 0.5)
        } else {
            this.player = this.add.rectangle(100, 300, 32, 48, 0x00ff88);
            this.physics.add.existing(this.player, false);
            this.player.body.setSize(32, 48);
        }
        this.player.setCollideWorldBounds(true);
        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

        // 🐉 БОСС (с проверкой)
        this.bossGroup = this.physics.add.group({ maxTotal: 1 });
        
        const bossKey = ['boss1', 'boss2', 'boss3'][this.currentLevel - 1] || 'boss1';
        
        if (this.textures.exists(bossKey)) {
            this.boss = this.bossGroup.create(700, 300, bossKey)
                .setDisplaySize(60, 80)
                .setCollideWorldBounds(true);
                this.boss.body.setSize(60, 80);   // Хитбокс
                console.log('✅ Босс создан как спрайт');
        } else {
            // Фоллбэк на прямоугольник
            this.boss = this.bossGroup.create(700, 300, '__default')
                .setDisplaySize(60, 80)
                .setTint(0xff3333)
                .setCollideWorldBounds(true);
            console.warn('⚠️ Босс создан как прямоугольник (boss.png не найден)');
        }
        this.boss.body.setVelocityX(-40);
        this.boss.body.setSize(60, 80);

        this.hpBg = this.add.rectangle(400, 30, 400, 16, 0x333333).setOrigin(0.5).setScrollFactor(0).setDepth(100);
        this.hpBar = this.add.rectangle(400, 30, 396, 12, 0x00ff00).setOrigin(0.5).setScrollFactor(0).setDepth(101);
        this.hpText = this.add.text(400, 30, 'БОСС', {fontSize:'14px',fill:'#fff'}).setOrigin(0.5).setScrollFactor(0).setDepth(102);

        this.physics.add.collider(this.player, this.platforms);
        this.physics.add.collider(this.bossGroup, this.platforms);
        this.projectiles = this.physics.add.group({maxSize:10});
        this.enemyProjectiles = this.physics.add.group({maxSize:15});
        this.physics.add.overlap(this.projectiles, this.bossGroup, this.hitBoss, null, this);
        this.physics.add.overlap(this.player, this.enemyProjectiles, this.playerHit, null, this);

        // 📊 HUD (синхронизирован с игровым уровнем, отступ от полоски HP)
        this.scoreText = this.add.text(16, 16, `Очки: ${this.score}`, { 
            fontSize: '20px', fill: '#fff', fontStyle: 'bold' 
        }).setScrollFactor(0).setDepth(100).setPadding({ x: 4, y: 2 });
        
        this.livesText = this.add.text(16, 50, '❤️ '.repeat(this.lives), { 
            fontSize: '20px' 
        }).setScrollFactor(0).setDepth(100).setPadding({ x: 4, y: 2 });

        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = this.input.keyboard.addKeys('A,D,SPACE,X');
        this.keys.ESC = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        this.add.text(780, 16, 'ESC → Меню', { fontSize: '14px', fill: '#888' }).setOrigin(1, 0).setScrollFactor(0).setDepth(99);
        this.controls = {left:false, right:false, jump:false, throw:false};
        this.facing = 1; this.canThrow = true;
        this.createMobileControls();
        this.attackTimer = this.time.addEvent({ delay: 1500, callback: this.bossAttack, callbackScope: this, loop: true });
    }

    update() {
        if(!this.player.active || !this.player.body) return;
        const speed=350, friction=0.85;
        if(this.controls.left||this.cursors.left.isDown||this.keys.A.isDown){this.player.body.setVelocityX(-speed);this.facing=-1;}
        else if(this.controls.right||this.cursors.right.isDown||this.keys.D.isDown){this.player.body.setVelocityX(speed);this.facing=1;}
        else this.player.body.setVelocityX(this.player.body.velocity.x*friction);
        if((this.controls.jump||this.cursors.up.isDown||this.keys.SPACE.isDown)&&this.player.body.blocked.down) { this.player.body.setVelocityY(-600); this.sfx.play('jump'); }
        if((this.controls.throw||this.keys.X.isDown)&&this.canThrow) this.throwProjectile();
        if (Phaser.Input.Keyboard.JustDown(this.keys.ESC)) {
            this.saveProgress();
            this.cameras.main.fade(300, 0, 0, 0);
            this.time.delayedCall(300, () => this.scene.start('MenuScene'));
        }
    }

    saveProgress() {
        try {
            const save = JSON.parse(localStorage.getItem('cyberFennecSave') || '{"maxLevel":1, "highScore":0}');
            save.maxLevel = Math.max(save.maxLevel, this.currentLevel || this.level);
            save.highScore = Math.max(save.highScore, this.score);
            localStorage.setItem('cyberFennecSave', JSON.stringify(save));
        } catch(e) {
            console.warn('Не удалось сохранить прогресс:', e);
        }
    }

    throwProjectile() {
        this.canThrow=false;
        const proj = this.physics.add.sprite(0, 0, 'projectile');
        proj.setPosition(this.player.x + (this.facing * 60), this.player.y - 50);
        proj.body.setAllowGravity(true);
        proj.body.setCollideWorldBounds(true);
        proj.body.setBounce(1);
        proj.body.setDrag(0);
        proj.body.setAcceleration(0, 0);    
        proj.body.setImmovable(false);
        
        this.time.delayedCall(16,()=>{if(proj.active){proj.body.setVelocityX(this.facing*420);proj.body.setVelocityY(-310);}});
        this.projectiles.add(proj); this.time.delayedCall(1100,()=>{if(proj.active)proj.destroy();});
        this.time.delayedCall(250,()=>{this.canThrow=true;}); this.sfx.play('throw');
    }

    bossAttack() {
        if(!this.boss.active) return;
        if(this.level === 1) this.spiderAttack();
        else if(this.level === 2) this.golemAttack();
        else this.wizardAttack();
    }
    spiderAttack() {
        const web = this.add.rectangle(0, 0, 24, 16, 0x88ff88, 0.8);
        this.physics.add.existing(web, false);
        
        // ✅ Позиция: чуть впереди босса, чтобы избежать коллизии
        web.setPosition(this.boss.x - (30 * this.boss.body.velocity.x / Math.abs(this.boss.body.velocity.x || 1)), this.boss.y - 10);
        
        web.body.setAllowGravity(false);
        web.body.setCollideWorldBounds(false);
        web.body.setDrag(0);
        web.body.setAcceleration(0, 0);
        
        // ✅ Задаём скорость на следующий тик (фикс сброса vx)
        this.time.delayedCall(16, () => {
            if (web.active) {
                web.body.setVelocityX(-280); // Летит влево к игроку
                web.body.setVelocityY(0);
            }
        });
        
        this.enemyProjectiles.add(web);
        
        // Коллизия с игроком
        this.physics.add.overlap(this.player, web, (player) => {
            if (!web.active) return;
            web.destroy(); 
            this.sfx.play('slow'); 
            this.isSlowed = true; 
            this.player.setTint(0xaaffaa); 
            this.time.delayedCall(2000, () => { 
                this.isSlowed = false; 
                this.player.clearTint(); 
            }); 
        });
        
        // Автоудаление через 2 сек
        this.time.delayedCall(2000, () => { if (web.active) web.destroy(); });
    }
    golemAttack() {
        // Прыжок босса
        this.boss.body.setVelocityY(-200);
        
        this.time.delayedCall(300, () => {
            this.boss.body.setVelocityY(600); // Приземление
            
            // Создаём 2 волны, расходящиеся в стороны
            for (let i = 0; i < 2; i++) {
                const wave = this.add.circle(this.boss.x, this.boss.y + 20, 20, 0xffaa00, 0.6);
                this.physics.add.existing(wave, false);
                
                wave.body.setAllowGravity(false);
                wave.body.setCollideWorldBounds(false);
                wave.body.setDrag(0);
                
                // ✅ Задаём скорость на следующий тик
                this.time.delayedCall(16, () => {
                    if (wave.active) {
                        wave.body.setVelocityX(i === 0 ? -200 : 200); // Влево/вправо
                        wave.body.setVelocityY(0);
                    }
                });
                
                this.enemyProjectiles.add(wave);
                
                // Анимация расширения + исчезновения
                this.tweens.add({
                    targets: wave,
                    scale: 3,
                    alpha: 0,
                    duration: 600,
                    onComplete: () => { if (wave.active) wave.destroy(); }
                });
                
                // Урон игроку
                this.physics.add.overlap(this.player, wave, (player) => {
                    if (!this.isInvincible && wave.active) this.playerHit(player, wave);
                });
            }
        });
    }
    wizardAttack() {
        // Анимация телепортации
        this.tweens.add({
            targets: this.boss,
            alpha: 0.2,
            duration: 150,
            yoyo: true,
            repeat: 1,
            onComplete: () => {
                this.boss.setPosition(Phaser.Math.Between(100, 700), 300);
                this.boss.setAlpha(1);
                
                // Призыв 2 миньонов
                for (let i = 0; i < 2; i++) {
                    const min = this.add.circle(
                        this.boss.x + Phaser.Math.Between(-40, 40),
                        this.boss.y - 30,
                        10,
                        0x9933cc
                    );
                    this.physics.add.existing(min, false);
                    
                    min.body.setAllowGravity(true);
                    min.body.setCollideWorldBounds(true);
                    min.body.setBounce(0.3);
                    min.body.setDrag(0);
                    
                    // ✅ Задаём скорость на следующий тик
                    this.time.delayedCall(16, () => {
                        if (min.active) {
                            min.body.setVelocityX(i === 0 ? -120 : 120); // Разбегаются в стороны
                            min.body.setVelocityY(Phaser.Math.Between(-50, 50)); // Небольшой подброс
                        }
                    });
                    
                    this.enemyProjectiles.add(min);
                    
                    // Урон при касании
                    this.physics.add.overlap(this.player, min, (player) => {
                        if (!this.isInvincible && min.active) this.playerHit(player, min);
                    });
                    
                    // Автоудаление через 4 сек
                    this.time.delayedCall(4000, () => { if (min.active) min.destroy(); });
                }
            }
        });
    }

    hitBoss(proj, boss) {
        if(!proj.active || !boss.active || proj.bossHit) return;
        proj.bossHit = true; proj.destroy(); this.sfx.play('hit');
        this.bossHP -= 5; this.hpBar.setScale(Math.max(0, this.bossHP/this.maxHP), 1);
        if(this.bossHP <= 50 && this.phase === 1) { this.phase = 2; this.boss.setTint(0xffaa00); this.attackTimer.delay = 800; this.attackTimer.reset(); }
        if(this.bossHP <= 0) this.bossDeath();
    }

    playerHit(player, proj) {
        // ✅ Защита: проверяем, что player — это GameObject
        if (!player || !player.setTint || this.isInvincible || !player.active || proj?.playerHit) return;
        
        proj.playerHit = true; 
        if (proj?.active) proj.destroy(); 
        this.sfx?.play('hit');
        
        this.lives--; 
        this.livesText.setText('❤️'.repeat(Math.max(0, this.lives))); // ✅ Уже работает с 5 жизнями
        
        if (this.lives <= 0) { 
            this.physics.pause(); 
            // ✅ Безопасный вызов с проверкой
            if (player.setTint) player.setTint(0xff0000);
            this.add.text(400, 200, 'GAME OVER\nНажмите ПРОБЕЛ', {
                fontSize: '28px', fill: '#ff4444', align: 'center'
            }).setOrigin(0.5).setScrollFactor(0); 
            this.keys.SPACE.once('down', () => {this.scene.restart({ level: this.currentLevel || this.level, score: this.score, lives: 5 }); // 🔑 Сброс на 5
    });
            return; 
        }
        this.isInvincible = true; 
        if (player.setAlpha) player.setAlpha(0.4);
        this.time.delayedCall(1500, () => {
            this.isInvincible = false;
            if (player.setAlpha) player.setAlpha(1);
        });
        if (player.body) {
            player.body.setVelocityY(-400); 
            player.body.setVelocityX(-this.facing * 250);
        }
    }

    bossDeath() {
        this.sfx.play('win');
        this.boss.setTint(0x000000);
        
        const currentBossLvl = Number(this.level) || 1; // 🔑 Фиксируем текущий уровень
        const nextLvl = currentBossLvl + 1;
        const target = nextLvl <= 3 ? 'GameScene' : 'EndingScene';
        
        console.log(`🏆 Босс ${currentBossLvl} побеждён! → Следующий: ${nextLvl} | Сцена: ${target}`);

        this.tweens.add({ targets: this.boss, alpha: 0, scaleX: 0.1, scaleY: 0.1, duration: 500, onComplete: () => {
            this.score += 100;
            this.scene.start(target, { 
                level: nextLvl, 
                score: this.score, 
                lives: this.lives 
            });
        }});
    }

    createMobileControls() {
        const btns = [{k:'left',x:60,y:400,l:'◀',c:'#00aaff'},{k:'right',x:130,y:400,l:'▶',c:'#00aaff'},{k:'throw',x:680,y:400,l:'⚡',c:'#ffcc00'},{k:'jump',x:750,y:400,l:'▲',c:'#ff6600'}];
        btns.forEach(b => {
            const bg = this.add.circle(b.x, b.y, 32, 0x222222, 0.4).setStrokeStyle(3, b.c, 0.7);
            this.add.text(b.x, b.y, b.l, { fontSize: '20px', fill: '#fff', fontStyle: 'bold' }).setOrigin(0.5).setScrollFactor(0);
            bg.setInteractive(); const s = (a) => { this.controls[b.k] = a; bg.setFillStyle(a ? b.c : 0x222222, a ? 0.7 : 0.4); };
            bg.on('pointerdown', () => s(true)); bg.on('pointerup', () => s(false)); bg.on('pointerupoutside', () => s(false));
        });
    }
}

// ==========================================
// 🏆 ФИНАЛЬНАЯ СЦЕНА
// ==========================================
class EndingScene extends Phaser.Scene {
    constructor() { super('EndingScene'); }
    create(data) {
        this.cameras.main.setBackgroundColor('#000022');
        const score = data?.score ?? 0;
        const save = JSON.parse(localStorage.getItem('cyberFennecSave') || '{"maxLevel":1, "highScore":0}');
        save.maxLevel = 4;
        save.highScore = Math.max(save.highScore, score);
        localStorage.setItem('cyberFennecSave', JSON.stringify(save));

        const fox = this.add.rectangle(400, 250, 40, 50, 0xff88cc).setAlpha(0);
        this.tweens.add({targets:fox, alpha:1, scale:1.2, duration:1000, delay:500});
        this.add.text(400, 350, 'Лисичка спасена!', {fontSize:'32px',fill:'#ffcc00',fontStyle:'bold'}).setOrigin(0.5).setAlpha(0);
        this.tweens.add({targets:this.children.list.find(c=>c.text==='Лисичка спасена!'), alpha:1, duration:800, delay:1500});
        this.add.text(400, 390, `Финальный счёт: ${score} | Игра сохранена`, {fontSize:'16px',fill:'#aaa'}).setOrigin(0.5);
        this.time.delayedCall(2000, () => {
            for(let i=0;i<20;i++){
                const spark = this.add.circle(Phaser.Math.Between(200,600), Phaser.Math.Between(100,300), Phaser.Math.Between(3,6), Phaser.Utils.Array.GetRandom([0xff0000,0x00ff00,0x0000ff,0xffff00]));
                this.tweens.add({targets:spark, x:spark.x+Phaser.Math.Between(-100,100), y:spark.y+Phaser.Math.Between(50,150), alpha:0, duration:Phaser.Math.Between(1000,2000), ease:'Power2'});
            }
        });
        this.add.text(400, 430, 'В МЕНЮ', {fontSize:'24px',fill:'#fff',backgroundColor:'#333',padding:{x:15,y:8}}).setOrigin(0.5).setInteractive({useHandCursor:true}).on('pointerdown', ()=>this.scene.start('MenuScene'));
    }
}

// ==========================================
// ⚙️ КОНФИГУРАЦИЯ
// ==========================================
const config = {
    type: Phaser.AUTO, 
    width: 800, 
    height: 450,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    physics: { default: 'arcade', arcade: { gravity: { y: 1200 }, debug: false } },
    input: { activePointers: 3 },
    // 🔑 ВАЖНО: BootScene ДОЛЖНА быть первой! Она загрузит всё, затем запустит заставку.
    scene: [BootScene, IntroScene, MenuScene, GameScene, BossScene, EndingScene]
};
const game = new Phaser.Game(config);