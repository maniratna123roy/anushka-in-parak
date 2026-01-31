import { useState } from 'react';
import { Upload } from './components/Upload';
import { Status } from './components/Status';
import { loadPDF, processPage, createPDF, type ProcessedPage } from './utils/pdfProcessor';
import jsPDF from 'jspdf';

type AppStatus = 'IDLE' | 'PROCESSING' | 'COMPLETE' | 'ERROR';

function App() {
  const [status, setStatus] = useState<AppStatus>('IDLE');
  const [message, setMessage] = useState<string>('');
  const [finalPdf, setFinalPdf] = useState<jsPDF | null>(null);

  const handleUpload = async (file: File) => {
    setStatus('PROCESSING');
    setMessage('Loading PDF...');

    try {
      // 1. Load PDF
      const pdf = await loadPDF(file);
      const numPages = pdf.numPages;
      const processedPages: ProcessedPage[] = [];

      // 2. Process each page
      for (let i = 1; i <= numPages; i++) {
        setMessage(`Processing page ${i} of ${numPages}...`);
        // Add a small delay to allow UI to update (event loop)
        await new Promise(resolve => setTimeout(resolve, 10));

        const pageData = await processPage(pdf, i);
        processedPages.push(pageData);
      }

      // 3. Create new PDF
      setMessage('Generating final file...');
      const newPdf = createPDF(processedPages);
      setFinalPdf(newPdf);

      setStatus('COMPLETE');
    } catch (err) {
      console.error(err);
      setStatus('ERROR');
      setMessage(err instanceof Error ? err.message : 'An unexpected error occurred.');
    }
  };

  const handleDownload = () => {
    if (finalPdf) {
      finalPdf.save('clean-doc.pdf');
    }
  };

  const handleReset = () => {
    setStatus('IDLE');
    setFinalPdf(null);
    setMessage('');
  };

  return (
    <div className="container">
      <header style={{ textAlign: 'center', marginBottom: '1rem' }}>
        <h1>Neet Dropper ka pdf</h1>
        <p>Convert colored PDFs to clean black & white.</p>
      </header>

      <main>
        {status === 'IDLE' && (
          <Upload onFileSelected={handleUpload} />
        )}

        {status !== 'IDLE' && (
          <Status
            status={status}
            message={message}
            onDownload={handleDownload}
            onReset={handleReset}
          />
        )}
      </main>

      <footer style={{ textAlign: 'center', marginTop: 'auto', paddingTop: '2rem', fontSize: '0.8rem', color: '#A1A1AA' }}>
        <p>neet nikal madarchod</p>
      </footer>
    </div>
  );
}

export default App;
