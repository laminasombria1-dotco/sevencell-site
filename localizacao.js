// ===== Localização do cliente: uma leitura única, só quando ele toca no botão =====
const Localizacao = (() => {
  const link = l => `https://www.google.com/maps/search/?api=1&query=${l.latitude},${l.longitude}`;

  // resolve { latitude, longitude, precisaoMetros, link } ou rejeita com Error('negada' | 'indisponivel')
  function obter(geo = navigator.geolocation) {
    return new Promise((certo, falhou) => {
      if (!geo) return falhou(new Error('indisponivel'));
      geo.getCurrentPosition(({ coords }) => {
        const l = { latitude: +coords.latitude.toFixed(6), longitude: +coords.longitude.toFixed(6), precisaoMetros: Math.round(coords.accuracy) };
        certo({ ...l, link: link(l) });
      }, e => falhou(new Error(e.code === 1 ? 'negada' : 'indisponivel')),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    });
  }
  return { obter, link };
})();
