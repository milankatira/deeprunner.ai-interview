import pdf from 'pdf-parse';
import mammoth from 'mammoth';
import fs from 'fs';
import path from 'path';

// Define the base uploads directory relative to the project root
const UPLOADS_BASE_DIR = path.join(__dirname, '..', '..');

async function extractTextFromFile(fileName: string): Promise<string> {
  const fileExtension = path.extname(fileName).toLowerCase();
  const fullPath = path.join(UPLOADS_BASE_DIR, fileName); // Construct full path

  try {
    // Check if file exists before attempting to read
    if (!fs.existsSync(fullPath)) {
      console.warn(`File not found at: ${fullPath}`);
      return '';
    }

    const fileBuffer = fs.readFileSync(fullPath);

    if (fileExtension === '.pdf') {
      const renderPage = async (pageData: any) => {
        const renderOptions = {
          normalizeWhitespace: true,
          disableCombineTextItems: false,
        };

        const textContent = await pageData.getTextContent(renderOptions);
        let lastY, text = '';
        for (const item of textContent.items) {
          if (lastY === item.transform[5] || !lastY) {
            text += item.str;
          } else {
            text += '\n' + item.str;
          }
          lastY = item.transform[5];
        }
        return text;
      };

      const options = {
        pagerender: renderPage,
      };

      const data = await pdf(fileBuffer, options);
      return data.text;
    } else if (fileExtension === '.docx') {
      // mammoth expects an ArrayBuffer for extractRawText
      const arrayBuffer = fileBuffer.buffer.slice(fileBuffer.byteOffset, fileBuffer.byteOffset + fileBuffer.byteLength);
      const result = await mammoth.extractRawText({ arrayBuffer: arrayBuffer });
      return result.value;
    } else if (fileExtension === '.doc') {
        // Mammoth can also handle .doc files, but it's less reliable than .docx
        // For simplicity, we'll treat it similarly to docx, but it might require more robust handling
        const arrayBuffer = fileBuffer.buffer.slice(fileBuffer.byteOffset, fileBuffer.byteOffset + fileBuffer.byteLength);
        const result = await mammoth.extractRawText({ arrayBuffer: arrayBuffer });
        return result.value;
    }
    else {
      // For other file types (like .txt, .xls, .xlsx), try to read as plain text or return empty
      // Note: For .xls/.xlsx, this will likely return garbage. A dedicated library would be needed for proper extraction.
      return fileBuffer.toString('utf8');
    }
  } catch (error) {
    console.error(`Error extracting text from ${fileName} at ${fullPath}:`, error);
    return ''; // Return empty string on error
  }
}

export { extractTextFromFile };
