const test = require('node:test');
const assert = require('node:assert/strict');
const ELK = require('elkjs/lib/elk.bundled.js');

test('layered layout routes relationships orthogonally at fixed column ports', async () => {
  const children = ['parent','child'].map((id,i) => ({id,width:250,height:140,ports:[{id:id+'-port',x:i?0:250,y:i?86:61,width:1,height:1}],layoutOptions:{'org.eclipse.elk.portConstraints':'FIXED_POS'}}));
  const result = await new ELK().layout({id:'root',layoutOptions:{'elk.algorithm':'layered','elk.direction':'RIGHT','elk.edgeRouting':'ORTHOGONAL'},children,edges:[{id:'fk',sources:['parent-port'],targets:['child-port']}]});
  const [parent,child]=result.children, section=result.edges[0].sections[0];
  assert.ok(parent.x<child.x);
  assert.equal(section.startPoint.y,parent.y+61.5);
  assert.equal(section.endPoint.y,child.y+86.5);
  const points=[section.startPoint,...(section.bendPoints||[]),section.endPoint];
  for(let i=1;i<points.length;i++) assert.ok(points[i].x===points[i-1].x || points[i].y===points[i-1].y);
});
