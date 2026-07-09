import React, { useState } from 'react';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebase';

const FirebaseImageUpload = ({ onUploadSuccess, folder = 'uploads' }) => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState('');
    const [isUploading, setIsUploading] = useState(false);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            if (!selectedFile.type.startsWith('image/')) {
                setError('Please select an image file (PNG, JPG, etc.)');
                return;
            }
            setFile(selectedFile);
            setPreview(URL.createObjectURL(selectedFile));
            setError('');
        }
    };

    const handleUpload = () => {
        if (!file) return;

        setIsUploading(true);
        setError('');
        
        // Create a unique filename
        const filename = `${Date.now()}-${file.name}`;
        const storageRef = ref(storage, `${folder}/${filename}`);
        
        const uploadTask = uploadBytesResumable(storageRef, file);

        uploadTask.on(
            'state_changed',
            (snapshot) => {
                const progressPercent = Math.round(
                    (snapshot.bytesTransferred / snapshot.totalBytes) * 100
                );
                setProgress(progressPercent);
            },
            (err) => {
                setIsUploading(false);
                console.error("Upload error:", err);
                setError('Failed to upload image. Make sure your Firebase Storage Rules allow uploads.');
            },
            async () => {
                try {
                    const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                    setIsUploading(false);
                    onUploadSuccess(downloadURL); // Pass URL back to parent component
                } catch (err) {
                    setIsUploading(false);
                    setError('Failed to retrieve image URL.');
                }
            }
        );
    };

    return (
        <div className="firebase-image-upload" style={{ margin: '15px 0' }}>
            <input 
                type="file" 
                accept="image/*" 
                onChange={handleFileChange} 
                disabled={isUploading}
                style={{ marginBottom: '10px' }}
            />
            
            {preview && (
                <div style={{ marginBottom: '10px' }}>
                    <img src={preview} alt="Preview" style={{ maxWidth: '100px', maxHeight: '100px', borderRadius: '8px' }} />
                </div>
            )}
            
            {file && !isUploading && progress === 0 && (
                <button 
                    onClick={handleUpload}
                    type="button"
                    style={{
                        padding: '8px 16px',
                        backgroundColor: '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                    }}
                >
                    Upload Image
                </button>
            )}

            {isUploading && (
                <div>
                    <div style={{ width: '100%', backgroundColor: '#e0e0e0', borderRadius: '4px', marginTop: '10px' }}>
                        <div 
                            style={{ 
                                width: `${progress}%`, 
                                height: '10px', 
                                backgroundColor: '#007bff', 
                                borderRadius: '4px',
                                transition: 'width 0.3s'
                            }} 
                        />
                    </div>
                    <small>Uploading... {progress}%</small>
                </div>
            )}

            {error && <p style={{ color: 'red', marginTop: '5px' }}>{error}</p>}
        </div>
    );
};

export default FirebaseImageUpload;
