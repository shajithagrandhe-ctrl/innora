const fs=require('fs'),vm=require('vm');let memory={};const c={console,Intl,Date,Math,crypto,structuredClone,localStorage:{getItem:k=>memory[k],setItem:(k,v)=>memory[k]=v}};vm.createContext(c);vm.runInContext(fs.readFileSync('dist/store.js','utf8'),c);vm.runInContext(`
const assert=(v,m)=>{if(!v)throw Error(m)};
assert(db.state.rooms.length===20,'20 rooms');
assert(days('2026-12-17','2026-12-20')===4,'inclusive billing');
const d={name:'Test Guest',mobile:'9876543210',email:'',start:addDay(day(),10),end:addDay(day(),12),rooms:[{id:4,category:'Standard',price:1800,discount:0,guests:[{name:'Test Guest',age:25}]},{id:5,category:'Standard',price:1800,discount:0,guests:[{name:'Test Guest',age:25}]}],amount:1000,method:'Cash',type:'Advance',allocation:'All rooms'};
let b=db.create(d,false,'Admin');assert(total(b)===10800,'multi-room total');assert(balance(b)===9800,'balance');
try{db.create(d,false,'Admin');throw Error('overlap accepted')}catch(e){assert(e.message.includes('available'),'overlap rejected')}
db.payment(b.id,2000,'UPI','Partial','Room 4','Admin');assert(balance(db.get(b.id))===7800,'partial payment');
db.status(b.id,'Checked-in','Admin','Admin');assert(db.get(b.id).status==='Checked-in','check-in with balance');
try{db.status(b.id,'Checked-out','Employee','Priya');throw Error('checkout accepted')}catch(e){assert(e.message.includes('balance'),'unpaid checkout rejected')}
db.extend(b.id,addDay(d.end,1),'Admin');assert(total(db.get(b.id))===14400,'extension total');
db.cancel(b.id,'4','Admin','Admin');assert(db.get(b.id).rooms[0].cancelled,'partial cancellation');
const pd={...d,start:addDay(day(),20),end:addDay(day(),21),amount:0};let p=db.create(pd,true,'Admin');p.expires=Date.now()-1;db.save();db.refresh();assert(db.get(p.id).status==='Expired','hold expiry');assert(db.available(4,pd.start,pd.end),'room released');
console.log('12 store checks passed');
`,c)
vm.runInContext(`
assert(db.state.bookings.filter(b=>b.demo).length===4,'four sample history records');
assert(['Cancelled','Expired','No-show'].every(s=>db.state.bookings.some(b=>b.demo&&b.status===s)),'status samples');
assert(db.state.requests.filter(q=>q.kind==='Refund'&&q.demo).length===2,'refund samples');
assert(db.currentRoomBooking(2).id==='BK-1001','occupied room customer');
assert(db.currentRoomBooking(8).id==='BK-1006','reserved room customer');
for(const mobile of ['12345','12345678901','abcdefghij']){try{db.addEmployee({name:'Example',email:'example@innora.demo',mobile},'Admin');throw Error('invalid accepted')}catch(e){assert(e.message.includes('10-digit'),'mobile rejected')}}
const eid=db.addEmployee({name:'Example',email:'example@innora.demo',mobile:'0000000001'},'Admin');
const reopened=new DemoStore();
assert(reopened.state.employees.find(e=>e.id===eid).mobile==='0000000001','employee persists');
assert(reopened.state.bookings.filter(b=>b.demo).length===4,'demo migration idempotent');
const discounted={...d,start:addDay(day(),30),end:addDay(day(),30),rooms:d.rooms.map(r=>({...r,discount:300})),amount:500};
const adminBooking=db.create(discounted,false,'Admin');assert(total(adminBooking)===3000&&balance(adminBooking)===2500,'admin discount and payment');
const requested={...discounted,start:addDay(day(),31),end:addDay(day(),31),rooms:d.rooms.map(r=>({...r,discount:0})),requestedDiscount:2000,discountReason:'Demo request',amount:500};
const employeeBooking=db.create(requested,false,'Priya');assert(total(employeeBooking)===3600,'employee discount unapplied');
const q=db.state.requests.find(q=>q.target===employeeBooking.id&&q.kind==='Discount');
assert(q.status==='Pending'&&q.amount===2000,'request saved with booking');
db.decide(q.id,true,2000,'Admin');assert(total(db.get(employeeBooking.id))===1600&&balance(db.get(employeeBooking.id))===1100,'approved multi-room discount applied');
console.log('Additional history, room, employee and discount checks passed');
`,c)
