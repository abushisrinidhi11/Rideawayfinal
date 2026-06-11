import { useState, useRef } from 'react';
import { Upload, Loader, X } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const ImageUploader = ({ onUpload }) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);
  const inputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Preview
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target.result);
    reader.readAsDataURL(file);

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      onUpload(res.data.url);
      toast.success('Image uploaded successfully');
    } catch (err) {
      console.error('Upload failed:', err);
      toast.error(err.response?.data?.message || 'Upload failed. Please try again.');
      setPreview(null);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const dt = new DataTransfer();
      dt.items.add(file);
      inputRef.current.files = dt.files;
      handleFileChange({ target: inputRef.current });
    }
  };

  const clearPreview = () => {
    setPreview(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
      />
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center text-gray-500 hover:border-blue-500 hover:text-blue-500 transition cursor-pointer min-h-[120px] bg-gray-50/50"
      >
        {uploading ? (
          <div className="flex flex-col items-center">
            <Loader className="w-8 h-8 animate-spin text-[#2563EB]" />
            <span className="text-sm text-gray-500 mt-2">Uploading...</span>
          </div>
        ) : preview ? (
          <div className="relative w-full">
            <img src={preview} alt="Preview" className="w-full h-32 object-contain rounded-lg" />
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); clearPreview(); }}
              className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs shadow-md hover:bg-red-600"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <>
            <Upload className="w-8 h-8 mb-2" />
            <span className="text-sm text-center">Click or drag to upload</span>
            <span className="text-xs text-gray-400 mt-1">Max 5MB</span>
          </>
        )}
      </div>
    </div>
  );
};

export default ImageUploader;
