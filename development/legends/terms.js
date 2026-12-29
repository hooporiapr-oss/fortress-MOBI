// LEGENDS terms of sale: the approved HOOPORIA terms, with only these passages about what is sold.
module.exports = s => {
  const sub = (a, b, n = 1) => { if (s.split(a).length !== n + 1) throw new Error('terms: ' + (s.split(a).length - 1) + ' ' + a); s = s.split(a).join(b); };
  const cut = (a, b, v) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('terms cut ' + a); s = s.slice(0, i) + v + s.slice(j); };
  sub('<title>HOOPORIA™ · Terms Of Sale</title>', '<title>HOOPORIA™ LEGENDS · Terms Of Sale</title>'); sub('<a class="logo" href="/">HOOPORIA<span>™</span></a>', '<a class="logo" href="/legends/">HOOPORIA<span>™</span> LEGENDS</a>');
  sub('Effective December 5, 2026 · Updated December 28, 2026', 'Effective on release'); sub('Vigente desde el 5 de diciembre de 2026 · Actualizado el 28 de diciembre de 2026', 'Vigente desde su lanzamiento');
  cut('Prepaid access to HOOPORIA™ THE COMPLETE TRILOGY', '</p>', 'The HOOPORIA™ LEGENDS pass costs US$1.99 for 90 days. It opens THE ARENA, the HOOPORIA™ LEGENDS card competition, with unlimited play until your access ends. THE GALLERY is free and needs no pass. HOOPORIA™ THE COMPLETE TRILOGY (INFINITY, PRISM and PULSE) is a separate purchase: neither one includes the other.');
  cut('El acceso prepagado a HOOPORIA™ LA TRILOGÍA COMPLETA', '</p>', 'El pase de HOOPORIA™ LEGENDS cuesta US$1.99 por 90 días. Abre LA ARENA, la competencia de cartas HOOPORIA™ LEGENDS, con juego ilimitado hasta que tu acceso termine. LA GALERÍA es gratis y no necesita pase. HOOPORIA™ LA TRILOGÍA COMPLETA (INFINITY, PRISM y PULSE) es una compra aparte: ninguna incluye la otra.');
  sub('HOOPORIA is for adults 18 and older. By buying or playing you confirm', 'THE ARENA is for adults 18 and older. By buying or playing you confirm'); sub('HOOPORIA es para adultos de 18 años o más. Al comprar', 'LA ARENA es para adultos de 18 años o más. Al comprar');
  sub('the end date is shown after purchase and in each game', 'the end date is shown after purchase and in the arena'); sub('la fecha de fin se muestra después de la compra y en cada juego', 'la fecha de fin se muestra después de la compra y en la arena');
  sub('When your access ends, the game returns to its free preview; you may', 'When your access ends, the gallery stays free; you may'); sub('Cuando tu acceso termina, el juego vuelve a su vista previa gratis; puedes', 'Cuando tu acceso termina, la galería sigue gratis; puedes');
  sub('to play the purchased games in', 'to play the purchased game in'); sub('para jugar los juegos comprados en', 'para jugar el juego comprado en'); sub('“Restore purchases”', '“Restore purchase”'); sub('“Restaurar compras”', '“Restaurar compra”');
  cut('<h2>Earlier purchases</h2>', '<h2>Refunds</h2>', ''); cut('<h2>Compras anteriores</h2>', '<h2>Reembolsos</h2>', '');
  sub('These games need no account and have no leaderboards.', 'This game needs no account and has no leaderboards.'); sub('Estos juegos no necesitan cuenta y no tienen tablas de posiciones.', 'Este juego no necesita cuenta y no tiene tablas de posiciones.');
  sub('href="privacy.html', 'href="/cinematic/privacy.html');
  if (/href=['"](?!\/|mailto:|https:)[^'"]+/.test(s)) throw new Error('relative link in terms'); return s;
};
