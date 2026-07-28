export const chunkText = (text: string, chunkSize: number = 1000, overlap: number = 200): string[] => {
  const chunks: string[] = [];
    let start = 0;
    while(start < text.length) {
        const chunk = text.slice(start, start + chunkSize);
        chunks.push(chunk);
        start += chunkSize - overlap;
    }
    return chunks;
}