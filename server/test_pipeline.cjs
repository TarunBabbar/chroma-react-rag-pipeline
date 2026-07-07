const fs = require('fs');
const pdfParse = require('pdf-parse');
const path = require('path');

process.env.OLLAMA_BASE_URL = 'http://localhost:11500';
process.env.CHROMA_COLLECTION_NAME = 'rag_explorer_test_pipeline';
process.env.DATA_DIR = path.resolve(__dirname, 'data/data');

async function main() {
  // Step 1: Read PDF
  process.stdout.write('1: Reading PDF...\n');
  const buf = fs.readFileSync(path.resolve(__dirname, 'data/data/VWO Login Dashboard Test Plan.pdf'));
  process.stdout.write('   size: ' + buf.length + ' bytes\n');

  // Step 2: Parse PDF
  process.stdout.write('2: Parsing PDF...\n');
  const pdf = await pdfParse(buf);
  process.stdout.write('   text: ' + pdf.text.length + ' chars, pages: ' + pdf.numpages + '\n');
  
  // Step 3: Chunk (inline the chunker logic)
  process.stdout.write('3: Chunking...\n');
  const size = parseInt(process.env.CHUNK_SIZE || '500');
  const overlap = parseInt(process.env.CHUNK_OVERLAP || '50');
  const chunks_text = [];
  let start = 0;
  while (start < pdf.text.length) {
    let end = Math.min(start + size, pdf.text.length);
    chunks_text.push(pdf.text.slice(start, end).trim());
    start = end - overlap;
    if (start < 0) start = 0;
  }
  process.stdout.write('   chunks: ' + chunks_text.length + '\n');
  process.stdout.write('   chunk sizes: ' + chunks_text.map(c => c.length).join(', ') + '\n');

  // Step 4: Generate embeddings via Ollama
  process.stdout.write('4: Generating embeddings...\n');
  const embeddings = [];
  for (let i = 0; i < chunks_text.length; i++) {
    process.stdout.write('   embedding ' + (i+1) + '/' + chunks_text.length + '...\n');
    const res = await fetch('http://localhost:11500/api/embeddings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'nomic-embed-text', prompt: chunks_text[i] }),
    });
    const data = await res.json();
    embeddings.push(data.embedding);
    process.stdout.write('   done, dim=' + data.embedding.length + '\n');
  }
  process.stdout.write('   all embeddings done\n');

  // Step 5: Store in ChromaDB
  process.stdout.write('5: Storing in ChromaDB...\n');
  const ids = chunks_text.map((_, i) => 'test-' + i);
  const metadatas = chunks_text.map((_, i) => ({ source: 'test', index: i }));
  
  const res = await fetch('http://127.0.0.1:8000/api/v2/tenants/default_tenant/databases/default_database/collections', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'test_pipeline_verify', metadata: {} }),
  });
  const col = await res.json();
  process.stdout.write('   collection id: ' + col.id + '\n');

  const addRes = await fetch('http://127.0.0.1:8000/api/v2/tenants/default_tenant/databases/default_database/collections/' + col.id + '/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids, embeddings, documents: chunks_text, metadatas }),
  });
  process.stdout.write('   add result: ' + JSON.stringify(await addRes.json()) + '\n');

  // Cleanup
  await fetch('http://127.0.0.1:8000/api/v2/tenants/default_tenant/databases/default_database/collections/' + col.id, {
    method: 'DELETE',
  });
  try {
    await fetch('http://127.0.0.1:8000/api/v2/tenants/default_tenant/databases/default_database/collections/rag_explorer_test_pipeline', {
      method: 'DELETE',
    });
  } catch(e) {}

  process.stdout.write('6: ALL DONE - no memory issues\n');
}

main().catch(e => { process.stderr.write('ERROR: ' + e.message + '\n'); process.exit(1); });
