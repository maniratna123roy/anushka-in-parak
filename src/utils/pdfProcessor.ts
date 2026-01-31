import * as pdfjsLib from 'pdfjs-dist';
import jsPDF from 'jspdf';

// Set worker source
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export interface ProcessedPage {
    originalIndex: number;
    imageData: string; // Data URL
    width: number;
    height: number;
    wasInverted: boolean;
}

export const loadPDF = async (file: File): Promise<pdfjsLib.PDFDocumentProxy> => {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    return loadingTask.promise;
};

export const processPage = async (
    pdf: pdfjsLib.PDFDocumentProxy,
    pageNumber: number,
    scale: number = 2 // Higher scale for better quality
): Promise<ProcessedPage> => {
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { willReadFrequently: true });

    if (!context) throw new Error('Could not create canvas context');

    canvas.height = viewport.height;
    canvas.width = viewport.width;

    await page.render({
        canvasContext: context,
        viewport: viewport,
    } as any).promise;

    // Image Processing
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    let darkPixelCount = 0;
    const totalPixels = data.length / 4;

    // 1. Analyze for background darkness while converting to grayscale
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // Luminance formula
        const luminance = 0.299 * r + 0.587 * g + 0.114 * b;

        // Check if dark (arbitrary threshold like 128 or lower)
        if (luminance < 128) {
            darkPixelCount++;
        }
    }

    const isDarkBackground = darkPixelCount > (totalPixels * 0.5); // If > 50% pixels are dark

    // 2. Apply transformations (Grayscale + Invert if needed)
    for (let i = 0; i < data.length; i += 4) {
        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];

        if (isDarkBackground) {
            // Invert colors first
            r = 255 - r;
            g = 255 - g;
            b = 255 - b;
        }

        // Convert to Grayscale
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;

        // Apply (Black text on White background mainly)
        // We can also increase contrast here if needed
        // Simple Thresholding for "Clean" look? or just pure grayscale?
        // Request asked for "Convert all pages to black-and-white."
        // Let's stick to simple grayscale to preserve some detail, or high contrast?
        // "Clean black-and-white" often implies binary or high contrast grayscale.
        // Let's keep it grayscale but maybe ensure white is white.

        data[i] = gray;     // R
        data[i + 1] = gray; // G
        data[i + 2] = gray; // B
    }

    context.putImageData(imageData, 0, 0);

    return {
        originalIndex: pageNumber,
        imageData: canvas.toDataURL('image/jpeg', 0.8), // JPEG for smaller size
        width: viewport.width,
        height: viewport.height,
        wasInverted: isDarkBackground
    };
};

export const createPDF = (pages: ProcessedPage[]): jsPDF => {
    if (pages.length === 0) throw new Error("No pages to process");

    // Initialize with the size of the first page
    const firstPage = pages[0];
    const doc = new jsPDF({
        orientation: firstPage.width > firstPage.height ? 'landscape' : 'portrait',
        unit: 'px',
        format: [firstPage.width, firstPage.height]
    });

    pages.forEach((page, index) => {
        if (index > 0) {
            doc.addPage([page.width, page.height], page.width > page.height ? 'landscape' : 'portrait');
        }
        doc.addImage(page.imageData, 'JPEG', 0, 0, page.width, page.height);
    });

    return doc;
};
