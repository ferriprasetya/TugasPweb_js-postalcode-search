const API_BASE_URL = "https://kodepos-2d475.firebaseio.com";
const WILAYAH_BASE_URL = API_BASE_URL;
const KODEPOS_BASE_URL = API_BASE_URL;

const searchButton = document.getElementById("searchButton");
const resultContainer = document.getElementById("resultContainer");
const statusMessage = document.getElementById("statusMessage");

const dropdowns = {
  province: {
    container: document.getElementById("provinceDropdown"),
    input: document.getElementById("provinceInput"),
    menu: document.getElementById("provinceMenu"),
    emptyText: "Provinsi tidak ditemukan",
    itemKey: "provinces",
    selectedKey: "selectedProvinceId",
  },
  regency: {
    container: document.getElementById("regencyDropdown"),
    input: document.getElementById("regencyInput"),
    menu: document.getElementById("regencyMenu"),
    emptyText: "Kabupaten/Kota tidak ditemukan",
    itemKey: "regencies",
    selectedKey: "selectedRegencyId",
  },
  district: {
    container: document.getElementById("districtDropdown"),
    input: document.getElementById("districtInput"),
    menu: document.getElementById("districtMenu"),
    emptyText: "Kecamatan tidak ditemukan",
    itemKey: "districts",
    selectedKey: "selectedDistrictName",
  },
};

const state = {
  provinces: [],
  regencies: [],
  districts: [],
  kodeposEntries: [],
  selectedProvinceId: "",
  selectedRegencyId: "",
  selectedDistrictName: "",
};

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function setStatus(message) {
  statusMessage.textContent = message;
}

function clearResults() {
  resultContainer.innerHTML = "";
}

function renderEmptyResult(message) {
  resultContainer.innerHTML = `<div class="empty">${message}</div>`;
}

function mapObjectToList(dataObject) {
  if (
    !dataObject ||
    typeof dataObject !== "object" ||
    Array.isArray(dataObject)
  ) {
    return [];
  }

  return Object.entries(dataObject)
    .map(([id, name]) => ({
      id,
      name,
    }))
    .sort((first, second) => first.name.localeCompare(second.name, "id"));
}

function filterBySearch(items, keyword) {
  const normalizedKeyword = normalizeText(keyword);

  if (!normalizedKeyword) {
    return items;
  }

  return items.filter((item) =>
    normalizeText(item.name).includes(normalizedKeyword)
  );
}

function getDropdownItems(name) {
  const config = dropdowns[name];
  return state[config.itemKey] || [];
}

function setDropdownEnabled(name, enabled, placeholder) {
  const config = dropdowns[name];
  config.input.disabled = !enabled;
  config.container.classList.toggle("is-disabled", !enabled);

  if (placeholder) {
    config.input.placeholder = placeholder;
  }

  if (!enabled) {
    config.container.classList.remove("open");
  }
}

function closeAllDropdowns(exceptName = "") {
  for (const name of Object.keys(dropdowns)) {
    if (name !== exceptName) {
      dropdowns[name].container.classList.remove("open");
    }
  }
}

function renderDropdownOptions(name) {
  const config = dropdowns[name];
  config.menu.innerHTML = "";

  const filteredItems = filterBySearch(
    getDropdownItems(name),
    config.input.value
  );

  if (!filteredItems.length) {
    const empty = document.createElement("div");
    empty.className = "dropdown-empty";
    empty.textContent = config.emptyText;
    config.menu.appendChild(empty);
    return;
  }

  for (const item of filteredItems) {
    const option = document.createElement("button");
    option.type = "button";
    option.className = "dropdown-option";
    option.textContent = item.name;
    option.addEventListener("click", () => {
      handleItemSelection(name, item);
    });
    config.menu.appendChild(option);
  }
}

function findItemById(name, id) {
  return getDropdownItems(name).find((item) => item.id === id);
}

function clearSelection(name) {
  const config = dropdowns[name];
  state[config.selectedKey] = "";
}

function setSelection(name, item) {
  const config = dropdowns[name];
  state[config.selectedKey] = item.id;
  config.input.value = item.name;
}

function updateSearchButtonState() {
  searchButton.disabled = !(
    state.selectedProvinceId &&
    state.selectedRegencyId &&
    state.selectedDistrictName
  );
}

function resetRegency() {
  state.regencies = [];
  state.selectedRegencyId = "";
  dropdowns.regency.input.value = "";
  setDropdownEnabled("regency", false, "Pilih provinsi terlebih dahulu");
  renderDropdownOptions("regency");
}

function resetDistrict() {
  state.districts = [];
  state.kodeposEntries = [];
  state.selectedDistrictName = "";
  dropdowns.district.input.value = "";
  setDropdownEnabled("district", false, "Pilih kabupaten/kota terlebih dahulu");
  renderDropdownOptions("district");
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request gagal: ${response.status}`);
  }
  return response.json();
}

async function loadProvinces() {
  setStatus("Memuat daftar provinsi...");
  const provinceMap = await fetchJson(`${WILAYAH_BASE_URL}/list_propinsi.json`);
  state.provinces = mapObjectToList(provinceMap);
  setDropdownEnabled("province", true, "Pilih atau cari provinsi...");
  renderDropdownOptions("province");
  setStatus("Provinsi berhasil dimuat.");
}

async function loadRegencies(provinceId) {
  setStatus("Memuat daftar kabupaten/kota...");
  const regencyMap = await fetchJson(
    `${WILAYAH_BASE_URL}/list_kotakab/${provinceId}.json`
  );
  state.regencies = mapObjectToList(regencyMap);
  state.selectedRegencyId = "";
  dropdowns.regency.input.value = "";
  setDropdownEnabled("regency", true, "Pilih atau cari kabupaten/kota...");
  renderDropdownOptions("regency");
  setStatus("Kabupaten/Kota berhasil dimuat.");
}

async function loadDistricts(regencyId) {
  setStatus("Memuat daftar kecamatan...");
  const entries = await fetchJson(
    `${KODEPOS_BASE_URL}/kota_kab/${regencyId}.json`
  );
  state.kodeposEntries = Array.isArray(entries) ? entries : [];

  const districtSet = new Set(
    state.kodeposEntries
      .map((item) => item.kecamatan)
      .filter(
        (districtName) =>
          typeof districtName === "string" && districtName.trim()
      )
  );

  state.districts = Array.from(districtSet)
    .sort((first, second) => first.localeCompare(second, "id"))
    .map((districtName) => ({
      id: districtName,
      name: districtName,
    }));

  state.selectedDistrictName = "";
  dropdowns.district.input.value = "";
  setDropdownEnabled("district", true, "Pilih atau cari kecamatan...");
  renderDropdownOptions("district");
  setStatus("Kecamatan berhasil dimuat.");
}

function renderKodeposCards(items) {
  if (!items.length) {
    renderEmptyResult(
      "Kode pos untuk kecamatan ini tidak ditemukan pada data statis."
    );
    return;
  }

  resultContainer.innerHTML = "";

  for (const item of items) {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <p class="card-title">${item.kelurahan} - ${item.kodepos}</p>
    `;
    resultContainer.appendChild(card);
  }
}

async function handleItemSelection(name, item) {
  closeAllDropdowns();
  setSelection(name, item);
  clearResults();

  if (name === "province") {
    resetDistrict();
    resetRegency();
    updateSearchButtonState();

    try {
      await loadRegencies(item.id);
    } catch (error) {
      setStatus(`Gagal memuat kabupaten/kota: ${error.message}`);
    }

    return;
  }

  if (name === "regency") {
    resetDistrict();
    updateSearchButtonState();

    try {
      await loadDistricts(item.id);
    } catch (error) {
      setStatus(`Gagal memuat kecamatan: ${error.message}`);
    }

    return;
  }

  updateSearchButtonState();
}

function registerDropdownEvents(name) {
  const config = dropdowns[name];

  config.input.addEventListener("focus", () => {
    if (config.input.disabled) {
      return;
    }

    closeAllDropdowns(name);
    config.container.classList.add("open");
    renderDropdownOptions(name);
  });

  config.input.addEventListener("click", () => {
    if (config.input.disabled) {
      return;
    }

    closeAllDropdowns(name);
    config.container.classList.add("open");
    renderDropdownOptions(name);
  });

  config.input.addEventListener("input", () => {
    if (config.input.disabled) {
      return;
    }

    const selectedValue = state[config.selectedKey];
    if (selectedValue) {
      const selectedItem = findItemById(name, selectedValue);
      if (!selectedItem || selectedItem.name !== config.input.value) {
        clearSelection(name);

        if (name === "province") {
          clearResults();
          resetRegency();
          resetDistrict();
        }

        if (name === "regency") {
          clearResults();
          resetDistrict();
        }

        if (name === "district") {
          clearResults();
        }

        updateSearchButtonState();
      }
    }

    closeAllDropdowns(name);
    config.container.classList.add("open");
    renderDropdownOptions(name);
  });
}

for (const name of Object.keys(dropdowns)) {
  registerDropdownEvents(name);
}

document.addEventListener("click", (event) => {
  const clickedInsideAnyDropdown = Object.values(dropdowns).some((config) =>
    config.container.contains(event.target)
  );

  if (!clickedInsideAnyDropdown) {
    closeAllDropdowns();
  }
});

searchButton.addEventListener("click", () => {
  clearResults();

  if (!state.selectedDistrictName) {
    return;
  }

  try {
    const normalizedDistrict = normalizeText(state.selectedDistrictName);

    const filtered = state.kodeposEntries.filter(
      (item) => normalizeText(item.kecamatan) === normalizedDistrict
    );

    renderKodeposCards(filtered);

    if (filtered.length) {
      setStatus(`Ditemukan ${filtered.length} data kode pos.`);
    } else {
      setStatus("Tidak ada kode pos yang cocok untuk kecamatan terpilih.");
    }
  } catch (error) {
    setStatus(`Gagal mencari kode pos: ${error.message}`);
    renderEmptyResult("Terjadi kesalahan saat mengambil data kode pos.");
  }
});

async function init() {
  setDropdownEnabled("province", false, "Memuat provinsi...");
  resetRegency();
  resetDistrict();
  updateSearchButtonState();
  renderEmptyResult("Hasil pencarian akan muncul di sini.");

  try {
    await loadProvinces();
  } catch (error) {
    setStatus(`Gagal memuat provinsi: ${error.message}`);
    renderEmptyResult("Data provinsi gagal dimuat. Silakan coba lagi.");
  }
}

init();
