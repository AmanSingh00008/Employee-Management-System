import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as helpers from './attendance-clock-filter.mjs';
test('flags attended records missing either clock but not absent or leave rows', () => { assert.equal(helpers.matchesClockFilter({status:'Present',checkIn:'08:00'},'incomplete'),true); assert.equal(helpers.matchesClockFilter({status:'Absent'},'incomplete'),false); assert.equal(helpers.matchesClockFilter({status:'Late',checkIn:'08:00',checkOut:'17:00'},'complete'),true); });
