
const SUPABASE_URL = "https://etyruszkrrdsqadenuxp.supabase.co";

const SUPABASE_PUBLIC_KEY = "sb_publishable_lOnZ7Zy8vJKjSzsAqUIkKw_q4hnUzRR";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLIC_KEY
);

async function getSubscriptionPlans() {
    const { data, error } = await supabaseClient
        .from("planes de suscripción")
        .select("*")
        .eq("activo", true)
        .order("precio");

    if (error) {
        console.error("Error cargando los planes:", error);
        throw error;
    }

    return data.map(plan => ({
        plan_key: plan.plan_key,
        name: plan.nombre,
        price: plan.precio,
        description: plan.descripcion,
        active: plan.activo
    }));
}
