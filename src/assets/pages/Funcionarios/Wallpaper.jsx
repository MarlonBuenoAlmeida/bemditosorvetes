import { useState, useEffect } from 'react';

const WALLPAPER_KEY = "user_wallpaper_dataurl";

export default function useWallpaper() {
    const [wallpaperDataUrl, setWallpaperDataUrl] = useState('');

    useEffect(() => {
        const savedUrl = localStorage.getItem(WALLPAPER_KEY);
        if (savedUrl) {
            setWallpaperDataUrl(savedUrl);
        }
    }, []);

    return { 
        wallpaperDataUrl, 
        WALLPAPER_KEY,
        setWallpaperDataUrl 
    };
}