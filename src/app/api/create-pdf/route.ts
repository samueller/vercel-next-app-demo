import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export async function GET() {
  try {
    // Create a new PDF document
    const pdfDoc = await PDFDocument.create();

    // Embed the Helvetica font
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // Add a page
    const page = pdfDoc.addPage([595.28, 841.89]); // A4 size
    const { width, height } = page.getSize();

    // Draw title
    page.drawText("PDF Generated with pdf-lib", {
      x: 50,
      y: height - 80,
      size: 24,
      font: helveticaBold,
      color: rgb(0.1, 0.1, 0.5),
    });

    // Draw subtitle
    page.drawText("Running on Vercel Serverless Functions", {
      x: 50,
      y: height - 115,
      size: 14,
      font: helveticaFont,
      color: rgb(0.4, 0.4, 0.4),
    });

    // Draw a decorative line
    page.drawLine({
      start: { x: 50, y: height - 130 },
      end: { x: width - 50, y: height - 130 },
      thickness: 2,
      color: rgb(0.1, 0.1, 0.5),
    });

    // Draw some content
    const content = [
      "This PDF was dynamically generated using pdf-lib.",
      "",
      "pdf-lib is a powerful library that allows you to:",
      "  • Create new PDF documents from scratch",
      "  • Modify existing PDF documents",
      "  • Add text, images, and vector graphics",
      "  • Embed fonts and handle Unicode text",
      "  • Works in Node.js and browsers",
      "",
      `Generated at: ${new Date().toISOString()}`,
    ];

    let yPosition = height - 170;
    for (const line of content) {
      page.drawText(line, {
        x: 50,
        y: yPosition,
        size: 12,
        font: helveticaFont,
        color: rgb(0.2, 0.2, 0.2),
      });
      yPosition -= 22;
    }

    // Draw a rectangle at the bottom
    page.drawRectangle({
      x: 50,
      y: 50,
      width: width - 100,
      height: 60,
      borderColor: rgb(0.1, 0.5, 0.1),
      borderWidth: 2,
      color: rgb(0.9, 0.95, 0.9),
    });

    page.drawText("Successfully generated on Vercel!", {
      x: 70,
      y: 75,
      size: 14,
      font: helveticaBold,
      color: rgb(0.1, 0.5, 0.1),
    });

    // Serialize the PDF to bytes
    const pdfBytes = await pdfDoc.save();

    // Return the PDF as a download
    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="generated.pdf"',
      },
    });
  } catch (error) {
    console.error("PDF creation error:", error);
    return NextResponse.json(
      { error: "An error occurred while creating the PDF" },
      { status: 500 }
    );
  }
}

