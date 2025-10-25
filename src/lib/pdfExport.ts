import jsPDF from 'jspdf';

interface Message {
  id: string;
  role: string;
  content: string;
  created_at: string;
}

export const exportChatToPDF = (messages: Message[], chatId: string) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.text('SubGuard Support Chat', 20, 20);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Chat ID: ${chatId}`, 20, 30);
  doc.text(`Exported: ${new Date().toLocaleString()}`, 20, 36);
  
  // Separator line
  doc.setDrawColor(200, 200, 200);
  doc.line(20, 40, 190, 40);
  
  // Messages
  let yPosition = 50;
  const maxWidth = 170;
  const lineHeight = 5;
  const messageSpacing = 10;
  
  messages.forEach((msg, idx) => {
    // Check if we need a new page
    if (yPosition > 270) {
      doc.addPage();
      yPosition = 20;
    }
    
    // Sender label
    const sender = msg.role === 'user' ? 'You' : 'AI Assistant';
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text(`${sender}:`, 20, yPosition);
    
    // Timestamp
    const timestamp = new Date(msg.created_at).toLocaleString();
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(timestamp, 20, yPosition + 4);
    
    yPosition += 8;
    
    // Message content
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);
    
    const lines = doc.splitTextToSize(msg.content, maxWidth);
    lines.forEach((line: string) => {
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      doc.text(line, 20, yPosition);
      yPosition += lineHeight;
    });
    
    yPosition += messageSpacing;
  });
  
  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Page ${i} of ${pageCount}`,
      doc.internal.pageSize.getWidth() / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
  }
  
  // Save
  const filename = `subguard-chat-${chatId}-${Date.now()}.pdf`;
  doc.save(filename);
};
