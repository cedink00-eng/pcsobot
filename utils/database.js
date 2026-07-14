const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function filePath(name) {
  return path.join(DATA_DIR, `${name}.json`);
}

function load(name, fallback = []) {
  const fp = filePath(name);
  if (!fs.existsSync(fp)) {
    fs.writeFileSync(fp, JSON.stringify(fallback, null, 2));
    return structuredClone(fallback);
  }
  try {
    return JSON.parse(fs.readFileSync(fp, 'utf8'));
  } catch (err) {
    console.error(`Failed to parse ${fp}, resetting to fallback.`, err);
    fs.writeFileSync(fp, JSON.stringify(fallback, null, 2));
    return structuredClone(fallback);
  }
}

function save(name, data) {
  fs.writeFileSync(filePath(name), JSON.stringify(data, null, 2));
}

// Convenience helpers for common collections
const Infractions = {
  all: () => load('infractions', []),
  add: (record) => {
    const data = Infractions.all();
    data.push(record);
    save('infractions', data);
    return record;
  },
  removeById: (id) => {
    const data = Infractions.all();
    const idx = data.findIndex((i) => i.id === id);
    if (idx === -1) return null;
    const [removed] = data.splice(idx, 1);
    save('infractions', data);
    return removed;
  },
  forUser: (userId) => Infractions.all().filter((i) => i.userId === userId),
};

const Tickets = {
  all: () => load('tickets', []),
  add: (record) => {
    const data = Tickets.all();
    data.push(record);
    save('tickets', data);
    return record;
  },
  update: (channelId, patch) => {
    const data = Tickets.all();
    const idx = data.findIndex((t) => t.channelId === channelId);
    if (idx === -1) return null;
    data[idx] = { ...data[idx], ...patch };
    save('tickets', data);
    return data[idx];
  },
  getByChannel: (channelId) => Tickets.all().find((t) => t.channelId === channelId) || null,
};

const Shifts = {
  all: () => load('shifts', []),
  add: (record) => {
    const data = Shifts.all();
    data.push(record);
    save('shifts', data);
    return record;
  },
  getActiveForUser: (userId) => Shifts.all().find((s) => s.userId === userId && !s.endedAt) || null,
  endActive: (userId, endedAt) => {
    const data = Shifts.all();
    const idx = data.findIndex((s) => s.userId === userId && !s.endedAt);
    if (idx === -1) return null;
    data[idx].endedAt = endedAt;
    data[idx].durationMs = endedAt - data[idx].startedAt;
    save('shifts', data);
    return data[idx];
  },
};

const MassShifts = {
  all: () => load('massShifts', []),
  add: (record) => {
    const data = MassShifts.all();
    data.push(record);
    save('massShifts', data);
    return record;
  },
  getActive: () => MassShifts.all().find((m) => !m.endedAt) || null,
  update: (id, patch) => {
    const data = MassShifts.all();
    const idx = data.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    data[idx] = { ...data[idx], ...patch };
    save('massShifts', data);
    return data[idx];
  },
};

const Promotions = {
  all: () => load('promotions', []),
  add: (record) => {
    const data = Promotions.all();
    data.push(record);
    save('promotions', data);
    return record;
  },
};

module.exports = { load, save, Infractions, Tickets, Shifts, MassShifts, Promotions };
