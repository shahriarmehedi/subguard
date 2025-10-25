#!/usr/bin/env node
/*
  Rotate encryption keys for stored tokens.
  Usage: OLD_KEY_BASE64=... NEW_KEY_BASE64=... node scripts/rotate-encryption-keys.js

  Requires:
    SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
    OLD_KEY_BASE64, NEW_KEY_BASE64
    Optionally: --dry-run to print what would change
*/
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { createClient } = require('@supabase/supabase-js');

const argv = process.argv.slice(2);
const dryRun = argv.includes('--dry-run');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const OLD_KEY_BASE64 = process.env.OLD_KEY_BASE64;
const NEW_KEY_BASE64 = process.env.NEW_KEY_BASE64;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be provided');
    process.exit(1);
}
if (!OLD_KEY_BASE64 || !NEW_KEY_BASE64) {
    console.error('Provide OLD_KEY_BASE64 and NEW_KEY_BASE64');
    process.exit(1);
}

function base64ToUint8Array(b64) {
    return Uint8Array.from(Buffer.from(b64, 'base64'));
}

async function importKey(base64) {
    const raw = base64ToUint8Array(base64);
    return await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

async function decryptWithKey(key, payload) {
    const [ivB64, ctB64] = payload.split(':');
    const iv = base64ToUint8Array(ivB64);
    const ct = base64ToUint8Array(ctB64);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
    return new TextDecoder().decode(new Uint8Array(plain));
}

async function encryptWithKey(key, plaintext) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = new TextEncoder().encode(plaintext);
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data));
    return `${Buffer.from(iv).toString('base64')}:${Buffer.from(ct).toString('base64')}`;
}

async function main() {
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

    const oldKey = await importKey(OLD_KEY_BASE64);
    const newKey = await importKey(NEW_KEY_BASE64);

    // Example: update user_integrations where integration_type = 'gmail'
    const { data, error } = await supabase
        .from('user_integrations')
        .select('id, access_token, refresh_token, integration_type')
        .eq('integration_type', 'gmail');

    if (error) {
        console.error('Failed to fetch integrations:', error);
        process.exit(1);
    }

    console.log(`Found ${data.length} gmail integrations`);

    for (const row of data) {
        try {
            const decryptedRefresh = await decryptWithKey(oldKey, row.refresh_token);
            const decryptedAccess = row.access_token ? await decryptWithKey(oldKey, row.access_token) : null;

            const newRefresh = await encryptWithKey(newKey, decryptedRefresh);
            const newAccess = decryptedAccess ? await encryptWithKey(newKey, decryptedAccess) : null;

            if (dryRun) {
                console.log(`[dry-run] Would update id=${row.id}`);
                continue;
            }

            const { error: upErr } = await supabase
                .from('user_integrations')
                .update({ access_token: newAccess, refresh_token: newRefresh })
                .eq('id', row.id);

            if (upErr) console.error('Update failed for', row.id, upErr);
            else console.log('Rotated keys for', row.id);

        } catch (err) {
            console.error('Failed for row', row.id, err);
        }
    }
}

main().then(() => console.log('Done')).catch(err => { console.error(err); process.exit(1); });
