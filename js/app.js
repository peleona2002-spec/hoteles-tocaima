/* =====================================================================
   Hoteles Tocaima — interacciones, galerías y reservas 24 h
   ===================================================================== */

'use strict';

const HOTEL_CONTACTS = {
  'Hotel Los Balcones': { whatsapp: '573113000901', display: '311 300 0901' },
  'Hotel Sael':         { whatsapp: '573113000901', display: '311 300 0901' },
  'Hotel San Diego':    { whatsapp: '573212633858', display: '321 263 3858' }
};
const DEFAULT_CONTACT = { whatsapp: '573113000901', display: '311 300 0901' };

function getHotelContact(hotelName) {
  return HOTEL_CONTACTS[hotelName] || DEFAULT_CONTACT;
}

const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

/* ---------------------------------------------------------------
   0. Catálogo real de hoteles y fotografías
      - Hotel Los Balcones: img1.jpeg a img11.jpeg
      - Hotel Sael:         img12.jpeg a img18.jpeg
      - Hotel San Diego:    img19.jpeg a img26.jpeg
---------------------------------------------------------------- */
const HOTELS = [
  {
    id: 'balcones',
    name: 'Hotel Los Balcones',
    heroCaption: 'Foto real · Piscina Hotel Los Balcones',
    anchor: '#hotel-balcones',
    photos: [
      { src: 'img10.jpeg', caption: 'Piscina principal con tobogán y sombrillas' },
      { src: 'img4.jpeg',  caption: 'Área de piscina con palmera, mesas y sillas' },
      { src: 'img2.jpeg',  caption: 'Pasillo central de dos pisos con balcones' },
      { src: 'img5.jpeg',  caption: 'Corredor de acceso y zona de parqueo interno' },
      { src: 'img6.jpeg',  caption: 'Comedor y zona social cubierta frente a la piscina' },
      { src: 'img11.jpeg', caption: 'Patio amplio bajo la sombra de árbol' },
      { src: 'img8.jpeg',  caption: 'Habitación doble con ventana en arco y ventilador' },
      { src: 'img3.jpeg',  caption: 'Habitación con dos camas e iluminación natural' },
      { src: 'img1.jpeg',  caption: 'Habitación múltiple equipada con TV y ventiladores' },
      { src: 'img9.jpeg',  caption: 'Habitación familiar con camarote y camas adicionales' },
      { src: 'img7.jpeg',  caption: 'Baño privado enchapado' }
    ]
  },
  {
    id: 'sael',
    name: 'Hotel Sael',
    heroCaption: 'Foto real · Piscina Hotel Sael',
    anchor: '#hotel-sael',
    photos: [
      { src: 'img14.jpeg', caption: 'Piscina rodeada de palmeras, asoleadoras y tobogán' },
      { src: 'img12.jpeg', caption: 'Fachada de entrada principal y recepción 24 horas' },
      { src: 'img18.jpeg', caption: 'Terraza exterior con mesas y sombrillas' },
      { src: 'img15.jpeg', caption: 'Amplio salón comedor y zona social con TV' },
      { src: 'img13.jpeg', caption: 'Salón cubierto con tres mesas de billar' },
      { src: 'img16.jpeg', caption: 'Cafetería y tienda interna de bebidas y pasabocas' },
      { src: 'img17.jpeg', caption: 'Habitación familiar con varias camas, TV y baño privado' }
    ]
  },
  {
    id: 'san-diego',
    name: 'Hotel San Diego',
    heroCaption: 'Foto real · Piscina Hotel San Diego',
    anchor: '#hotel-san-diego',
    photos: [
      { src: 'img21.jpeg', caption: 'Piscina central en patio de ladrillo con sombrillas' },
      { src: 'img22.jpeg', caption: 'Ambiente nocturno iluminado alrededor de la piscina' },
      { src: 'img23.jpeg', caption: 'Vista superior de la piscina y zona de mesas' },
      { src: 'img24.jpeg', caption: 'Balcones y corredores del segundo piso en ladrillo' },
      { src: 'img25.jpeg', caption: 'Terraza cubierta con sombrillas junto a la piscina' },
      { src: 'img19.jpeg', caption: 'Habitación doble con mesa de noche y ventilador' },
      { src: 'img20.jpeg', caption: 'Habitación múltiple con toallas, TV y baño privado' },
      { src: 'img26.jpeg', caption: 'Habitación familiar con ventilador de techo y TV' }
    ]
  }
];

const HOTEL_MAP = Object.fromEntries(HOTELS.map(h => [h.id, h]));

/* ---------------------------------------------------------------
   1. Header con sombra al hacer scroll
---------------------------------------------------------------- */
const header = $('#siteHeader');
function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 12);
}
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

/* ---------------------------------------------------------------
   2. Menú móvil
---------------------------------------------------------------- */
const navToggle = $('#navToggle');
const mobileMenu = $('#mobileMenu');
const mobileClose = $('#mobileClose');

function setMenu(open) {
  mobileMenu.classList.toggle('open', open);
  mobileMenu.setAttribute('aria-hidden', String(!open));
  navToggle.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('no-scroll', open);
}

navToggle.addEventListener('click', () => setMenu(true));
mobileClose.addEventListener('click', () => setMenu(false));
$$('a', mobileMenu).forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && mobileMenu.classList.contains('open')) setMenu(false);
});

/* ---------------------------------------------------------------
   3. Selector rápido en el Hero
---------------------------------------------------------------- */
const heroPreviewImg = $('#heroPreviewImg');
const heroPreviewCaption = $('#heroPreviewCaption');
const heroPreviewLink = $('#heroPreviewLink');
const heroTabs = $$('[data-hero-hotel]');

heroTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const hotel = HOTEL_MAP[tab.getAttribute('data-hero-hotel')];
    if (!hotel) return;
    heroTabs.forEach(btn => {
      const active = btn === tab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    const cover = hotel.photos[0];
    heroPreviewImg.src = cover.src;
    heroPreviewImg.alt = `${hotel.name}: ${cover.caption}`;
    heroPreviewCaption.textContent = hotel.heroCaption;
    heroPreviewLink.href = hotel.anchor;
  });
});

/* ---------------------------------------------------------------
   4. Visores por hotel (miniaturas + flechas)
---------------------------------------------------------------- */
const hotelPhotoIndex = {};

function syncStageOrientation(stage, img) {
  const apply = () => {
    stage.classList.toggle('is-portrait', img.naturalHeight > img.naturalWidth);
  };
  if (img.complete && img.naturalWidth > 0) {
    apply();
  } else {
    img.addEventListener('load', apply, { once: true });
  }
}

function setHotelPhoto(hotelId, index) {
  const hotel = HOTEL_MAP[hotelId];
  if (!hotel) return;
  const total = hotel.photos.length;
  const nextIndex = (index + total) % total;
  hotelPhotoIndex[hotelId] = nextIndex;

  const stage = $(`.hotel-stage[data-stage-for="${hotelId}"]`);
  const thumbsWrap = $(`.hotel-thumbs[data-thumbs-for="${hotelId}"]`);
  if (!stage || !thumbsWrap) return;

  const photo = hotel.photos[nextIndex];
  const img = $('img', stage);
  img.src = photo.src;
  img.alt = `${hotel.name} — ${photo.caption}`;
  syncStageOrientation(stage, img);

  $('.stage-caption', stage).textContent = photo.caption;
  $('.stage-count', stage).textContent = `${nextIndex + 1} / ${total}`;

  $$('.thumb-btn', thumbsWrap).forEach((btn, i) => {
    btn.classList.toggle('active', i === nextIndex);
  });
}

HOTELS.forEach(hotel => {
  hotelPhotoIndex[hotel.id] = 0;
  const stage = $(`.hotel-stage[data-stage-for="${hotel.id}"]`);
  const thumbsWrap = $(`.hotel-thumbs[data-thumbs-for="${hotel.id}"]`);
  if (!stage || !thumbsWrap) return;

  hotel.photos.forEach((photo, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `thumb-btn${idx === 0 ? ' active' : ''}`;
    btn.setAttribute('aria-label', `Ver foto ${idx + 1} de ${hotel.name}: ${photo.caption}`);

    const thumbImg = document.createElement('img');
    thumbImg.src = photo.src;
    thumbImg.alt = photo.caption;
    thumbImg.loading = 'lazy';

    btn.appendChild(thumbImg);
    btn.addEventListener('click', () => setHotelPhoto(hotel.id, idx));
    thumbsWrap.appendChild(btn);
  });

  $$('.stage-arrow', stage).forEach(arrow => {
    arrow.addEventListener('click', () => {
      const dir = Number(arrow.getAttribute('data-dir')) || 1;
      setHotelPhoto(hotel.id, hotelPhotoIndex[hotel.id] + dir);
    });
  });

  $('img', stage).addEventListener('click', () => {
    openHotelLightbox(hotel.id, hotelPhotoIndex[hotel.id]);
  });

  syncStageOrientation(stage, $('img', stage));
});

/* ---------------------------------------------------------------
   5. Galería completa con filtros por hotel y Lightbox
---------------------------------------------------------------- */
const galleryGrid = $('#galleryGrid');
const filterButtons = $$('[data-filter]');
let activeGalleryList = [];

function buildPhotoList(filterId) {
  if (filterId === 'all') {
    return HOTELS.flatMap(h => h.photos.map(p => ({ ...p, hotel: h.name })));
  }
  const hotel = HOTEL_MAP[filterId];
  return hotel ? hotel.photos.map(p => ({ ...p, hotel: hotel.name })) : [];
}

function renderGallery(filterId) {
  activeGalleryList = buildPhotoList(filterId);
  galleryGrid.innerHTML = '';

  activeGalleryList.forEach((item, idx) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'gallery-tile';
    tile.setAttribute('aria-label', `${item.hotel}: ${item.caption}`);

    const media = document.createElement('div');
    media.className = 'gallery-tile-media';
    const img = document.createElement('img');
    img.src = item.src;
    img.alt = `${item.hotel} — ${item.caption}`;
    img.loading = 'lazy';
    media.appendChild(img);

    const cap = document.createElement('div');
    cap.className = 'gallery-tile-caption';
    const hotelLabel = document.createElement('strong');
    hotelLabel.textContent = item.hotel;
    const textLabel = document.createElement('span');
    textLabel.textContent = item.caption;
    cap.append(hotelLabel, textLabel);

    tile.append(media, cap);
    tile.addEventListener('click', () => openLightboxWithList(activeGalleryList, idx));
    galleryGrid.appendChild(tile);
  });
}

filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const filterId = btn.getAttribute('data-filter');
    filterButtons.forEach(b => {
      const isSelected = b === btn;
      b.classList.toggle('active', isSelected);
      b.setAttribute('aria-selected', String(isSelected));
    });
    renderGallery(filterId);
  });
});

renderGallery('all');

const lightbox = $('#lightbox');
const lightboxImg = $('#lightboxImg');
const lightboxCaption = $('#lightboxCaption');
const lightboxHotel = $('#lightboxHotel');
const lightboxCounter = $('#lightboxCounter');
let lightboxPhotos = [];
let currentPhoto = 0;
let lastFocused = null;

function showPhoto(index) {
  if (!lightboxPhotos.length) return;
  currentPhoto = (index + lightboxPhotos.length) % lightboxPhotos.length;
  const photo = lightboxPhotos[currentPhoto];
  lightboxImg.src = photo.src;
  lightboxImg.alt = `${photo.hotel} — ${photo.caption}`;
  lightboxCaption.textContent = photo.caption;
  lightboxHotel.textContent = photo.hotel;
  lightboxCounter.textContent = `${currentPhoto + 1} / ${lightboxPhotos.length}`;
}

function openLightboxWithList(list, startIndex = 0) {
  lightboxPhotos = list;
  lastFocused = document.activeElement;
  showPhoto(startIndex);
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  $('#lightboxClose').focus();
}

function openHotelLightbox(hotelId, startIndex = 0) {
  openLightboxWithList(buildPhotoList(hotelId), startIndex);
}

function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
  if (lastFocused) lastFocused.focus();
}

$$('[data-gallery]').forEach(btn => {
  btn.addEventListener('click', () => {
    const hotelId = btn.getAttribute('data-gallery');
    openHotelLightbox(hotelId, hotelPhotoIndex[hotelId] || 0);
  });
});

$('#lightboxClose').addEventListener('click', closeLightbox);
$('#lightboxPrev').addEventListener('click', () => showPhoto(currentPhoto - 1));
$('#lightboxNext').addEventListener('click', () => showPhoto(currentPhoto + 1));

lightbox.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') showPhoto(currentPhoto - 1);
  if (e.key === 'ArrowRight') showPhoto(currentPhoto + 1);
});

/* ---------------------------------------------------------------
   6. Fechas: mínimos y cálculo de noches
---------------------------------------------------------------- */
const quickHotel = $('#quickHotel');
const quickCheckin = $('#quickCheckin');
const quickCheckout = $('#quickCheckout');
const quickGuests = $('#quickGuests');

const bookHotel = $('#bookHotel');
const bookGuests = $('#bookGuests');
const bookCheckin = $('#bookCheckin');
const bookCheckout = $('#bookCheckout');
const bookName = $('#bookName');
const bookPhone = $('#bookPhone');
const bookNotes = $('#bookNotes');
const bookingSummary = $('#bookingSummary');
const bookingError = $('#bookingError');
const bookingForm = $('#bookingForm');

const dateFmt = new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });

function toISODate(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function parseDate(value) {
  if (!value) return null;
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function nightsBetween(from, to) {
  if (!from || !to) return 0;
  const diff = parseDate(to) - parseDate(from);
  return Math.round(diff / 86400000);
}

const today = new Date();
const tomorrow = new Date(Date.now() + 86400000);
const minIn = toISODate(today);
const minOut = toISODate(tomorrow);

[quickCheckin, bookCheckin].forEach(input => { input.min = minIn; });
[quickCheckout, bookCheckout].forEach(input => { input.min = minOut; });

function syncCheckout(checkin, checkout) {
  if (!checkin.value) return;
  const next = parseDate(checkin.value);
  next.setDate(next.getDate() + 1);
  checkout.min = toISODate(next);
  if (!checkout.value || parseDate(checkout.value) <= parseDate(checkin.value)) {
    checkout.value = toISODate(next);
  }
}

quickCheckin.addEventListener('change', () => syncCheckout(quickCheckin, quickCheckout));
bookCheckin.addEventListener('change', () => {
  syncCheckout(bookCheckin, bookCheckout);
  updateSummary();
});

[bookHotel, bookGuests, bookCheckout].forEach(el => el.addEventListener('change', updateSummary));

function updateSummary() {
  const nights = nightsBetween(bookCheckin.value, bookCheckout.value);
  const guests = bookGuests.options[bookGuests.selectedIndex].textContent;
  const contact = getHotelContact(bookHotel.value);
  if (!bookCheckin.value || !bookCheckout.value || nights <= 0) {
    bookingSummary.textContent = `Línea directa 24 h (${bookHotel.value}): ${contact.display} · Selecciona tus fechas`;
    return;
  }
  const from = dateFmt.format(parseDate(bookCheckin.value));
  const to = dateFmt.format(parseDate(bookCheckout.value));
  bookingSummary.textContent =
    `${bookHotel.value} · ${nights} ${nights === 1 ? 'noche' : 'noches'} · ${guests} · ${from} al ${to} · WhatsApp: ${contact.display}`;
}
updateSummary();

/* ---------------------------------------------------------------
   7. Botones "Reservar / Cotizar" de cada hotel
---------------------------------------------------------------- */
$$('[data-hotel]').forEach(el => {
  el.addEventListener('click', () => {
    const hotel = el.getAttribute('data-hotel');
    if ([...bookHotel.options].some(opt => opt.value === hotel)) {
      bookHotel.value = hotel;
    }
    if (quickHotel && [...quickHotel.options].some(opt => opt.value === hotel)) {
      quickHotel.value = hotel;
    }
    updateSummary();
    setTimeout(() => bookName.focus({ preventScroll: true }), 550);
  });
});

/* ---------------------------------------------------------------
   8. Consulta rápida del hero → formulario
---------------------------------------------------------------- */
$('#quickBooking').addEventListener('submit', e => {
  e.preventDefault();
  bookHotel.value = quickHotel.value;
  bookCheckin.value = quickCheckin.value;
  syncCheckout(bookCheckin, bookCheckout);
  if (quickCheckout.value) bookCheckout.value = quickCheckout.value;
  bookGuests.value = quickGuests.value;
  updateSummary();
  bookingError.textContent = '';
  $('#reservas').scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => bookName.focus({ preventScroll: true }), 650);
});

/* ---------------------------------------------------------------
   9. Envío de la reserva por WhatsApp
---------------------------------------------------------------- */
bookingForm.addEventListener('submit', e => {
  e.preventDefault();
  bookingError.textContent = '';

  if (!bookName.value.trim()) {
    bookingError.textContent = 'Escribe tu nombre para continuar.';
    bookName.focus();
    return;
  }
  if (!bookPhone.value.trim()) {
    bookingError.textContent = 'Necesitamos un celular o WhatsApp de contacto.';
    bookPhone.focus();
    return;
  }
  if (!bookCheckin.value || !bookCheckout.value) {
    bookingError.textContent = 'Selecciona la fecha de llegada y de salida.';
    return;
  }

  const nights = nightsBetween(bookCheckin.value, bookCheckout.value);
  if (nights <= 0) {
    bookingError.textContent = 'La fecha de salida debe ser posterior a la llegada.';
    return;
  }

  const guests = bookGuests.options[bookGuests.selectedIndex].textContent;
  const lines = [
    `Hola, quisiera consultar disponibilidad en *${bookHotel.value}*.`,
    '',
    `*Nombre:* ${bookName.value.trim()}`,
    `*Llegada:* ${dateFmt.format(parseDate(bookCheckin.value))}`,
    `*Salida:* ${dateFmt.format(parseDate(bookCheckout.value))}`,
    `*Noches:* ${nights}`,
    `*Personas:* ${guests}`,
    `*Teléfono:* ${bookPhone.value.trim()}`
  ];

  const notes = bookNotes.value.trim();
  if (notes) lines.push(`*Nota:* ${notes}`);

  const contact = getHotelContact(bookHotel.value);
  const url = `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
  const popup = window.open(url, '_blank', 'noopener');

  bookingSummary.textContent = `Listo, ${bookName.value.trim().split(' ')[0]}. Abriendo WhatsApp (${contact.display})…`;
  if (!popup) window.location.href = url;
});

/* ---------------------------------------------------------------
   10. Año del footer
---------------------------------------------------------------- */
$('#year').textContent = new Date().getFullYear();
