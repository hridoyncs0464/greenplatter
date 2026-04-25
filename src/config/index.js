// Use your machine's IP address when running on emulator/device
// Find your IP: Windows: ipconfig | findstr "IPv4"
// Mac/Linux: ifconfig | grep inet

export const API_URL = 'http://192.168.1.100:5000/api'; // CHANGE THIS TO YOUR IP
export const IMAGE_URL = 'http://192.168.1.100:5000/uploads'; // CHANGE THIS TO YOUR IP

// For web debugging, keep as localhost
export const IS_WEB = typeof window !== 'undefined' && window.location.hostname === 'localhost';