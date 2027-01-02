import {test} from "node:test";
import assert from "node:assert/strict";
import {formatEstimate,parseRates,isCurrency} from "./exchange-rates";
const now=Date.parse("2027-01-01T00:00:00Z");
const rate={base:"INR",quote:"USD",rate:0.012,date:"2026-12-31"};
test("converts display-only paise and validates rates",()=>{
  const parsed=parseRates([rate,{...rate,quote:"GBP",rate:0.009}],now);
  assert.equal(formatEstimate(49900,"USD",parsed.USD),"USD 5.99");
  assert.equal(formatEstimate(49900,"INR"),null);
  assert.equal(formatEstimate(49900,"USD"),null);
  assert.equal(formatEstimate(-1,"USD",parsed.USD),null);
  assert.equal(isCurrency("XXX"),false);
});
test("ignores wrong base, invalid, stale, future and unsupported rates",()=>{
  assert.throws(()=>parseRates([{...rate,base:"USD"},{...rate,rate:0},{...rate,date:"2026-12-01"},{...rate,date:"2027-02-01"},{...rate,quote:"XXX"},{...rate,rate:Infinity}],now));
  assert.deepEqual(parseRates([{...rate,date:"2026-12-30",rate:0.013},rate],now),{USD:{date:rate.date,rate:rate.rate}});
});
