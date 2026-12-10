importScripts('../../node_modules/elkjs/lib/elk.bundled.js');
const elk = new ELK();
self.onmessage = async ({data}) => {
  try {
    const result = await elk.layout(data.graph);
    self.postMessage({id:data.id, result});
  } catch (error) { self.postMessage({id:data.id, error:error.message}); }
};
