
const SUPABASE_URL = "https://etyruszkrrdsqadenuxp.supabase.co";

const SUPABASE_PUBLIC_KEY = "sb_publishable_lOnZ7Zy8vJKjSzsAqUIkKw_q4hnUzRR";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLIC_KEY
);

// Obtener los planes disponibles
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

    return data;
}

// Comprobar si el usuario tiene una suscripción válida
async function canPlayTikpro() {
    try {
        const { data: sessionData, error: sessionError } =
            await supabaseClient.auth.getSession();

        if (sessionError || !sessionData.session) {
            return false;
        }

        const { data, error } = await supabaseClient.rpc(
            "can_play_tikpro"
        );

        if (error) {
            console.error("ERROR COMPROBANDO SUSCRIPCIÓN:", error);
            return false;
        }

        return data === true;

    } catch (error) {
        console.error("ERROR DE ACCESO:", error);
        return false;
    }
}
