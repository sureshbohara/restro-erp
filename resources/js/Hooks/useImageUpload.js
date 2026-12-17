// resources/js/hooks/useImageUpload.js
import { useState, useRef, useEffect } from 'react';

export function useImageUpload(initialImageUrl) {
    const fileInputRef = useRef(null);
    const [previewImage, setPreviewImage] = useState(null);
    useEffect(() => {
        if (initialImageUrl) {
            const url = initialImageUrl.startsWith('http') 
                ? initialImageUrl 
                : `/storage/${initialImageUrl}`;
            setPreviewImage(url);
        } else {
            setPreviewImage(null);
        }
    }, [initialImageUrl]);
    const handleImageChange = (e) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            if (selectedFile.size > 2 * 1024 * 1024) {
                alert('Image size must be less than 2MB');
                if (fileInputRef.current) fileInputRef.current.value = '';
                return null; 
            }
            const previewUrl = URL.createObjectURL(selectedFile);
            setPreviewImage(previewUrl);
            return selectedFile; 
        }
        return null;
    };
    const removeImage = () => {
        setPreviewImage(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return { fileInputRef, previewImage, handleImageChange, removeImage };
}