import React, { useState, useEffect } from 'react';
import { callApi } from '../api/api';
import FirebaseImageUpload from '../components/FirebaseImageUpload';

const ProductModal = ({ product, onClose, onSave, showMessage }) => {
    const [formData, setFormData] = useState(product || {
        productName: '',
        company: '',
        mrp: '',
        unit: '',
        pack: '',
        category: '',
        imageUrl: '',
        prescription: false,
        inStock: true,
        stock: 0,
        saltComposition: ''
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const endpoint = formData._id ? `/api/admin/products/${formData._id}` : '/api/admin/products';
            const method = formData._id ? 'PUT' : 'POST';
            const savedProduct = await callApi(endpoint, method, formData);
            onSave(savedProduct);
            showMessage(`Product ${formData._id ? 'updated' : 'created'} successfully!`, 'success');
            onClose();
        } catch (error) {
            showMessage(error.message || 'Failed to save product.', 'error');
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-8">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-bold text-gray-800">{formData._id ? 'Edit Product' : 'Add New Product'}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                </div>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Product Name *</label>
                            <input type="text" name="productName" value={formData.productName || formData.Product} onChange={handleChange} required className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Company</label>
                            <input type="text" name="company" value={formData.company || formData.Company} onChange={handleChange} className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">MRP (₹)</label>
                                <input type="number" name="mrp" value={formData.mrp || formData.MRP} onChange={handleChange} className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Category</label>
                                <input type="text" name="category" value={formData.category || formData.Category} onChange={handleChange} className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" placeholder="e.g. Tablets, Skin Care" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Unit</label>
                                <input type="text" name="unit" value={formData.unit || formData.Unit} onChange={handleChange} className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" placeholder="e.g. 10GM" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Pack</label>
                                <input type="text" name="pack" value={formData.pack || formData.Pack} onChange={handleChange} className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" placeholder="e.g. 1" />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Salt Composition</label>
                            <input type="text" name="saltComposition" value={formData.saltComposition} onChange={handleChange} className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Image URL</label>
                            <input type="text" name="imageUrl" value={formData.imageUrl} onChange={handleChange} className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" placeholder="Paste URL or upload below" />
                            <FirebaseImageUpload 
                                onUploadSuccess={(url) => setFormData({ ...formData, imageUrl: url })}
                                folder="products"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Stock Quantity</label>
                            <input type="number" name="stock" value={formData.stock !== undefined ? formData.stock : formData.balanceQuantity} onChange={handleChange} className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" />
                        </div>
                        <div className="flex items-center gap-8 pt-4">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" name="prescription" checked={formData.prescription} onChange={handleChange} className="w-5 h-5 rounded text-sky-600 focus:ring-sky-500" />
                                <span className="text-sm font-bold text-gray-700">Rx Required</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" name="inStock" checked={formData.inStock} onChange={handleChange} className="w-5 h-5 rounded text-sky-600 focus:ring-sky-500" />
                                <span className="text-sm font-bold text-gray-700">In Stock</span>
                            </label>
                        </div>
                    </div>

                    <div className="md:col-span-2 flex justify-end gap-4 mt-4">
                        <button type="button" onClick={onClose} className="px-6 py-3 rounded-xl border border-gray-200 font-bold text-gray-600 hover:bg-gray-50 transition-all">Cancel</button>
                        <button type="submit" className="px-10 py-3 rounded-xl bg-sky-600 text-white font-bold hover:bg-sky-700 transition-all shadow-lg">Save Product</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const AdminProducts = ({ showMessage }) => {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);

    const fetchProducts = async () => {
        setIsLoading(true);
        try {
            const data = await callApi('/api/admin/products');
            setProducts(data.products || data);
        } catch (error) {
            console.error("Failed to fetch products", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleEdit = (product) => {
        setSelectedProduct(product);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;
        try {
            await callApi(`/api/admin/products/${id}`, 'DELETE');
            setProducts(products.filter(p => p._id !== id));
            showMessage('Product deleted successfully.', 'success');
        } catch (error) {
            showMessage('Failed to delete product.', 'error');
        }
    };

    if (isLoading) return <div className="flex justify-center p-12"><i className="fas fa-spinner fa-spin text-4xl text-sky-500"></i></div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Manage Products</h2>
                <button 
                    onClick={() => { setSelectedProduct(null); setIsModalOpen(true); }}
                    className="bg-sky-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-sky-700 transition-all shadow-md flex items-center gap-2"
                >
                    <i className="fas fa-plus"></i> Add Product
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-4 py-4 font-bold text-gray-700">Product</th>
                            <th className="px-4 py-4 font-bold text-gray-700">Category</th>
                            <th className="px-4 py-4 font-bold text-gray-700">MRP</th>
                            <th className="px-4 py-4 font-bold text-gray-700">Stock</th>
                            <th className="px-4 py-4 font-bold text-gray-700">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {products.map(product => {
                            const pName = product.productName || product.Product || product.name;
                            const pCompany = product.company || product.Company || product.brand;
                            const pMRP = product.mrp || product.MRP || product.price;
                            const pStock = product.stock !== undefined ? product.stock : (product.balanceQuantity !== undefined ? product.balanceQuantity : 0);
                            const pImage = product.imageUrl || product.image;

                            return (
                                <tr key={product._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-4 py-4">
                                        <div className="flex items-center gap-3">
                                            <img src={pImage || 'https://placehold.co/40x40/e0f2f7/007bff?text=P'} alt="" className="w-10 h-10 rounded object-cover bg-gray-100" />
                                            <div>
                                                <p className="font-bold text-gray-800 leading-tight">{pName}</p>
                                                <p className="text-xs text-gray-500">{pCompany}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 text-sm text-gray-600">{product.category || product.Category}</td>
                                    <td className="px-4 py-4">
                                        <p className="font-bold text-sky-700">₹{pMRP}</p>
                                    </td>
                                    <td className="px-4 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${product.inStock ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                            {product.inStock ? `${pStock} in stock` : 'Out of Stock'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="flex items-center gap-2">
                                            <button onClick={() => handleEdit(product)} className="p-2 text-sky-600 hover:bg-sky-50 rounded-lg transition-all" title="Edit"><i className="fas fa-edit"></i></button>
                                            <button onClick={() => handleDelete(product._id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all" title="Delete"><i className="fas fa-trash-alt"></i></button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <ProductModal 
                    product={selectedProduct} 
                    onClose={() => setIsModalOpen(false)} 
                    onSave={() => { fetchProducts(); }} 
                    showMessage={showMessage} 
                />
            )}
        </div>
    );
};

export default AdminProducts;
