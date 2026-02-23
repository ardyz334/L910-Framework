const fs = require('fs');
const path = require('path');
const Framework = require('./framework/Framework');

const app = new Framework();

const soldiersFile = path.join(__dirname, 'data', 'soldiers.json');
const weaponsFile = path.join(__dirname, 'data', 'weapons.json');

function readJSON(filePath) {
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data);
    } catch (e) {
        return null;
    }
}

function writeJSON(filePath, data) {
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 4), 'utf8');
        return true;
    } catch (e) {
        return false;
    }
}

function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

function generateRandomData(type) {
    const names = ['Иван', 'Пётр', 'Александр', 'Михаил', 'Дмитрий', 'Сергей', 'Андрей', 'Николай'];
    const surnames = ['Иванов', 'Петров', 'Сидоров', 'Кузнецов', 'Смирнов', 'Васильев', 'Алексеев', 'Николаев'];
    const ranks = ['рядовой', 'ефрейтор', 'младший сержант', 'сержант', 'старший сержант', 'прапорщик', 'лейтенант'];
    const units = ['Мотострелковая часть №1234', 'Танковая часть №5678', 'Артиллерийская часть №9012'];
    const equipment = ['автомат АК-74', 'пистолет Макарова', 'бронежилет', 'шлем', 'танк Т-72'];
    
    const weaponNames = ['Автомат АК-74', 'Пистолет Макарова', 'Пулемёт ПКМ', 'Снайперская винтовка СВД', 'Танк Т-72'];
    const weaponTypes = ['огнестрельное', 'бронетехника', 'артиллерия'];
    const weaponCalibers = ['5.45x39 мм', '7.62x54 мм', '125 мм', '122 мм'];
    const weaponManufacturers = ['Ижевский машиностроительный завод', 'Уралвагонзавод', 'Завод №9'];
    
    if (type === 'soldier') {
        const name = `${names[Math.floor(Math.random() * names.length)]} ${surnames[Math.floor(Math.random() * surnames.length)]}`;
        return {
            id: generateUUID(),
            name: name,
            age: Math.floor(Math.random() * 15) + 18,
            isActive: Math.random() > 0.3,
            rank: ranks[Math.floor(Math.random() * ranks.length)],
            unit: units[Math.floor(Math.random() * units.length)],
            equipment: [equipment[Math.floor(Math.random() * equipment.length)]],
            enlistmentDate: new Date(2015 + Math.floor(Math.random() * 10), Math.floor(Math.random() * 12), 1).toISOString()
        };
    } else if (type === 'weapon') {
        return {
            id: generateUUID(),
            name: weaponNames[Math.floor(Math.random() * weaponNames.length)],
            type: weaponTypes[Math.floor(Math.random() * weaponTypes.length)],
            caliber: weaponCalibers[Math.floor(Math.random() * weaponCalibers.length)],
            isAutomatic: Math.random() > 0.5,
            magazineCapacity: Math.floor(Math.random() * 30) + 1,
            manufacturer: weaponManufacturers[Math.floor(Math.random() * weaponManufacturers.length)],
            yearIntroduced: 1960 + Math.floor(Math.random() * 60),
            ammunition: [weaponCalibers[Math.floor(Math.random() * weaponCalibers.length)]],
            serviceDate: new Date(1960 + Math.floor(Math.random() * 60), 1, 1).toISOString()
        };
    }
}

// Middleware логирования
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.pathname}`);
    next();
});

// ========== SOLDIERS ==========

app.get('/soldiers', (req, res) => {
    const data = readJSON(soldiersFile);
    if (!data) return res.status(500).send({ error: 'Ошибка чтения данных' });
    res.json(data);
});

app.get('/soldiers/:id', (req, res) => {
    const data = readJSON(soldiersFile);
    if (!data) return res.status(500).send({ error: 'Ошибка чтения данных' });
    const soldier = data.soldiers.find(s => s.id === req.params.id);
    if (!soldier) return res.status(404).send({ error: 'Солдат не найден' });
    res.json(soldier);
});

app.post('/soldiers', (req, res) => {
    const data = readJSON(soldiersFile);
    if (!data) return res.status(500).send({ error: 'Ошибка чтения данных' });
    
    let newSoldier;
    if (Object.keys(req.body).length === 0) {
        newSoldier = generateRandomData('soldier');
    } else {
        newSoldier = { id: generateUUID(), ...req.body };
    }
    
    data.soldiers.push(newSoldier);
    if (!writeJSON(soldiersFile, data)) return res.status(500).send({ error: 'Ошибка записи' });
    
    res.status(201).json(newSoldier);
});

app.put('/soldiers/:id', (req, res) => {
    const data = readJSON(soldiersFile);
    if (!data) return res.status(500).send({ error: 'Ошибка чтения данных' });
    
    const index = data.soldiers.findIndex(s => s.id === req.params.id);
    if (index === -1) return res.status(404).send({ error: 'Солдат не найден' });
    
    if (Object.keys(req.body).length === 0) {
        data.soldiers[index] = { ...data.soldiers[index], ...generateRandomData('soldier') };
    } else {
        data.soldiers[index] = { ...data.soldiers[index], ...req.body };
    }
    
    if (!writeJSON(soldiersFile, data)) return res.status(500).send({ error: 'Ошибка записи' });
    
    res.json(data.soldiers[index]);
});

app.patch('/soldiers/:id', (req, res) => {
    const data = readJSON(soldiersFile);
    if (!data) return res.status(500).send({ error: 'Ошибка чтения данных' });
    
    const index = data.soldiers.findIndex(s => s.id === req.params.id);
    if (index === -1) return res.status(404).send({ error: 'Солдат не найден' });
    
    if (Object.keys(req.body).length === 0) {
        const randomField = generateRandomData('soldier');
        const randomKey = Object.keys(randomField)[Math.floor(Math.random() * Object.keys(randomField).length)];
        data.soldiers[index][randomKey] = randomField[randomKey];
    } else {
        data.soldiers[index] = { ...data.soldiers[index], ...req.body };
    }
    
    if (!writeJSON(soldiersFile, data)) return res.status(500).send({ error: 'Ошибка записи' });
    
    res.json(data.soldiers[index]);
});

app.delete('/soldiers/:id', (req, res) => {
    const data = readJSON(soldiersFile);
    if (!data) return res.status(500).send({ error: 'Ошибка чтения данных' });
    
    const index = data.soldiers.findIndex(s => s.id === req.params.id);
    if (index === -1) return res.status(404).send({ error: 'Солдат не найден' });
    
    const deleted = data.soldiers.splice(index, 1)[0];
    if (!writeJSON(soldiersFile, data)) return res.status(500).send({ error: 'Ошибка записи' });
    
    res.json({ message: 'Солдат удалён', deleted });
});

// ========== WEAPONS ==========

app.get('/weapons', (req, res) => {
    const data = readJSON(weaponsFile);
    if (!data) return res.status(500).send({ error: 'Ошибка чтения данных' });
    res.json(data);
});

app.get('/weapons/:id', (req, res) => {
    const data = readJSON(weaponsFile);
    if (!data) return res.status(500).send({ error: 'Ошибка чтения данных' });
    const weapon = data.weapons.find(w => w.id === req.params.id);
    if (!weapon) return res.status(404).send({ error: 'Оружие не найдено' });
    res.json(weapon);
});

app.post('/weapons', (req, res) => {
    const data = readJSON(weaponsFile);
    if (!data) return res.status(500).send({ error: 'Ошибка чтения данных' });
    
    let newWeapon;
    if (Object.keys(req.body).length === 0) {
        newWeapon = generateRandomData('weapon');
    } else {
        newWeapon = { id: generateUUID(), ...req.body };
    }
    
    data.weapons.push(newWeapon);
    if (!writeJSON(weaponsFile, data)) return res.status(500).send({ error: 'Ошибка записи' });
    
    res.status(201).json(newWeapon);
});

app.put('/weapons/:id', (req, res) => {
    const data = readJSON(weaponsFile);
    if (!data) return res.status(500).send({ error: 'Ошибка чтения данных' });
    
    const index = data.weapons.findIndex(w => w.id === req.params.id);
    if (index === -1) return res.status(404).send({ error: 'Оружие не найдено' });
    
    if (Object.keys(req.body).length === 0) {
        data.weapons[index] = { ...data.weapons[index], ...generateRandomData('weapon') };
    } else {
        data.weapons[index] = { ...data.weapons[index], ...req.body };
    }
    
    if (!writeJSON(weaponsFile, data)) return res.status(500).send({ error: 'Ошибка записи' });
    
    res.json(data.weapons[index]);
});

app.patch('/weapons/:id', (req, res) => {
    const data = readJSON(weaponsFile);
    if (!data) return res.status(500).send({ error: 'Ошибка чтения данных' });
    
    const index = data.weapons.findIndex(w => w.id === req.params.id);
    if (index === -1) return res.status(404).send({ error: 'Оружие не найдено' });
    
    if (Object.keys(req.body).length === 0) {
        const randomField = generateRandomData('weapon');
        const randomKey = Object.keys(randomField)[Math.floor(Math.random() * Object.keys(randomField).length)];
        data.weapons[index][randomKey] = randomField[randomKey];
    } else {
        data.weapons[index] = { ...data.weapons[index], ...req.body };
    }
    
    if (!writeJSON(weaponsFile, data)) return res.status(500).send({ error: 'Ошибка записи' });
    
    res.json(data.weapons[index]);
});

app.delete('/weapons/:id', (req, res) => {
    const data = readJSON(weaponsFile);
    if (!data) return res.status(500).send({ error: 'Ошибка чтения данных' });
    
    const index = data.weapons.findIndex(w => w.id === req.params.id);
    if (index === -1) return res.status(404).send({ error: 'Оружие не найдено' });
    
    const deleted = data.weapons.splice(index, 1)[0];
    if (!writeJSON(weaponsFile, data)) return res.status(500).send({ error: 'Ошибка записи' });
    
    res.json({ message: 'Оружие удалено', deleted });
});

module.exports = app;