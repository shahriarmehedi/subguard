// Apply encryption column migration to Supabase database
// Run with: deno run --allow-net --allow-env apply-encryption-column.ts

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("❌ Missing required environment variables");
  Deno.exit(1);
}

const SQL_MIGRATION = `
-- Add is_encrypted column to user_integrations
ALTER TABLE user_integrations 
ADD COLUMN IF NOT EXISTS is_encrypted BOOLEAN DEFAULT false;

-- Update existing rows to mark them as unencrypted
UPDATE user_integrations SET is_encrypted = false WHERE is_encrypted IS NULL;
`;

console.log("🔧 Applying encryption column migration...\n");

try {
  // Use Supabase REST API to execute SQL
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": SUPABASE_SERVICE_ROLE_KEY,
      "Authorization": `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`
    },
    body: JSON.stringify({ query: SQL_MIGRATION })
  });

  if (response.ok) {
    console.log("✅ Migration applied successfully!");
    console.log("📊 Added 'is_encrypted' column to user_integrations table");
    console.log("\n✨ Next step: Run the token encryption migration again:");
    console.log("   deno run --allow-net --allow-env migrate-encrypt-tokens.ts");
  } else {
    const errorText = await response.text();
    console.error("❌ Failed to apply migration:", errorText);
    console.log("\n💡 Alternative: Apply via Supabase Dashboard SQL Editor");
    console.log(`   URL: ${SUPABASE_URL.replace('https://', 'https://supabase.com/dashboard/project/')}/editor`);
    Deno.exit(1);
  }
} catch (error) {
  console.error("❌ Error:", error.message);
  console.log("\n💡 Please apply this SQL manually in Supabase Dashboard:");
  console.log(SQL_MIGRATION);
  Deno.exit(1);
}
