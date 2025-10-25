// Encryption Migration Script for OAuth Tokens
// This script encrypts existing OAuth tokens in the database
// Run with: deno run --allow-net --allow-env migrate-encrypt-tokens.ts

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { encryptString } from "../supabase/functions/_shared/crypto.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const ENCRYPTION_KEY = Deno.env.get("ENCRYPTION_KEY");

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("❌ Missing required environment variables:");
  console.error("   SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY required");
  Deno.exit(1);
}

if (!ENCRYPTION_KEY) {
  console.error("❌ Missing ENCRYPTION_KEY environment variable");
  console.error("   Generate one with: openssl rand -base64 32");
  Deno.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

interface Integration {
  id: string;
  user_id: string;
  integration_type: string;
  access_token: string | null;
  refresh_token: string | null;
  is_encrypted: boolean | null;
}

interface BankLink {
  id: string;
  user_id: string;
  access_token: string;
  is_encrypted: boolean | null;
}

async function migrateUserIntegrations() {
  console.log("\n🔍 Fetching unencrypted user_integrations...");
  
  const { data: integrations, error } = await supabase
    .from("user_integrations")
    .select("*")
    .or("is_encrypted.is.null,is_encrypted.eq.false")
    .not("access_token", "is", null);

  if (error) {
    console.error("❌ Error fetching integrations:", error);
    return 0;
  }

  if (!integrations || integrations.length === 0) {
    console.log("✅ No unencrypted user_integrations found");
    return 0;
  }

  console.log(`📝 Found ${integrations.length} integrations to encrypt`);
  let encrypted = 0;
  let failed = 0;

  for (const integration of integrations as Integration[]) {
    try {
      const updates: Record<string, unknown> = {
        is_encrypted: true,
        updated_at: new Date().toISOString(),
      };

      // Encrypt access_token if present
      if (integration.access_token) {
        console.log(`  🔐 Encrypting access_token for integration ${integration.id} (${integration.integration_type})`);
        updates.access_token = await encryptString(integration.access_token);
      }

      // Encrypt refresh_token if present
      if (integration.refresh_token) {
        console.log(`  🔐 Encrypting refresh_token for integration ${integration.id} (${integration.integration_type})`);
        updates.refresh_token = await encryptString(integration.refresh_token);
      }

      const { error: updateError } = await supabase
        .from("user_integrations")
        .update(updates)
        .eq("id", integration.id);

      if (updateError) {
        console.error(`  ❌ Failed to update integration ${integration.id}:`, updateError);
        failed++;
      } else {
        console.log(`  ✅ Encrypted integration ${integration.id}`);
        encrypted++;
      }
    } catch (err) {
      console.error(`  ❌ Error encrypting integration ${integration.id}:`, err);
      failed++;
    }
  }

  return encrypted;
}

async function migrateBankLinks() {
  console.log("\n🔍 Fetching unencrypted bank_links...");
  
  const { data: bankLinks, error } = await supabase
    .from("bank_links")
    .select("*")
    .or("is_encrypted.is.null,is_encrypted.eq.false")
    .not("access_token", "is", null);

  if (error) {
    console.error("❌ Error fetching bank links:", error);
    return 0;
  }

  if (!bankLinks || bankLinks.length === 0) {
    console.log("✅ No unencrypted bank_links found");
    return 0;
  }

  console.log(`📝 Found ${bankLinks.length} bank links to encrypt`);
  let encrypted = 0;
  let failed = 0;

  for (const link of bankLinks as BankLink[]) {
    try {
      console.log(`  🔐 Encrypting access_token for bank_link ${link.id}`);
      const encryptedToken = await encryptString(link.access_token);

      const { error: updateError } = await supabase
        .from("bank_links")
        .update({
          access_token: encryptedToken,
          is_encrypted: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", link.id);

      if (updateError) {
        console.error(`  ❌ Failed to update bank_link ${link.id}:`, updateError);
        failed++;
      } else {
        console.log(`  ✅ Encrypted bank_link ${link.id}`);
        encrypted++;
      }
    } catch (err) {
      console.error(`  ❌ Error encrypting bank_link ${link.id}:`, err);
      failed++;
    }
  }

  return encrypted;
}

async function verifyEncryption() {
  console.log("\n🔍 Verifying encryption status...");
  
  // Check user_integrations
  const { data: unencryptedIntegrations, error: intError } = await supabase
    .from("user_integrations")
    .select("id, integration_type, is_encrypted")
    .or("is_encrypted.is.null,is_encrypted.eq.false")
    .not("access_token", "is", null);

  if (intError) {
    console.error("❌ Error checking integrations:", intError);
  } else if (unencryptedIntegrations && unencryptedIntegrations.length > 0) {
    console.warn(`⚠️  Still ${unencryptedIntegrations.length} unencrypted user_integrations`);
  } else {
    console.log("✅ All user_integrations are encrypted");
  }

  // Check bank_links
  const { data: unencryptedBankLinks, error: bankError } = await supabase
    .from("bank_links")
    .select("id, is_encrypted")
    .or("is_encrypted.is.null,is_encrypted.eq.false")
    .not("access_token", "is", null);

  if (bankError) {
    console.error("❌ Error checking bank links:", bankError);
  } else if (unencryptedBankLinks && unencryptedBankLinks.length > 0) {
    console.warn(`⚠️  Still ${unencryptedBankLinks.length} unencrypted bank_links`);
  } else {
    console.log("✅ All bank_links are encrypted");
  }
}

// Main execution
console.log("🚀 Starting token encryption migration...");
console.log("⚙️  Using encryption key:", ENCRYPTION_KEY.substring(0, 8) + "...");

try {
  const integrationsEncrypted = await migrateUserIntegrations();
  const bankLinksEncrypted = await migrateBankLinks();
  
  await verifyEncryption();
  
  console.log("\n📊 Migration Summary:");
  console.log(`   user_integrations encrypted: ${integrationsEncrypted}`);
  console.log(`   bank_links encrypted: ${bankLinksEncrypted}`);
  console.log(`   Total tokens encrypted: ${integrationsEncrypted + bankLinksEncrypted}`);
  
  if (integrationsEncrypted + bankLinksEncrypted > 0) {
    console.log("\n✅ Migration completed successfully!");
  } else {
    console.log("\n✅ No tokens needed encryption (already encrypted or none exist)");
  }
  
  console.log("\n⚠️  IMPORTANT NEXT STEPS:");
  console.log("   1. Test OAuth flows (Gmail, Stripe) to ensure decryption works");
  console.log("   2. Update all edge functions to use encryption for new tokens");
  console.log("   3. Monitor Sentry for any decryption errors");
  console.log("   4. Back up the ENCRYPTION_KEY securely");
  
} catch (err) {
  console.error("\n❌ Migration failed:", err);
  Deno.exit(1);
}
