const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { LANGUAGES } = require('../utils/languages');

const DATA_FILE = path.join(__dirname, '..', '..', '.local-data.json');

const AVATAR_COLORS = [
  '#22d3ee',
  '#818cf8',
  '#34d399',
  '#f472b6',
  '#fbbf24',
  '#a78bfa',
  '#38bdf8',
  '#fb7185',
];

const clone = (obj) => JSON.parse(JSON.stringify(obj));
const genId = () => crypto.randomBytes(12).toString('hex');

const loadDB = () => {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
      return {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        rooms: Array.isArray(parsed.rooms) ? parsed.rooms : [],
      };
    }
  } catch (err) {
    console.warn('Could not read .local-data.json, starting fresh:', err.message);
  }
  return { users: [], rooms: [] };
};

const persistDB = (db) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), 'utf-8');
};

// Simple Mongoose-like thenable query wrapper supporting .select().populate().sort().lean()
const makeQuery = (executor) => {
  let _populateHost = false;
  const query = {
    select() {
      return query;
    },
    sort() {
      return query;
    },
    lean() {
      return query;
    },
    populate(field) {
      if (field === 'host') _populateHost = true;
      return query;
    },
    then(resolve, reject) {
      try {
        resolve(executor({ populateHost: _populateHost }));
      } catch (err) {
        reject(err);
      }
    },
    catch(reject) {
      return query.then(undefined, reject);
    },
  };
  return query;
};

const wrapUser = (raw) => {
  if (!raw) return null;
  const doc = {
    ...raw,
    async comparePassword(candidate) {
      return bcrypt.compare(candidate, doc.password);
    },
    async save() {
      const db = loadDB();
      const idx = db.users.findIndex((u) => String(u._id) === String(doc._id));
      let nextPassword = doc.password;
      if (nextPassword && !String(nextPassword).startsWith('$2')) {
        const salt = await bcrypt.genSalt(10);
        nextPassword = await bcrypt.hash(String(nextPassword), salt);
        doc.password = nextPassword;
      }
      if (idx >= 0) {
        db.users[idx] = {
          ...db.users[idx],
          name: doc.name,
          avatarColor: doc.avatarColor,
          role: doc.role || db.users[idx].role || 'interviewer',
          password: nextPassword,
          updatedAt: new Date().toISOString(),
        };
        persistDB(db);
      }
      return doc;
    },
    toSafeJSON() {
      return {
        id: doc._id,
        name: doc.name,
        email: doc.email,
        role: doc.role || 'interviewer',
        avatarColor: doc.avatarColor,
        createdAt: doc.createdAt,
      };
    },
  };
  return doc;
};

const hydrateHost = (db, roomObj) => {
  if (!roomObj) return roomObj;
  const hostId = typeof roomObj.host === 'object' && roomObj.host ? roomObj.host._id : roomObj.host;
  const hostUser = db.users.find((u) => String(u._id) === String(hostId));
  if (hostUser) {
    roomObj.host = {
      _id: hostUser._id,
      name: hostUser.name,
      email: hostUser.email,
      avatarColor: hostUser.avatarColor,
    };
  }
  return roomObj;
};

const wrapRoom = (raw, { populateHost = false } = {}) => {
  if (!raw) return null;
  const dbRef = loadDB();
  const data = clone(raw);
  if (populateHost) hydrateHost(dbRef, data);

  const doc = {
    ...data,
    toObject() {
      return clone(
        Object.fromEntries(
          Object.entries(doc).filter(([k, v]) => typeof v !== 'function')
        )
      );
    },
    async save() {
      const db = loadDB();
      const idx = db.rooms.findIndex((r) => String(r._id) === String(doc._id));
      const clean = {};
      for (const [k, v] of Object.entries(doc)) {
        if (typeof v === 'function') continue;
        clean[k] = k === 'host' && v && typeof v === 'object' && v._id ? v._id : clone(v);
      }
      // Ensure new snapshots have an _id
      if (Array.isArray(clean.snapshots)) {
        clean.snapshots = clean.snapshots.map((s) => (s._id ? s : { _id: genId(), ...s }));
        doc.snapshots = clone(clean.snapshots);
      }
      clean.updatedAt = new Date().toISOString();
      if (idx >= 0) {
        db.rooms[idx] = clean;
      } else {
        db.rooms.push(clean);
      }
      persistDB(db);
      return doc;
    },
    async deleteOne() {
      const db = loadDB();
      db.rooms = db.rooms.filter((r) => String(r._id) !== String(doc._id));
      persistDB(db);
    },
  };
  return doc;
};

const LocalUser = {
  findOne(filter = {}) {
    return makeQuery(() => {
      const db = loadDB();
      const targetEmail = filter.email ? String(filter.email).toLowerCase().trim() : null;
      const found = db.users.find((u) => (targetEmail ? u.email === targetEmail : false));
      return wrapUser(found);
    });
  },
  findById(id) {
    return makeQuery(() => {
      const db = loadDB();
      const found = db.users.find((u) => String(u._id) === String(id));
      return wrapUser(found);
    });
  },
  async create({ name, email, password, avatarColor }) {
    const db = loadDB();
    const cleanEmail = String(email || '').toLowerCase().trim();
    if (db.users.some((u) => u.email === cleanEmail)) {
      const err = new Error('An account with this email already exists.');
      err.status = 409;
      throw err;
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const now = new Date().toISOString();
    const user = {
      _id: genId(),
      name: String(name || '').trim(),
      email: cleanEmail,
      password: hashedPassword,
      avatarColor: avatarColor || AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      createdAt: now,
      updatedAt: now,
    };
    db.users.push(user);
    persistDB(db);
    return wrapUser(user);
  },
};

const LocalRoom = {
  findOne(filter = {}) {
    return makeQuery(({ populateHost }) => {
      const db = loadDB();
      const found = db.rooms.find((r) => {
        if (filter.roomId) return String(r.roomId).toLowerCase() === String(filter.roomId).toLowerCase();
        if (filter._id) return String(r._id) === String(filter._id);
        return false;
      });
      return wrapRoom(found, { populateHost });
    });
  },
  find(filter = {}) {
    return makeQuery(({ populateHost }) => {
      const db = loadDB();
      let list = db.rooms.slice();
      if (Array.isArray(filter.$or)) {
        list = list.filter((r) =>
          filter.$or.some((cond) => {
            if (cond.host) return String(r.host) === String(cond.host);
            if (cond['participants.user']) {
              return (r.participants || []).some(
                (p) => String(p.user) === String(cond['participants.user'])
              );
            }
            return false;
          })
        );
      }
      list.sort(
        (a, b) =>
          new Date(b.lastActivityAt || b.createdAt || 0).getTime() -
          new Date(a.lastActivityAt || a.createdAt || 0).getTime()
      );
      return list.map((r) => wrapRoom(r, { populateHost }));
    });
  },
  async create(payload) {
    const db = loadDB();
    const now = new Date().toISOString();
    const room = {
      _id: genId(),
      roomId: payload.roomId,
      title: payload.title || 'Technical Interview Session',
      host: String(payload.host),
      participants: payload.participants || [],
      language: payload.language || 'javascript',
      code: payload.code ?? LANGUAGES.javascript.starterCode,
      stdin: payload.stdin || '',
      notes:
        payload.notes ??
        `## Problem Statement\nGiven an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.\n\n### Example\n- Input: \`nums = [2, 7, 11, 15], target = 9\`\n- Output: \`[0, 1]\`\n\n### Discussion Notes\n- Clarify edge cases (duplicates, negative numbers, empty array).\n- Target complexity: O(n) time, O(n) space.\n`,
      timer: payload.timer || {
        durationSeconds: 2700,
        remainingSeconds: 2700,
        isRunning: false,
        startedAt: null,
      },
      lastOutput: payload.lastOutput || {
        stdout: '',
        stderr: '',
        compileOutput: '',
        status: '',
        statusId: null,
        time: '',
        memory: null,
        runBy: '',
        runAt: null,
      },
      snapshots: payload.snapshots || [],
      messages: payload.messages || [],
      scorecard: payload.scorecard || {
        problemSolving: 0,
        codeQuality: 0,
        communication: 0,
        complexity: 0,
        recommendation: 'pending',
        summary: '',
        updatedBy: '',
        updatedAt: null,
      },
      lastActivityAt: payload.lastActivityAt || now,
      createdAt: now,
      updatedAt: now,
    };
    db.rooms.push(room);
    persistDB(db);
    return wrapRoom(room);
  },
  findOneAndUpdate(filter = {}, update = {}) {
    return makeQuery(() => {
      const db = loadDB();
      const idx = db.rooms.findIndex((r) =>
        filter.roomId
          ? String(r.roomId).toLowerCase() === String(filter.roomId).toLowerCase()
          : false
      );
      if (idx < 0) return null;
      const room = db.rooms[idx];

      // Handle $set or direct top-level fields
      if (update.$set && typeof update.$set === 'object') {
        Object.assign(room, clone(update.$set));
      }
      for (const [k, v] of Object.entries(update)) {
        if (k.startsWith('$')) continue;
        room[k] = clone(v);
      }

      // Handle $push (used by chat-message and executions log)
      if (update.$push) {
        for (const [pushField, pushSpec] of Object.entries(update.$push)) {
          if (!Array.isArray(room[pushField])) room[pushField] = [];
          const incoming = Array.isArray(pushSpec.$each) ? pushSpec.$each : [pushSpec];
          for (const item of incoming) {
            room[pushField].push({ _id: genId(), ...clone(item) });
          }
          if (typeof pushSpec.$slice === 'number' && pushSpec.$slice < 0) {
            room[pushField] = room[pushField].slice(pushSpec.$slice);
          }
        }
      }

      room.updatedAt = new Date().toISOString();
      db.rooms[idx] = room;
      persistDB(db);
      return wrapRoom(room);
    });
  },
};

const seedLocalAccounts = async () => {
  const accounts = [
    {
      name: 'Rageetha',
      email: process.env.DEV_USER_EMAIL || 'rageetha2006@gmail.com',
      password: process.env.DEV_USER_PASSWORD || '1234567',
    },
    {
      name: 'Interviewer Demo',
      email: 'interviewer@codepad.dev',
      password: 'Password123',
    },
  ];

  let primaryUser = null;
  for (const acc of accounts) {
    let u = await LocalUser.findOne({ email: acc.email });
    if (!u) {
      u = await LocalUser.create(acc);
      console.log(`👤 Created local dev account: ${acc.email}`);
    }
    if (!primaryUser) primaryUser = u;
  }

  // Create one starter sample room if none exist yet
  const existingRooms = await LocalRoom.find({ $or: [{ host: primaryUser._id }] });
  if (existingRooms.length === 0) {
    await LocalRoom.create({
      roomId: 'demo2026',
      title: 'Welcome Interview Room (Two Sum)',
      host: primaryUser._id,
      participants: [
        {
          user: primaryUser._id,
          name: primaryUser.name,
          email: primaryUser.email,
          avatarColor: primaryUser.avatarColor,
          joinedAt: new Date().toISOString(),
        },
      ],
      language: 'python',
      code: LANGUAGES.python.starterCode,
      lastActivityAt: new Date().toISOString(),
    });
    console.log('🚪 Created starter room: /room/demo2026');
  }
};

module.exports = { LocalUser, LocalRoom, seedLocalAccounts, DATA_FILE };
