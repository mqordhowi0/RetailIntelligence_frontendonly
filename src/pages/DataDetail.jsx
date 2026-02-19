import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getDatasetById, updateDatasetRow } from '../utils/storage';

const DataDetail = () => {
    const { id } = useParams();
    const [dataset, setDataset] = useState(null);
    const [editIndex, setEditIndex] = useState(null); // Menyimpan index baris yang sedang diedit
    const [editFormData, setEditFormData] = useState({}); // Data sementara saat edit

    useEffect(() => {
        const data = getDatasetById(id);
        if (data) setDataset(data);
    }, [id]);

    // Mulai Edit
    const handleEditClick = (index, rowData) => {
        setEditIndex(index);
        setEditFormData({ ...rowData }); // Copy data ke form sementara
    };

    // Handle Perubahan Input
    const handleInputChange = (key, value) => {
        setEditFormData(prev => ({
            ...prev,
            [key]: value
        }));
    };

    // Simpan Perubahan
    const handleSave = (index) => {
        // Panggil fungsi update di storage
        const updatedDataset = updateDatasetRow(id, index, editFormData);
        if (updatedDataset) {
            setDataset(updatedDataset); // Update UI
            setEditIndex(null); // Keluar mode edit
        }
    };

    if (!dataset) return <div className="p-8 text-center">Loading Data...</div>;

    const headers = Object.keys(dataset.data[0] || {});
    // Filter header agar Y dan Fitur tampil rapi (opsional, tampilkan semua juga oke)
    
    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header Page */}
            <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm">
                <div>
                    <h2 className="text-xl font-bold text-gray-800">Detail Data</h2>
                    <p className="text-sm text-gray-500">File: <span className="font-bold text-blue-600">{dataset.filename}</span> • Total: {dataset.data.length} Baris</p>
                </div>
                <Link to="/data" className="px-4 py-2 border rounded-full text-sm font-bold text-gray-600 hover:bg-gray-50">
                    &larr; Kembali
                </Link>
            </div>

            {/* TABEL DATA */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-xs font-bold text-gray-400 uppercase border-b">
                            <tr>
                                <th className="px-6 py-4 w-16">No</th>
                                {headers.map(h => <th key={h} className="px-6 py-4 whitespace-nowrap">{h}</th>)}
                                <th className="px-6 py-4 text-right w-32">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {dataset.data.map((row, i) => {
                                const isEditing = editIndex === i;

                                return (
                                    <tr key={i} className="hover:bg-gray-50 transition">
                                        <td className="px-6 py-4 font-mono text-gray-400">{i + 1}</td>
                                        
                                        {headers.map(h => (
                                            <td key={h} className="px-6 py-4 whitespace-nowrap">
                                                {isEditing ? (
                                                    <input 
                                                        type="text" 
                                                        className="border border-blue-300 rounded px-2 py-1 w-full focus:outline-none focus:ring-2 focus:ring-blue-200"
                                                        value={editFormData[h]}
                                                        onChange={(e) => handleInputChange(h, e.target.value)}
                                                    />
                                                ) : (
                                                    <span className="text-gray-700">{row[h]}</span>
                                                )}
                                            </td>
                                        ))}

                                        <td className="px-6 py-4 text-right">
                                            {isEditing ? (
                                                <div className="flex justify-end gap-2">
                                                    <button onClick={() => handleSave(i)} className="w-8 h-8 bg-green-100 text-green-600 rounded-lg hover:bg-green-200">
                                                        <i className="fas fa-check"></i>
                                                    </button>
                                                    <button onClick={() => setEditIndex(null)} className="w-8 h-8 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200">
                                                        <i className="fas fa-times"></i>
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="flex justify-end gap-2">
                                                    {/* TOMBOL EDIT (PENSIL) */}
                                                    <button onClick={() => handleEditClick(i, row)} className="text-blue-400 hover:text-blue-600 p-1">
                                                        <i className="fas fa-pencil-alt"></i>
                                                    </button>
                                                    {/* TOMBOL DELETE (SAMPAH) - Opsional, user bilang cuma ada hapus sebelumnya */}
                                                    <button className="text-red-400 hover:text-red-600 p-1">
                                                        <i className="fas fa-trash"></i>
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default DataDetail;