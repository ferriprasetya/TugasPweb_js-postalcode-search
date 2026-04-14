# Pencarian Kode Pos Indonesia

## Deskripsi
Tugas mata kuliah **Pemrograman Web - Latihan JavaScript**. Aplikasi web interaktif untuk mencari kode pos Indonesia berdasarkan hierarki wilayah.

## Fitur Utama
- **Pencarian Hierarki Wilayah**: Pilih Provinsi → Kabupaten/Kota → Kecamatan secara berurutan
- **Dropdown Searchable**: Input pencarian dinamis untuk mempercepat pemilihan
- **Tampilan Kode Pos**: Hasil ditampilkan dalam bentuk kartu (card) per kelurahan

## Teknologi
- **HTML5**: Struktur markup
- **CSS3**: Styling dark theme, glass morphism, dan efek glow
- **JavaScript Vanilla**: Logika interaktif dan normalisasi teks (diacritics handling)
- **Firebase Realtime Database**: API data kode pos Indonesia


## Struktur File
```
├── index.html      # Markup HTML
├── style.css       # Styling
├── script.js       # Logika aplikasi & API integration
└── README.md       # Dokumentasi (file ini)
```


## API Data
Data bersumber dari Firebase Realtime Database:
- `list_propinsi.json` - Daftar provinsi
- `list_kotakab/{provinceId}.json` - Daftar kabupaten/kota per provinsi
- `kota_kab/{regencyId}.json` - Daftar kecamatan & kode pos per kabupaten


## Teknik JavaScript yang Digunakan

### 1. **Async/Await & Fetch API**
```javascript
async function fetchJson(url) {
  const response = await fetch(url);
  return response.json();
}
```
Menggunakan async/await untuk fetch data dari Firebase secara non-blocking dan lebih readable dibanding Promise.

### 2. **DOM Manipulation & Event Listeners**
```javascript
config.input.addEventListener("input", () => { /* handler */ });
resultContainer.innerHTML = `...`;
```
Menangkap event user (focus, click, input) dan memanipulasi DOM secara dinamis tanpa framework.

### 3. **Template Literals & String Normalization**
```javascript
function normalizeText(value) {
  return String(value).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
```
Menggunakan `.normalize("NFD")` + regex untuk menghilangkan diacritics (é, á, etc) agar pencarian akurat.

### 4. **Array Methods (map, filter, find, sort)**
```javascript
const filtered = items.filter((item) => normalizeText(item.name).includes(keyword));
const sorted = Array.from(districtSet).sort((a, b) => a.localeCompare(b, "id"));
```
Memanfaatkan functional programming dengan array methods untuk transform & filter data.

### 5. **State Management dengan Object**
```javascript
const state = {
  provinces: [],
  selectedProvinceId: "",
};
```
Centralized state object untuk track aplikasi (UI state, selected values, data cache).

### 6. **Object Destructuring & Configuration Pattern**
```javascript
const { container, input, menu, itemKey, selectedKey } = dropdowns[name];
```
Struktur config object utk register event listeners reusable di 3 dropdown.

### 7. **Error Handling dengan Try-Catch**
```javascript
try {
  await loadProvinces();
} catch (error) {
  setStatus(`Gagal memuat provinsi: ${error.message}`);
}
```
Proper error handling saat fetch API gagal dengan user feedback.

### 8. **ES6 Features (const/let, Set, Object.entries)**
```javascript
const districtSet = new Set(/* unique values */);
Object.entries(dataObject).map(([id, name]) => ({ id, name }));
```
Set untuk unique values, Object.entries untuk transform object ke array.
