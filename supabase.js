
const SUPABASE_URL = "https://etyruszkrrdsqadenuxp.supabase.co";

const SUPABASE_PUBLIC_KEY = "sb_publishable_lOnZ7Zy8vJKjSzsAqUIkKw_q4hnUzRR";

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
