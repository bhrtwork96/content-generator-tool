import express from 'express';
import PDFDocument from 'pdfkit';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

router.use(authMiddleware);

// Helper function to generate PDF
const generatePDF = (content, title = 'Generated Content') => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument();
      const chunks = [];
      
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Add title
      doc.fontSize(20).text(title, { align: 'center' });
      doc.moveDown(0.5);
      
      // Add content with proper formatting
      doc.fontSize(12);
      const lines = content.split('\n');
      lines.forEach(line => {
        if (line.trim() === '') {
          doc.moveDown(0.5);
        } else {
          doc.text(line, { align: 'left' });
        }
      });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

// Export content as PDF
router.post('/pdf', async (req, res) => {
  try {
    const { content, title = 'Generated Content' } = req.body;

    if (!content) {
      return res.status(400).json({
        success: false,
        message: 'Content is required for PDF export'
      });
    }

    const pdfBuffer = await generatePDF(content, title);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${title.replace(/[^a-z0-9]/gi, '_')}.pdf"`);
    res.send(pdfBuffer);

  } catch (error) {
    console.error('PDF export error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate PDF',
      error: error.message
    });
  }
});

// Export content as HTML
router.post('/html', async (req, res) => {
  try {
    const { content, title = 'Generated Content' } = req.body;

    if (!content) {
      return res.status(400).json({
        success: false,
        message: 'Content is required for HTML export'
      });
    }

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            margin: 0;
            padding: 20px;
            color: #333;
            background-color: #f8f9fa;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        h1 {
            color: #4361ee;
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #4361ee;
            padding-bottom: 10px;
        }
        .content {
            white-space: pre-wrap;
            font-size: 16px;
            line-height: 1.8;
        }
        .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e9ecef;
            color: #6c757d;
            font-size: 14px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>${title}</h1>
        <div class="content">${content}</div>
        <div class="footer">
            Generated with CodeCanvas AI Content Generator
        </div>
    </div>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Content-Disposition', `attachment; filename="${title.replace(/[^a-z0-9]/gi, '_')}.html"`);
    res.send(htmlContent);

  } catch (error) {
    console.error('HTML export error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate HTML',
      error: error.message
    });
  }
});

export default router;