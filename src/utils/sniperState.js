const fetch = require('node-fetch');

// Firebase REST API — no SDK needed
const PROJECT_ID = process.env.FIREBASE_PROJECT_ID;
const API_KEY    = process.env.FIREBASE_API_KEY;
const DOC_URL    = () => `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/selfbot/sniper_state?key=${API_KEY}`;

const DEFAULTS = { nitro: true, giveaway: true, slotbot: true, invite: false };

// Firestore REST returns fields in { fieldName: { booleanValue: true } } format
function parseDoc(json) {
    if (!json.fields) return null;
    const out = {};
    for (const [k, v] of Object.entries(json.fields)) {
        if ('booleanValue' in v) out[k] = v.booleanValue;
    }
    return out;
}

function buildDoc(state) {
    const fields = {};
    for (const [k, v] of Object.entries(state)) {
        fields[k] = { booleanValue: v };
    }
    return { fields };
}

async function loadFromFirebase() {
    try {
        const res = await fetch(DOC_URL());
        if (res.status === 404) {
            // First run — save defaults
            await saveToFirebase(DEFAULTS);
            return { ...DEFAULTS };
        }
        const json = await res.json();
        const data = parseDoc(json);
        return data ? { ...DEFAULTS, ...data } : { ...DEFAULTS };
    } catch (e) {
        console.error('[sniperState] Firebase load failed, using defaults:', e.message);
        return { ...DEFAULTS };
    }
}

async function saveToFirebase(state) {
    try {
        // PATCH updates only specified fields
        const url = DOC_URL() + '&' + Object.keys(state).map(k => `updateMask.fieldPaths=${k}`).join('&');
        await fetch(url, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(buildDoc(state)),
        });
    } catch (e) {
        console.error('[sniperState] Firebase save failed:', e.message);
    }
}

async function init(client) {
    if (!client.sniperState) {
        client.sniperState = await loadFromFirebase();
        console.log('[snipers] Loaded from Firebase:', JSON.stringify(client.sniperState));
    }
}

async function toggle(client, key, value) {
    if (!client.sniperState) await init(client);
    client.sniperState[key] = value;
    await saveToFirebase(client.sniperState);
}

function get(client, key) {
    return client.sniperState?.[key] ?? DEFAULTS[key];
}

module.exports = { init, toggle, get };
