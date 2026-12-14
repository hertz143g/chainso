import test from "node:test";
import assert from "node:assert/strict";
import { activateArtifact, cleanUrl, removeMemory, removePerson, removeSpace, resolveLoveUrl, roleIn, searchDemo, setInvitation, visibleMemories } from "../src/model.ts";
import { refreshFamilyDemo } from "../src/family-demo.ts";
import { refreshDemoCopy } from "../src/demo-copy.ts";
import { createDemo } from "../src/seed.ts";

test("one memory belongs to several spaces and search respects access", () => {
  const d=createDemo();
  assert.deepEqual(d.memories.find(m=>m.id==="dock")?.spaceIds,["family","love","kids"]);
  assert.ok(visibleMemories(d,"misha").some(m=>m.id==="dock"));
  assert.ok(!visibleMemories(d,"misha").some(m=>m.id==="birka"));
  assert.ok(!searchDemo(d,"первый зуб","anya").memories.length);
  assert.ok(!searchDemo(d,"научила замечать").memories.length);
});
test("invitation requires confirmation and revocation removes membership",()=>{
  const d=createDemo();
  d.invitations.push({id:"invite",personId:"anya",spaceId:"kids",role:"viewer",status:"pending"});
  assert.equal(roleIn(d,"kids","anya"),undefined);
  const a=setInvitation(d,"invite","accepted");
  assert.equal(roleIn(a,"kids","anya"),"viewer");
  assert.equal(roleIn(setInvitation(a,"invite","revoked"),"kids","anya"),undefined);
});
test("artifact code requires a writable space and associated memory",()=>{
  const d=createDemo();
  assert.throws(()=>activateArtifact(d,"CORE-2048","memo","dock"));
  const v=activateArtifact(d," core-2048 ","family","dock");
  assert.equal(v.artifacts.find(a=>a.id==="token")?.memoryId,"dock");
  assert.equal(removeMemory(v,"dock").artifacts.find(a=>a.id==="token")?.memoryId,undefined);
});
test("removing a space preserves shared memories and cleans references",()=>{
  const d=removeSpace(createDemo(),"family");
  assert.equal(roleIn(d,"family"),undefined);
  assert.deepEqual(d.memories.find(m=>m.id==="dock")?.spaceIds,["love","kids"]);
  assert.ok(!d.families.some(f=>f.spaceId==="family"));
  assert.ok(!removePerson(d,"vera").capsules.some(c=>c.recipientId==="vera"));
});
test("LOVE adapter accepts HTTP origins and rejects active URLs",()=>{
  assert.equal(cleanUrl("http://localhost:3000"),"http://localhost:3000/");
  assert.throws(()=>cleanUrl("javascript:alert(1)"));
  assert.throws(()=>cleanUrl("https://a:b@example.com/"));
});

test("copy refresh keeps edited names and old record identifiers",()=>{
  const data = createDemo();
  const friend = data.people.find(p => p.id === "anya")!;
  friend.name = "Анна, моя подруга";
  const updated = refreshDemoCopy(data);
  assert.equal(updated.people.find(p=>p.id==="sonya")?.name,"Соня");
  assert.equal(updated.people.find(p=>p.id==="anya")?.name,friend.name);
  assert.deepEqual(updated.memories.find(m=>m.id==="dock"), data.memories.find(m=>m.id==="dock"));
});

test("LOVE uses the hosted URL and migrates saved demo defaults",()=>{
  const hosted = "https://chainso.vercel.app/";
  assert.equal(createDemo().loveUrl, hosted);
  assert.equal(resolveLoveUrl({loveUrl:"http://localhost:3000/"}), hosted);
  assert.equal(resolveLoveUrl({loveUrl:"http://127.0.0.1:4321/"}), hosted);
  assert.equal(resolveLoveUrl({loveUrl:"http://localhost:3000/",loveUrlCustom:true}),"http://localhost:3000/");
  assert.equal(resolveLoveUrl({loveUrl:hosted,loveUrlCustom:false},"http://localhost:4318/"),"http://localhost:4318/");
});

test("CORE adds both LOVE couples and links Vera to her parents without replacing edited records",()=>{
  const existing = refreshDemoCopy(createDemo());
  const memory = existing.memories.find(m=>m.id==="dock")!;
  memory.body = "Моя сохранённая запись";
  const updated = refreshFamilyDemo(existing);
  assert.equal(updated.spaces.find(s=>s.id==="love")?.title,"Иван и Ксения");
  assert.equal(updated.spaces.find(s=>s.id==="love-mikhail-yulia")?.title,"Михаил и Юлия");
  assert.equal(updated.memories.find(m=>m.id==="dock")?.body,memory.body);
  assert.deepEqual(updated.relationships.filter(r=>r.to==="vera"&&r.kind==="Родитель").map(r=>r.from),["mikhail","yulia"]);
  assert.equal(roleIn(updated,"love-mikhail-yulia"),"viewer");
  assert.ok(visibleMemories(updated).some(m=>m.id==="vera-turns-five"));
  assert.equal(refreshFamilyDemo(updated),updated);
});
