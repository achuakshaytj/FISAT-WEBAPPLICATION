// Image utilities for handling base64 conversion and CORS-free image loading
import React from 'react';

interface ImageBase64Response {
  success: boolean;
  dataUrl: string;
  mimeType: string;
  size: number;
  filename: string;
}

interface ImageError {
  error: string;
  message?: string;
  path?: string;
}

/**
 * Fetch an image as base64 data URL to bypass CORS issues
 * @param imagePath - The path to the image (e.g., "linkwee/2025/10/filename.jpg")
 * @returns Promise with base64 data URL or error
 */
export const fetchImageAsBase64 = async (imagePath: string): Promise<string> => {
  try {
    // Remove leading slash if present
    const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
    
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
    const response = await fetch(`${apiUrl}/image-base64/${cleanPath}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data: ImageBase64Response | ImageError = await response.json();
    
    if ('success' in data && data.success) {
      return data.dataUrl;
    } else {
      throw new Error('error' in data ? data.error : 'Unknown error');
    }
  } catch (error) {
    console.error('Error fetching image as base64:', error);
    throw error;
  }
};

/**
 * Convert a regular image URL to base64 data URL
 * @param imageUrl - Full URL to the image (e.g., "http://localhost:5001/uploads/linkwee/2025/10/filename.jpg")
 * @returns Promise with base64 data URL
 */
export const convertUrlToBase64 = async (imageUrl: string): Promise<string> => {
  try {
    // Extract path from URL
    const url = new URL(imageUrl);
    let imagePath = url.pathname;
    
    // Remove /uploads/ prefix if present
    if (imagePath.startsWith('/uploads/')) {
      imagePath = imagePath.replace('/uploads/', '');
    }
    
    return await fetchImageAsBase64(imagePath);
  } catch (error) {
    console.error('Error converting URL to base64:', error);
    throw error;
  }
};

/**
 * React hook for loading images as base64
 * @param imagePath - The path to the image
 * @returns Object with dataUrl, loading state, and error
 */
export const useBase64Image = (imagePath: string | null) => {
  const [dataUrl, setDataUrl] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string | null>(null);
  
  React.useEffect(() => {
    if (!imagePath) {
      setDataUrl(null);
      setError(null);
      return;
    }
    
    setLoading(true);
    setError(null);
    
    fetchImageAsBase64(imagePath)
      .then(setDataUrl)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [imagePath]);
  
  return { dataUrl, loading, error };
};

/**
 * Component for displaying base64 images with loading states
 */
interface Base64ImageProps {
  imagePath: string;
  alt: string;
  className?: string;
  fallbackSrc?: string;
  onLoad?: () => void;
  onError?: (error: string) => void;
}

export const Base64Image: React.FC<Base64ImageProps> = ({
  imagePath,
  alt,
  className = '',
  fallbackSrc,
  onLoad,
  onError
}) => {
  const { dataUrl, loading, error } = useBase64Image(imagePath);
  
  React.useEffect(() => {
    if (dataUrl && onLoad) {
      onLoad();
    }
    if (error && onError) {
      onError(error);
    }
  }, [dataUrl, error, onLoad, onError]);
  
  if (loading) {
    return (
      <div className={`flex items-center justify-center bg-gray-200 ${className}`}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }
  
  if (error && fallbackSrc) {
    return <img src={fallbackSrc} alt={alt} className={className} />;
  }
  
  if (error) {
    return (
      <div className={`flex items-center justify-center bg-gray-200 text-gray-500 ${className}`}>
        <span className="text-sm">Failed to load image</span>
      </div>
    );
  }
  
  if (!dataUrl) {
    return (
      <div className={`flex items-center justify-center bg-gray-200 ${className}`}>
        <span className="text-sm text-gray-500">No image</span>
      </div>
    );
  }
  
  return <img src={dataUrl} alt={alt} className={className} />;
};
