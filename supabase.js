
const SUPABASE_URL = "https://etyruszkrrdsqadenuxp.supabase.co";

// Pega aquí tu clave pública sb_publishable_
const SUPABASE_PUBLIC_KEY = "PEGA_TU_CLAVE_ACTUAL";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLIC_KEY
);

async function getSubscriptionPlans() {
    const { data, error } = await supabaseClient
        .from("subscription_plans")
        .select("plan_key, name, price, description, active")
        .eq("active", true)
        .order("price");

    if (error) {
        console.error("ERROR SUPABASE:", error);
        throw error;
    }

    console.log("PLANES RECIBIDOS:", data);

    return data;
}
