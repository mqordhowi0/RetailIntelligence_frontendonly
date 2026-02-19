import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';
import { useNavigate } from 'react-router-dom';
import { saveDataset, getDatasets, deleteDataset, activateDataset } from '../utils/storage';

const DataManager = () => {
    const navigate = useNavigate();
    const [datasets, setDatasets] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => { loadData(); }, []);

    const loadData = () => {
        const data = getDatasets().sort((a, b) => b.id - a.id);
        setDatasets(data);
    };

    const handleFileUpload = (file) => {
        if (!file) return;
        setLoading(true);
        Papa.parse(file, {
            header: true, skipEmptyLines: true, dynamicTyping: true,
            complete: (results) => {
                const newDataset = saveDataset(file.name, results.data);
                loadData();
                setLoading(false);
                navigate(`/data/mapping/${newDataset.id}`);
            }
        });
    };

    const handleActivate = (id) => {
        activateDataset(id);
        loadData();
    };

    const handleDelete = (id) => {
        if (window.confirm("Yakin ingin menghapus dataset ini?")) {
            deleteDataset(id);
            loadData();
        }
    };

    return (
        <div className="space-y-6 animate-fade-in pb-10">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Data Manager</h2>
                    <p className="text-gray-500 text-sm">Kelola dataset, mapping ulang, atau tentukan data aktif.</p>
                </div>
                <button onClick={() => navigate('/')} className="px-4 py-2 text-blue-600 border border-blue-200 rounded-lg font-bold hover:bg-blue-50">
                    📈 Buka Dashboard
                </button>
            </div>

            <div className="bg-white p-8 rounded-xl border-2 border-dashed border-gray-300 text-center hover:border-blue-500 transition cursor-pointer relative">
                <input type="file" id="csvInput" accept=".csv" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                       onChange={(e) => handleFileUpload(e.target.files[0])} />
                <div className="text-5xl text-gray-300 mb-3"><i className="fas fa-file-csv"></i></div>
                <h3 className="font-bold text-gray-700">Drag & Drop file CSV</h3>
                <p className="text-gray-400 text-sm">atau klik area ini untuk memilih file</p>
                {loading && <p className="text-blue-500 font-bold mt-2">Uploading...</p>}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                    <h3 className="font-bold text-gray-700"><i className="fas fa-database me-2"></i>Daftar Paket Data</h3>
                    <span className="bg-gray-200 text-gray-600 px-2 py-0.5 rounded text-xs font-bold">{datasets.length} File</span>
                </div>
                
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="text-xs font-bold text-gray-400 uppercase border-b bg-white">
                            <th className="px-6 py-4">Nama Paket Data</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Tanggal Upload</th>
                            <th className="px-6 py-4 text-right">Aksi & Kontrol</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {datasets.map((d) => (
                            <tr key={d.id} className={`hover:bg-gray-50 transition ${d.isActive ? 'bg-blue-50/30' : ''}`}>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center">
                                            <i className="fas fa-table"></i>
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-gray-800">{d.filename}</span>
                                                {d.isActive && (
                                                    <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                                                        <i className="fas fa-bolt"></i> AKTIF
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-xs text-gray-400">ID: #{d.id}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    {d.status === 'ready' ? (
                                        <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-xs font-bold">
                                            <i className="fas fa-check-circle me-1"></i> Selesai
                                        </span>
                                    ) : (
                                        <span className="bg-yellow-100 text-yellow-600 px-3 py-1 rounded-full text-xs font-bold">
                                            <i className="fas fa-exclamation-circle me-1"></i> Mapping
                                        </span>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    <div><i className="far fa-calendar me-2"></i>{new Date(d.createdAt).toLocaleDateString()}</div>
                                    <div className="text-xs text-gray-400 mt-1"><i className="far fa-clock me-2"></i>{new Date(d.createdAt).toLocaleTimeString()}</div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end items-center gap-2">
                                        
                                        {/* TOMBOL AKTIFKAN: Muncul jika status ready DAN belum aktif */}
                                        {d.status === 'ready' && !d.isActive && (
                                            <button onClick={() => handleActivate(d.id)} className="px-3 py-1 text-xs font-bold border border-blue-500 text-blue-600 rounded-full hover:bg-blue-600 hover:text-white transition" title="Jadikan Data Utama Dashboard">
                                                <i className="fas fa-power-off me-1"></i> Aktifkan
                                            </button>
                                        )}

                                        {/* TOMBOL DETAIL (MATA): Muncul SELALU agar bisa lihat data mentah */}
                                        <button onClick={() => navigate(`/data/detail/${d.id}`)} className="w-8 h-8 flex items-center justify-center text-blue-400 hover:text-blue-600 hover:bg-blue-50 rounded-full" title="Lihat & Edit Data">
                                            <i className="fas fa-eye"></i>
                                        </button>

                                        {/* TOMBOL MAPPING (SLIDER): Muncul SELALU */}
                                        <button onClick={() => navigate(`/data/mapping/${d.id}`)} className="w-8 h-8 flex items-center justify-center text-yellow-400 hover:text-yellow-600 hover:bg-yellow-50 rounded-full" title="Mapping Ulang Kolom">
                                            <i className="fas fa-sliders-h"></i>
                                        </button>

                                        {/* TOMBOL HAPUS (SAMPAH): Muncul SELALU */}
                                        <button onClick={() => handleDelete(d.id)} className="w-8 h-8 flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 rounded-full" title="Hapus Dataset">
                                            <i className="fas fa-trash-alt"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default DataManager;