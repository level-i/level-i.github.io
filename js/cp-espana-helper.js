/**
 * Level.immo · Cobertura Automática de Códigos Postales para Toda España
 * Capa 1: Consulta local instantánea (94 CPs con barrios y Advisor presencial)
 * Capa 2: Fallback automático a API oficial de CPs de España (Zippopotam.us) para los ~11.000 CPs restantes
 */
window.LevelCP = (function () {
  const cache = {};

  async function resolverCP(cp, diccionarioLocal) {
    const limpio = String(cp || "").replace(/\D/g, "").slice(0, 5);
    if (limpio.length !== 5) return null;

    // 1. Comprobar si está en tus zonas presenciales con barrios
    if (diccionarioLocal && diccionarioLocal[limpio]) {
      return {
        cp: limpio,
        municipio: diccionarioLocal[limpio].municipio,
        provincia: diccionarioLocal[limpio].provincia || "",
        barrios: diccionarioLocal[limpio].barrios || [],
        presencial: true
      };
    }

    // 2. Comprobar caché en memoria
    if (cache[limpio]) return cache[limpio];

    // 3. Consulta automática para cualquier CP de España
    try {
      const res = await fetch(`https://api.zippopotam.us/es/${limpio}`);
      if (!res.ok) return null;
      const data = await res.json();
      const place = data.places && data.places[0];
      if (!place) return null;

      const resultado = {
        cp: limpio,
        municipio: place["place name"] || "",
        provincia: place["state"] || "",
        barrios: [],
        presencial: false
      };
      cache[limpio] = resultado;
      return resultado;
    } catch (_) {
      return null;
    }
  }

  return { resolverCP };
})();
