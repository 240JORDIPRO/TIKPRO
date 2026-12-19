
const SUPABASE_URL = "https://etyruszkrrdsqadenuxp.supabase.co";
const SUPABASE_PUBLIC_KEY = "sb_publishable_lOnZ7Zy8vJKjSzsAqUIkKw_q4hnUzRR";

window.supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLIC_KEY
);

// Obtener los planes disponibles
window.getSubscriptionPlans = async function () {
    const { data, error } = await window.supabaseClient
        .from("subscription_plans")
        .select("plan_key, name, price, description, active")
        .eq("active", true)
        .order("price");

    if (error) throw error;
    return data;
};

// Comprobar si el usuario tiene acceso
window.canPlayTikpro = async function () {
    const { data: sessionData, error: sessionError } =
        await window.supabaseClient.auth.getSession();

    if (sessionError || !sessionData.session) return false;

    const { data, error } = await window.supabaseClient.rpc(
        "can_play_tikpro"
    );

    if (error) {
        console.error("ERROR DE SUSCRIPCIÓN:", error);
        return false;
    }

    return data === true;
};
