import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error(
    "Supabase-Zugangsdaten fehlen. Bitte VITE_SUPABASE_URL und VITE_SUPABASE_ANON_KEY setzen."
  );
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Bildet dieselbe API nach, die bme-pulse.jsx erwartet (window.storage.get/set/delete),
// leitet "shared" Daten an Supabase weiter und "nicht geteilte" Daten an den lokalen
// Browser-Speicher (localStorage) des jeweiligen Geräts.
window.storage = {
  async get(key, shared) {
    if (!shared) {
      const value = localStorage.getItem(key);
      return value ? { key, value, shared } : null;
    }
    const { data, error } = await supabase
      .from("app_storage")
      .select("value")
      .eq("key", key)
      .maybeSingle();
    if (error) {
      console.error("Supabase get error:", error);
      return null;
    }
    if (!data) return null;
    return { key, value: data.value, shared };
  },

  async set(key, value, shared) {
    if (!shared) {
      localStorage.setItem(key, value);
      return { key, value, shared };
    }
    const { error } = await supabase
      .from("app_storage")
      .upsert({ key, value, updated_at: new Date().toISOString() });
    if (error) {
      console.error("Supabase set error:", error);
      return null;
    }
    return { key, value, shared };
  },

  async delete(key, shared) {
    if (!shared) {
      localStorage.removeItem(key);
      return { key, deleted: true, shared };
    }
    const { error } = await supabase.from("app_storage").delete().eq("key", key);
    if (error) {
      console.error("Supabase delete error:", error);
      return null;
    }
    return { key, deleted: true, shared };
  },

  async list(prefix, shared) {
    if (!shared) {
      const keys = Object.keys(localStorage).filter((k) => !prefix || k.startsWith(prefix));
      return { keys, prefix, shared };
    }
    let query = supabase.from("app_storage").select("key");
    if (prefix) query = query.like("key", `${prefix}%`);
    const { data, error } = await query;
    if (error) {
      console.error("Supabase list error:", error);
      return null;
    }
    return { keys: (data || []).map((r) => r.key), prefix, shared };
  },
};

export default supabase;
