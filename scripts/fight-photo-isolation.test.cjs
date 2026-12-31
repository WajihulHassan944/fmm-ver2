const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {test} = require('node:test');
const path = require('node:path');
const root = path.join(__dirname, '..');
const contents = p => fs.readFileSync(path.join(root, p), 'utf8');
const edit = contents('src/Components/Admin/EditMatch.jsx');
const image = contents('src/Utils/fightExperience.js');
const helper = contents('src/Utils/prepareFightPhotos.js');

test('Fight edit sends selected photos only to the fight endpoint', () => {
  assert.doesNotMatch(edit, /combatFightersApi\.update|saveLibraryPhoto|Save photo to Fighter Library/);
  assert.match(edit, /isShadow \? `\$\{API_BASE\}\/editShadow` : `\$\{API_BASE\}\/editMatch`/);
  assert.match(edit, /const preparedPhotos = await prepareFightPhotos\(formData\)/);
  assert.match(edit, /if \(photo\) data.append\(field, photo\)/);
});
test('Resolved custom portrait wins even when a shared library or featured portrait exists', () => {
  const start=image.indexOf('export const getFighterImage =');
  const end=image.indexOf('\nconst normalizeTime',start);
  const context={ pickRenderableImage: (...urls)=>urls.find(v=>typeof v==='string' && v), optimizeFightImageUrl: v=>v, getNestedImageValue: v=>v?.primaryImage, getFallbackFighterImage: ()=> 'fallback' };
  vm.createContext(context);
  vm.runInContext(image.slice(start,end).replace('export const','const')+'\nthis.getFighterImage = getFighterImage;',context);
  const one = { fighterA: { primaryImage:'shared' }, fighterAImage:'bout-one', fighterAImageOverride:true, fighterB: { primaryImage:'opponent' }, featuredFightFighterAImage:'featured' };
  const two = { ...one, fighterAImage:'bout-two' };
  assert.equal(context.getFighterImage(one,'A'),'bout-one');
  assert.equal(context.getFighterImage(two,'A'),'bout-two');
  assert.equal(context.getFighterImage(one,'B'),'opponent');
  assert.equal(context.getFighterImage({ ...one, fighterAImageOverride:false },'A'),'featured');
});
test('Existing URL is ignored and independent pending photo files are carried in the multipart body', async () => {
  const context={ File };
  vm.createContext(context);
  vm.runInContext(helper.replace('export async function','async function')+'\nthis.prepareFightPhotos = prepareFightPhotos;',context);
  const replacement=new File(['picture'], 'fighter.png',{type:'image/png'});
  const photos=await context.prepareFightPhotos({fighterAImage: replacement, fighterBImage:'https://example.com/current.png'});
  assert.equal(photos.fighterAImage,replacement);
  assert.equal(photos.fighterBImage,null);
  assert.equal(photos.promotionBackground,null);
});
