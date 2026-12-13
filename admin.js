function showSection(section) {
  const workspace = document.getElementById("workspace");

  const sections = {
    games: `
      <h2>🎮 Gestión de juegos</h2>
      <p>Aquí podrás administrar los juegos de TIK-PRO.</p>
      <p>Próximamente: nombres, descripciones, imágenes y disponibilidad.</p>
    `,
    users: `
      <h2>👥 Gestión de usuarios</h2>
      <p>Aquí podrás consultar las cuentas de los usuarios.</p>
      <p>La gestión real de cuentas necesitará una base de datos.</p>
    `,
    plans: `
      <h2>💎 Suscripciones</h2>
      <p>PRO: 10,99 € / mes</p>
      <p>PREMIUM: 14,99 € / mes</p>
      <p>Próximamente podrás editar los planes.</p>
    `,
    news: `
      <h2>📰 Noticias</h2>
      <p>Aquí podrás preparar las novedades de TIK-PRO.</p>
    `,
    activity: `
      <h2>📅 Actividad y horarios</h2>
      <p>Aquí podrás configurar los días y horarios de actividad.</p>
    `,
    images: `
      <h2>🖼️ Imágenes</h2>
      <p>Aquí podrás organizar las imágenes de los juegos.</p>
    `
  };

  if (sections[section]) {
    workspace.innerHTML = sections[section];
  }
}
