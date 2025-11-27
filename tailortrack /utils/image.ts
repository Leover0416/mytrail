export const resizeImage = (file: File, maxWidth = 800): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const elem = document.createElement('canvas');
        const scaleFactor = maxWidth / img.width;
        
        // Only resize if bigger than max width
        if (img.width > maxWidth) {
          elem.width = maxWidth;
          elem.height = img.height * scaleFactor;
        } else {
          elem.width = img.width;
          elem.height = img.height;
        }

        const ctx = elem.getContext('2d');
        if (!ctx) {
            reject(new Error("Canvas context not found"));
            return;
        }
        ctx.drawImage(img, 0, 0, elem.width, elem.height);
        
        // Compress to JPEG 0.7 quality
        const dataUrl = elem.toDataURL('image/jpeg', 0.7);
        resolve(dataUrl);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};
