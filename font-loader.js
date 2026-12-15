(async () => {
  const parts = await Promise.all(Array.from({length:20}, async (_,i) => {
    const response = await fetch('fonts/xiaolai-' + String(i).padStart(2,'0'));
    if (!response.ok) throw new Error('Missing font part ' + i);
    return response.arrayBuffer();
  }));
  const font = new FontFace('Xiaolai', await new Blob(parts).arrayBuffer());
  document.fonts.add(font);
  await font.load();
})().catch(console.error);
