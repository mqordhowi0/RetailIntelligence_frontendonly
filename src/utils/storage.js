const STORAGE_KEY = 'retail_ai_datasets';

export const getDatasets = () => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
};

export const getDatasetById = (id) => {
    const datasets = getDatasets();
    return datasets.find(d => d.id === String(id));
};

export const saveDataset = (filename, rawData) => {
    const datasets = getDatasets();
    // Jika ini dataset pertama, otomatis aktif
    const isActive = datasets.length === 0;
    
    const newDataset = {
        id: Date.now().toString(),
        filename,
        data: rawData,
        createdAt: new Date().toISOString(),
        status: 'mapping_needed', 
        mapping: null,
        isActive: isActive // Penanda Aktif
    };
    
    datasets.push(newDataset);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(datasets));
    return newDataset;
};

// --- BARU: FUNGSI AKTIVASI DATASET ---
export const activateDataset = (id) => {
    const datasets = getDatasets();
    const updated = datasets.map(d => ({
        ...d,
        isActive: d.id === String(id) // Hanya ID ini yang true, sisanya false
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

// --- BARU: UPDATE DATA PER BARIS (CRUD) ---
export const updateDatasetRow = (datasetId, rowIndex, newDataRow) => {
    const datasets = getDatasets();
    const dsIndex = datasets.findIndex(d => d.id === String(datasetId));
    
    if (dsIndex !== -1) {
        datasets[dsIndex].data[rowIndex] = newDataRow; // Update baris spesifik
        localStorage.setItem(STORAGE_KEY, JSON.stringify(datasets));
        return datasets[dsIndex];
    }
    return null;
};

// ... (sisanya sama: updateDatasetMapping, deleteDataset)
export const updateDatasetMapping = (id, mappingConfig) => {
    const datasets = getDatasets();
    const index = datasets.findIndex(d => d.id === String(id));
    if (index !== -1) {
        datasets[index].mapping = mappingConfig;
        datasets[index].status = 'ready';
        localStorage.setItem(STORAGE_KEY, JSON.stringify(datasets));
        return true;
    }
    return false;
};

export const deleteDataset = (id) => {
    const datasets = getDatasets();
    const newDatasets = datasets.filter(d => d.id !== String(id));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newDatasets));
};